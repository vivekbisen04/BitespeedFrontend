import React, { useState, useCallback, useRef, useEffect } from 'react';
import ReactFlow, {
  ReactFlowProvider,
  addEdge,
  useNodesState,
  useEdgesState,
  Controls,
  Background,
} from 'reactflow';
import 'reactflow/dist/style.css';
import './App.css';

import TextNode from './components/TextNode';
import NodesPanel from './components/NodesPanel';
import SettingsPanel from './components/SettingsPanel';
import useUndoRedo from './hooks/useUndoRedo';

/**
 * Main App Component - Chatbot Flow Builder
 *
 * This is the main application component that orchestrates the entire flow builder.
 *
 * Key Features:
 * 1. React Flow canvas for visual node editing
 * 2. Custom TextNode components
 * 3. Drag-and-drop from NodesPanel to create nodes
 * 4. SettingsPanel to edit selected node
 * 5. Connection system with constraints:
 *    - Source handles: Only ONE edge can originate
 *    - Target handles: MULTIPLE edges can connect
 * 6. Save functionality with validation
 * 7. LocalStorage persistence
 * 8. Undo/Redo functionality
 * 9. Delete nodes with keyboard
 * 10. Keyboard shortcuts
 * 11. Responsive design
 *
 * State Management:
 * - nodes: Array of all nodes in the flow
 * - edges: Array of all connections between nodes
 * - selectedNode: Currently selected node (null if none)
 * - showError: Whether to display validation error
 */

// Define custom node types for React Flow
// This makes it easy to add new node types in the future
const nodeTypes = {
  textNode: TextNode,
  // Future node types can be added here:
  // questionNode: QuestionNode,
  // actionNode: ActionNode,
};

// LocalStorage key for persisting flows
const FLOW_STORAGE_KEY = 'chatbot-flow-builder-state';

let nodeId = 0;

