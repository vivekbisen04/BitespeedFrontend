import React from 'react';
import './NodesPanel.css';

/**
 * NodesPanel Component
 *
 * Right sidebar panel that displays available node types for drag-and-drop.
 * Design is EXTENSIBLE - new node types can be easily added to the nodeTypes array.
 *
 * Each node type has:
 * - id: Unique identifier for the node type
 * - type: The node type identifier (matches React Flow custom node type)
 * - label: Display name
 * - icon: Visual icon/emoji
 * - description: Optional description
 *
 * To add new node types in the future:
 * 1. Add a new object to the nodeTypes array
 * 2. Create the corresponding custom node component
 * 3. Register it in the nodeTypes prop of ReactFlow
 */

// Configuration array for node types - EASILY EXTENSIBLE
const nodeTypes = [
  {
    id: 'message',
    type: 'textNode',
    label: 'Message',
    icon: '💬',
    description: 'Send a text message'
  }
  // Future node types can be added here:
  // {
  //   id: 'question',
  //   type: 'questionNode',
  //   label: 'Question',
  //   icon: '❓',
  //   description: 'Ask a question'
  // },
  // {
  //   id: 'action',
  //   type: 'actionNode',
  //   label: 'Action',
  //   icon: '⚡',
  //   description: 'Trigger an action'
  // }
];

const NodesPanel = () => {
  /**
   * onDragStart handler
   *
   * When user starts dragging a node type from the panel:
   * - Set the dataTransfer effectAllowed to 'move'
   * - Store the node type in dataTransfer so we can create the right node on drop
   */
  const onDragStart = (event, nodeType) => {
    event.dataTransfer.effectAllowed = 'move';
    event.dataTransfer.setData('application/reactflow', nodeType.type);
    event.dataTransfer.setData('nodeTypeId', nodeType.id);
  };

  return (
    <div className="nodes-panel">
      <div className="panel-header">
        <h3>Nodes</h3>
      </div>
      <div className="panel-content">
        {/* Render all available node types */}
        {nodeTypes.map((nodeType) => (
          <div
            key={nodeType.id}
            className="node-type-card"
            draggable
            onDragStart={(e) => onDragStart(e, nodeType)}
          >
            <div className="node-type-icon">{nodeType.icon}</div>
            <div className="node-type-info">
              <div className="node-type-label">{nodeType.label}</div>
              {nodeType.description && (
                <div className="node-type-description">{nodeType.description}</div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default NodesPanel;