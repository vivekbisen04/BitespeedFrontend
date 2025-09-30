import React, { useState, useEffect } from 'react';
import './SettingsPanel.css';

/**
 * SettingsPanel Component
 *
 * Right sidebar panel that appears when a node is selected.
 * Replaces the NodesPanel to allow editing the selected node's properties.
 *
 * Features:
 * - Back arrow to return to NodesPanel (deselect node)
 * - Display node type ("Message")
 * - Text input field to edit message content
 * - Updates node data in real-time
 * - Delete button to remove the node
 *
 * Props:
 * - selectedNode: The currently selected node object
 * - onClose: Callback to close the panel (deselect node)
 * - onUpdateNode: Callback to update the node's data
 * - onDelete: Callback to delete the node
 */
const SettingsPanel = ({ selectedNode, onClose, onUpdateNode, onDelete }) => {
  // Local state for the text input to allow real-time editing
  const [messageText, setMessageText] = useState('');

  // Initialize message text when a node is selected
  useEffect(() => {
    if (selectedNode?.data?.message) {
      setMessageText(selectedNode.data.message);
    } else {
      setMessageText('');
    }
  }, [selectedNode]);

  /**
   * Handle text change
   * Update local state immediately for responsive UX
   */
  const handleTextChange = (e) => {
    setMessageText(e.target.value);
  };

  /**
   * Handle blur event
   * When user clicks away from the textarea, update the node data
   * This ensures changes are persisted to the flow
   */
  const handleBlur = () => {
    if (selectedNode) {
      onUpdateNode(selectedNode.id, { message: messageText });
    }
  };

  return (
    <div className="settings-panel">
      {/* Header with back button */}
      <div className="panel-header">
        <button className="back-button" onClick={onClose} title="Back to Nodes">
          ←
        </button>
        <h3>Message</h3>
      </div>

      {/* Settings Content */}
      <div className="panel-content">
        <div className="settings-section">
          <label className="settings-label">Text</label>
          <textarea
            className="message-textarea"
            value={messageText}
            onChange={handleTextChange}
            onBlur={handleBlur}
            placeholder="Enter your message..."
            rows={5}
          />
        </div>

        {/* Delete Button */}
        <div className="settings-section">
          <button className="delete-button" onClick={onDelete}>
            🗑️ Delete Node
          </button>
        </div>
      </div>
    </div>
  );
};

export default SettingsPanel;