# Chatbot Flow Builder

A visual node-based editor built with React and React Flow that allows users to create chatbot conversation flows by connecting message nodes together.

## Features

- **Visual Node Editor**: Drag-and-drop interface for creating chatbot flows
- **Custom Text Nodes**: Message nodes with mint/teal styling
- **Connection System**:
  - Source handles: Only ONE edge can originate
  - Target handles: MULTIPLE edges can connect
- **Node Editing**: Click nodes to edit their message content in the settings panel
- **Flow Validation**: Prevents saving incomplete flows with multiple unconnected start nodes
- **Extensible Design**: Easy to add new node types in the future

## Technology Stack

- **React** - UI framework
- **React Flow** - Node-based editor library
- **JavaScript** - Programming language

## Getting Started

### Prerequisites

- Node.js (v14 or higher)
- npm or yarn

### Installation

1. Navigate to the project directory:
```bash
cd chatbot-flow-builder
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm start
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser

## Usage

### Creating Nodes

1. Look at the **Nodes Panel** on the right side
2. Drag the **Message** card onto the canvas
3. Drop it where you want to create a new node

### Connecting Nodes

1. Click and drag from a **source handle** (right side of node)
2. Drop on a **target handle** (left side of another node)
3. Note: Each source handle can only have ONE outgoing connection

### Editing Nodes

1. Click on any node to select it
2. The **Settings Panel** will appear on the right
3. Edit the message text in the textarea
4. Click elsewhere or blur the textarea to save changes
5. Click the back arrow to return to the Nodes Panel

### Saving the Flow

1. Click the **Save Changes** button in the top-right
2. If validation passes, you'll see a success message
3. If validation fails (multiple unconnected nodes), you'll see an error banner

## Validation Rules

The flow must meet these criteria to save:

- **Single node or empty**: Always valid
- **Multiple nodes**: At most ONE node can have no incoming connections (the start node)
- If more than one node has no incoming connections, the flow is incomplete and cannot be saved

## Architecture

### Component Structure

```
src/
├── App.js                 # Main application component with flow logic
├── App.css                # Main application styles
├── components/
│   ├── TextNode.js        # Custom text message node component
│   ├── TextNode.css       # Text node styles
│   ├── NodesPanel.js      # Right sidebar with draggable node types
│   ├── NodesPanel.css     # Nodes panel styles
│   ├── SettingsPanel.js   # Right sidebar for editing selected node
│   └── SettingsPanel.css  # Settings panel styles
```

### Key Design Decisions

1. **State Management**: Uses React Flow's built-in hooks for efficient node/edge management

2. **Custom Node Types**: Defined in a nodeTypes object in App.js, making it easy to add new types

3. **Extensible Node Panel**: NodesPanel uses a configuration array for node types

4. **Connection Constraints**: Implemented in onConnect callback by checking existing edges before allowing new connections

5. **Validation Logic**: Counts nodes with no incoming edges to ensure flow has at most one start node

## Extending with New Node Types

To add a new node type:

1. Create the component in components/
2. Register it in the nodeTypes object in App.js
3. Add it to the nodeTypes array in NodesPanel.js

## Testing Scenarios

- ✅ Create single node → saves successfully
- ✅ Create two nodes and connect them → saves successfully
- ✅ Create three nodes, leave two unconnected → shows error
- ✅ Edit node text in Settings Panel → updates the node
- ✅ Try to create multiple edges from one source → prevented
- ✅ Delete edges → updates validation

## License

This project is open source and available for educational purposes.
