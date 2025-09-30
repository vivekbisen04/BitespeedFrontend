# Chatbot Flow Builder

A sleek, intuitive visual editor for designing chatbot conversation flows. Built with React and React Flow, this tool makes creating chatbot logic as simple as drag, drop, and connect.

**[Live Demo](https://bitespeed-frontend-black.vercel.app/)**

## What's Inside

### Core Features
- **Drag & Drop Interface** - Grab message nodes from the sidebar and drop them onto the canvas
- **Visual Connections** - Draw connections between nodes to create conversation flows
- **Smart Validation** - The app prevents you from creating invalid flows (every flow needs a clear starting point!)
- **Real-time Editing** - Click any node to edit its message in the settings panel
- **Auto-Save** - Your work is automatically saved to browser storage, so you never lose progress

### Power User Features
- **Responsive Design** - Works beautifully on desktop, tablet, and mobile
- **Smooth Animations** - Polished transitions and visual feedback throughout
- **Persistent Storage** - Your flows are saved locally and reload automatically

### Connection Rules
- **Source Handles** (right side): Only ONE connection allowed - keeps your flow clean and logical
- **Target Handles** (left side): Multiple connections welcome - perfect for consolidating conversation paths

##  Quick Start

```bash
# Install dependencies
npm install

# Fire up the dev server
npm start

# Open http://localhost:3000 and start building!
```

##  How to Use

1. **Add Nodes**: Drag the "Message" card from the right panel onto the canvas
2. **Connect Them**: Click and drag from the right handle of one node to the left handle of another
3. **Edit Content**: Click any node to open the settings panel and edit its message
4. **Delete Nodes**: Select a node and press Delete, or use the delete button in settings
5. **Save Your Work**: Hit the "Save Changes" button (or `Ctrl+S`) - the app will validate your flow first
6. **Undo Mistakes**: Made a mistake? Just hit `Ctrl+Z` to undo
