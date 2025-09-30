import React from 'react';
import { Handle, Position } from 'reactflow';
import './TextNode.css';

/**
 * TextNode Component
 *
 * Custom node type representing a text message in the chatbot flow.
 * Features:
 * - Source handle (right): Only ONE edge can originate from here
 * - Target handle (left): MULTIPLE edges can connect here
 * - Displays "Send Message" header with message icon
 * - Shows the message text content
 * - Provides visual feedback when selected
 */
const TextNode = ({ data, selected }) => {
  return (
    <div className={`text-node ${selected ? 'selected' : ''}`}>
      {/* Target Handle - Left side - Can receive MULTIPLE connections */}
      <Handle
        type="target"
        position={Position.Left}
        className="handle target-handle"
        isConnectable={true} // Allow multiple connections
      />

      {/* Node Header - Mint/Teal background */}
      <div className="node-header">
        <span className="message-icon">💬</span>
        <span className="header-text">Send Message</span>
      </div>

      {/* Node Body - Message content */}
      <div className="node-body">
        <div className="message-text">
          {data.message || 'Enter message...'}
        </div>
      </div>

      {/* Source Handle - Right side - Only ONE edge can originate */}
      <Handle
        type="source"
        position={Position.Right}
        className="handle source-handle"
        isConnectable={true}
      />
    </div>
  );
};

export default TextNode;