function FlowBuilder() {
  // React Flow hooks for managing nodes and edges
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);

  // Undo/Redo hook
  const { takeSnapshot, undo, redo, canUndo, canRedo } = useUndoRedo();

  // UI state
  const [selectedNode, setSelectedNode] = useState(null);
  const [showError, setShowError] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  // Ref to the React Flow wrapper for drag-and-drop positioning
  const reactFlowWrapper = useRef(null);
  const [reactFlowInstance, setReactFlowInstance] = useState(null);

  /**
   * Load flow from localStorage on mount
   */
  useEffect(() => {
    const savedFlow = localStorage.getItem(FLOW_STORAGE_KEY);
    if (savedFlow) {
      try {
        const { nodes: savedNodes, edges: savedEdges, nodeIdCounter } = JSON.parse(savedFlow);
        setNodes(savedNodes || []);
        setEdges(savedEdges || []);
        if (nodeIdCounter !== undefined) {
          nodeId = nodeIdCounter;
        }
      } catch (error) {
        console.error('Failed to load saved flow:', error);
      }
    }
  }, [setNodes, setEdges]);

  /**
   * Save flow to localStorage whenever nodes or edges change
   */
  useEffect(() => {
    if (nodes.length > 0 || edges.length > 0) {
      const flowData = {
        nodes,
        edges,
        nodeIdCounter: nodeId,
      };
      localStorage.setItem(FLOW_STORAGE_KEY, JSON.stringify(flowData));
    }
  }, [nodes, edges]);

  /**
   * Handle keyboard shortcuts
   */
  useEffect(() => {
    const handleKeyDown = (event) => {
      // Undo: Ctrl+Z (or Cmd+Z on Mac)
      if ((event.ctrlKey || event.metaKey) && event.key === 'z' && !event.shiftKey) {
        event.preventDefault();
        const previousState = undo();
        if (previousState) {
          setNodes(previousState.nodes);
          setEdges(previousState.edges);
        }
      }
      // Redo: Ctrl+Y or Ctrl+Shift+Z (or Cmd equivalents on Mac)
      else if (
        ((event.ctrlKey || event.metaKey) && event.key === 'y') ||
        ((event.ctrlKey || event.metaKey) && event.shiftKey && event.key === 'z')
      ) {
        event.preventDefault();
        const nextState = redo();
        if (nextState) {
          setNodes(nextState.nodes);
          setEdges(nextState.edges);
        }
      }
      // Delete: Delete or Backspace key (when node is selected)
      else if (event.key === 'Delete' || event.key === 'Backspace') {
        // Check if we're not in an input field
        if (
          document.activeElement?.tagName !== 'INPUT' &&
          document.activeElement?.tagName !== 'TEXTAREA'
        ) {
          event.preventDefault();
          setSelectedNode((current) => {
            if (current) {
              setNodes((nds) => nds.filter((node) => node.id !== current.id));
              setEdges((eds) =>
                eds.filter((edge) => edge.source !== current.id && edge.target !== current.id)
              );
            }
            return null;
          });
        }
      }
      // Save: Ctrl+S (or Cmd+S on Mac)
      else if ((event.ctrlKey || event.metaKey) && event.key === 's') {
        event.preventDefault();
        handleSave();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [undo, redo, setNodes, setEdges]); // Minimal dependencies

  /**
   * Handle node selection
   * When a node is clicked, store it in state to show SettingsPanel
   */
  const onNodeClick = useCallback((event, node) => {
    setSelectedNode(node);
  }, []);

  /**
   * Handle pane click (clicking on empty canvas)
   * Deselect the current node
   */
  const onPaneClick = useCallback(() => {
    setSelectedNode(null);
  }, []);

  /**
   * Close settings panel
   * Deselect the current node
   */
  const closeSettingsPanel = useCallback(() => {
    setSelectedNode(null);
  }, []);

  /**
   * Update node data
   * Called from SettingsPanel when user edits node properties
   */
  const updateNodeData = useCallback((nodeId, newData) => {
    setNodes((nds) =>
      nds.map((node) => {
        if (node.id === nodeId) {
          return {
            ...node,
            data: {
              ...node.data,
              ...newData,
            },
          };
        }
        return node;
      })
    );
  }, [setNodes]);

  /**
   * Handle delete node
   * Removes node and all connected edges
   */
  const handleDeleteNode = useCallback((nodeIdToDelete) => {
    // Remove the node
    setNodes((nds) => nds.filter((node) => node.id !== nodeIdToDelete));

    // Remove all edges connected to this node
    setEdges((eds) =>
      eds.filter((edge) => edge.source !== nodeIdToDelete && edge.target !== nodeIdToDelete)
    );

    // Deselect if this was the selected node
    setSelectedNode((current) => {
      if (current?.id === nodeIdToDelete) {
        return null;
      }
      return current;
    });
  }, [setNodes, setEdges]);

  /**
   * Handle undo
   */
  const handleUndo = useCallback(() => {
    const previousState = undo();
    if (previousState) {
      setNodes(previousState.nodes);
      setEdges(previousState.edges);
    }
  }, [undo, setNodes, setEdges]);

  /**
   * Handle redo
   */
  const handleRedo = useCallback(() => {
    const nextState = redo();
    if (nextState) {
      setNodes(nextState.nodes);
      setEdges(nextState.edges);
    }
  }, [redo, setNodes, setEdges]);

  /**
   * Handle connection creation
   *
   * IMPORTANT CONSTRAINT: Only ONE edge can originate from a source handle
   * Before creating a new connection, check if the source handle already has an edge.
   * If it does, prevent the new connection.
   */
  const onConnect = useCallback(
    (params) => {
      setEdges((eds) => {
        // Check if source node already has an outgoing edge
        const sourceHasEdge = eds.some((edge) => edge.source === params.source);

        if (sourceHasEdge) {
          // Source already has an edge - do not allow another connection
          console.warn('Source handle can only have one outgoing edge');
          return eds;
        }

        // Connection is valid - add it
        return addEdge(params, eds);
      });
    },
    [setEdges]
  );

  /**
   * Handle drag over event
   * Required for drop to work properly
   */
  const onDragOver = useCallback((event) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  /**
   * Handle drop event - Create new node
   *
   * When user drags a node type from NodesPanel and drops it on canvas:
   * 1. Get the node type from dataTransfer
   * 2. Calculate position based on drop location
   * 3. Create new node with unique ID
   * 4. Add to nodes array
   */
  const onDrop = useCallback(
    (event) => {
      event.preventDefault();

      const reactFlowBounds = reactFlowWrapper.current.getBoundingClientRect();
      const type = event.dataTransfer.getData('application/reactflow');

      // Check if the dropped element is valid
      if (typeof type === 'undefined' || !type) {
        return;
      }

      // Calculate position relative to the React Flow canvas
      const position = reactFlowInstance.project({
        x: event.clientX - reactFlowBounds.left,
        y: event.clientY - reactFlowBounds.top,
      });

      // Create new node with unique ID
      const newNode = {
        id: `node_${nodeId++}`,
        type,
        position,
        data: { message: 'New message' },
      };

      setNodes((nds) => nds.concat(newNode));
    },
    [reactFlowInstance, setNodes]
  );

  /**
   * Validate flow before saving
   *
   * Validation Rules:
   * - If there is more than one node in the flow
   * - AND more than one node has an empty target handle (no incoming edges)
   * - THEN show error and prevent save
   *
   * Why: In a chatbot flow, typically only one node should be the "start" node.
   * Multiple disconnected nodes indicate an incomplete flow.
   */
  const validateFlow = () => {
    // If 0 or 1 nodes, no validation needed
    if (nodes.length <= 1) {
      return true;
    }

    // Count nodes with empty target handles (no incoming edges)
    const nodesWithoutTarget = nodes.filter((node) => {
      // Check if this node is a target of any edge
      const hasIncomingEdge = edges.some((edge) => edge.target === node.id);
      return !hasIncomingEdge;
    });

    // Error if more than one node has no incoming edges
    if (nodesWithoutTarget.length > 1) {
      return false;
    }

    return true;
  };

  /**
   * Handle save button click
   *
   * 1. Validate the flow
   * 2. If invalid, show error banner
   * 3. If valid, save (currently just logs to console)
   */
  const handleSave = () => {
    const isValid = validateFlow();

    if (!isValid) {
      setShowError(true);
      // Auto-hide error after 3 seconds
      setTimeout(() => setShowError(false), 3000);
      return;
    }

    // Flow is valid - save it
    setShowError(false);
    setShowSuccess(true);
    console.log('Flow saved successfully!');
    console.log('Nodes:', nodes);
    console.log('Edges:', edges);

    // Auto-hide success message after 2 seconds
    setTimeout(() => setShowSuccess(false), 2000);
  };

  return (
    <div className="app">
      {/* Error Banner - Shows validation error */}
      {showError && (
        <div className="error-banner animate-slide-down">
          Cannot save Flow
        </div>
      )}

      {/* Success Banner - Shows save success */}
      {showSuccess && (
        <div className="success-banner animate-slide-down">
          Flow saved successfully!
        </div>
      )}

      {/* Top Bar with Save Button and Undo/Redo Controls */}
      <div className="top-bar">
        <div className="top-bar-left">
          <h1>Chatbot Flow Builder</h1>
        </div>
        <div className="top-bar-right">
          {/* Undo/Redo buttons */}
          <div className="undo-redo-controls">
            <button
              className="icon-button"
              onClick={handleUndo}
              disabled={!canUndo}
              title="Undo (Ctrl+Z)"
            >
              ↶
            </button>
            <button
              className="icon-button"
              onClick={handleRedo}
              disabled={!canRedo}
              title="Redo (Ctrl+Y)"
            >
              ↷
            </button>
          </div>
          <button className="save-button" onClick={handleSave}>
            Save Changes
          </button>
        </div>
      </div>

      {/* Main Content - Flow Canvas + Sidebar */}
      <div className="main-content">
        {/* React Flow Canvas */}
        <div className="flow-canvas" ref={reactFlowWrapper}>
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            onNodeClick={onNodeClick}
            onPaneClick={onPaneClick}
            onInit={setReactFlowInstance}
            onDrop={onDrop}
            onDragOver={onDragOver}
            nodeTypes={nodeTypes}
            fitView
          >
            <Background />
            <Controls />
          </ReactFlow>
        </div>

        {/* Right Sidebar - Shows either NodesPanel or SettingsPanel */}
        <div className="sidebar">
          {selectedNode ? (
            <SettingsPanel
              selectedNode={selectedNode}
              onClose={closeSettingsPanel}
              onUpdateNode={updateNodeData}
              onDelete={() => handleDeleteNode(selectedNode.id)}
            />
          ) : (
            <NodesPanel />
          )}
        </div>
      </div>

      {/* Keyboard shortcuts info tooltip */}
      <div className="shortcuts-info">
        <div className="shortcuts-title">⌨️ Keyboard Shortcuts</div>
        <div className="shortcuts-list">
          <div><kbd>Ctrl+Z</kbd> Undo</div>
          <div><kbd>Ctrl+Y</kbd> Redo</div>
          <div><kbd>Delete</kbd> Delete node</div>
          <div><kbd>Ctrl+S</kbd> Save</div>
        </div>
      </div>
    </div>
  );
}

// Wrap with ReactFlowProvider for context
function App() {
  return (
    <ReactFlowProvider>
      <FlowBuilder />
    </ReactFlowProvider>
  );
}

export default App;