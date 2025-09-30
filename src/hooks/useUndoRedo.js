import { useState, useCallback } from 'react';

/**
 * useUndoRedo Hook
 *
 * Custom hook to manage undo/redo functionality for the flow builder.
 * Maintains a history of states and allows navigation through them.
 *
 * Features:
 * - Tracks history of nodes and edges
 * - Supports undo (go back in history)
 * - Supports redo (go forward in history)
 * - Limits history to prevent memory issues
 *
 * @param {number} maxHistory - Maximum number of history states to keep (default: 50)
 * @returns {object} - History state and control functions
 */
const useUndoRedo = (maxHistory = 50) => {
  // History stack - array of { nodes, edges } states
  const [history, setHistory] = useState([{ nodes: [], edges: [] }]);

  // Current position in history (0 is oldest, length-1 is newest)
  const [currentIndex, setCurrentIndex] = useState(0);

  /**
   * Take a snapshot of current state
   * Adds new state to history and clears any "future" states if we're in the middle
   */
  const takeSnapshot = useCallback((nodes, edges) => {
    setHistory((prev) => {
      // If we're not at the end of history, remove all states after current
      const newHistory = prev.slice(0, currentIndex + 1);

      // Add new state
      const updatedHistory = [...newHistory, { nodes, edges }];

      // Limit history size
      if (updatedHistory.length > maxHistory) {
        return updatedHistory.slice(1);
      }

      return updatedHistory;
    });

    // Move to the new state
    setCurrentIndex((prev) => {
      const newIndex = prev + 1;
      return newIndex >= maxHistory ? maxHistory - 1 : newIndex;
    });
  }, [currentIndex, maxHistory]);

  /**
   * Undo - Go back one state in history
   */
  const undo = useCallback(() => {
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
      return history[currentIndex - 1];
    }
    return null;
  }, [currentIndex, history]);

  /**
   * Redo - Go forward one state in history
   */
  const redo = useCallback(() => {
    if (currentIndex < history.length - 1) {
      setCurrentIndex((prev) => prev + 1);
      return history[currentIndex + 1];
    }
    return null;
  }, [currentIndex, history]);

  /**
   * Check if undo is available
   */
  const canUndo = currentIndex > 0;

  /**
   * Check if redo is available
   */
  const canRedo = currentIndex < history.length - 1;

  /**
   * Clear all history
   */
  const clearHistory = useCallback(() => {
    setHistory([{ nodes: [], edges: [] }]);
    setCurrentIndex(0);
  }, []);

  return {
    takeSnapshot,
    undo,
    redo,
    canUndo,
    canRedo,
    clearHistory,
  };
};

export default useUndoRedo;