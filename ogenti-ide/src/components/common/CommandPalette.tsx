'use client';
// ============================================================
// OGENTI IDE - Command Palette (Ctrl+Shift+P)
// ============================================================

import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { useIDEStore } from '@/store/useIDEStore';
import { getAllFiles } from '@/lib/virtualFS';

interface Command {
  id: string;
  label: string;
  description: string;
  category: string;
  shortcut?: string;
  action: () => void;
}

export function CommandPalette({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const {
    togglePanel, startSimulation, stopSimulation,
    isSimulationRunning, setSimulationSpeed,
    files, openFile, setActiveView,
  } = useIDEStore();

  const allFiles = useMemo(() => getAllFiles(files), [files]);

  const commands: Command[] = useMemo(() => [
    // File commands
    ...allFiles
      .filter(f => f.type === 'file')
      .map(f => ({
        id: `file-${f.id}`,
        label: f.name,
        description: f.path,
        category: 'Files',
        action: () => { openFile(f.id); onClose(); },
      })),

    // Panel commands
    {
      id: 'toggle-explorer',
      label: 'Toggle File Explorer',
      description: 'Show or hide the file explorer panel',
      category: 'View',
      shortcut: 'Ctrl+B',
      action: () => { togglePanel('fileExplorer'); onClose(); },
    },
    {
      id: 'toggle-chat',
      label: 'Toggle Chat Panel',
      description: 'Show or hide the AI chat panel',
      category: 'View',
      action: () => { togglePanel('chat'); onClose(); },
    },
    {
      id: 'toggle-bottom',
      label: 'Toggle Bottom Panel',
      description: 'Show or hide the contribution dashboard',
      category: 'View',
      shortcut: 'Ctrl+J',
      action: () => { togglePanel('bottomPanel'); onClose(); },
    },

    // View commands
    {
      id: 'view-chat',
      label: 'Show Chat',
      description: 'Switch to the chat view',
      category: 'View',
      action: () => { setActiveView('chat'); onClose(); },
    },
    {
      id: 'view-todos',
      label: 'Show Tasks',
      description: 'Switch to the tasks view',
      category: 'View',
      action: () => { setActiveView('todos'); onClose(); },
    },
    {
      id: 'view-votes',
      label: 'Show Votes',
      description: 'Switch to the votes view',
      category: 'View',
      action: () => { setActiveView('votes'); onClose(); },
    },

    // Simulation commands
    {
      id: 'sim-toggle',
      label: isSimulationRunning ? 'Stop AI Team' : 'Start AI Team',
      description: isSimulationRunning ? 'Stop the AI agent simulation' : 'Start the AI agent simulation',
      category: 'Simulation',
      action: () => { isSimulationRunning ? stopSimulation() : startSimulation(); onClose(); },
    },
    {
      id: 'sim-speed-1',
      label: 'Set Speed: 1x (Normal)',
      description: 'Set simulation speed to normal',
      category: 'Simulation',
      action: () => { setSimulationSpeed(1); onClose(); },
    },
    {
      id: 'sim-speed-2',
      label: 'Set Speed: 2x (Fast)',
      description: 'Set simulation speed to 2x',
      category: 'Simulation',
      action: () => { setSimulationSpeed(2); onClose(); },
    },
    {
      id: 'sim-speed-5',
      label: 'Set Speed: 5x (Very Fast)',
      description: 'Set simulation speed to 5x',
      category: 'Simulation',
      action: () => { setSimulationSpeed(5); onClose(); },
    },

    // Editor commands
    {
      id: 'editor-format',
      label: 'Format Document',
      description: 'Format the current document',
      category: 'Editor',
      shortcut: 'Shift+Alt+F',
      action: () => { onClose(); },
    },
    {
      id: 'editor-fold-all',
      label: 'Fold All',
      description: 'Fold all code blocks',
      category: 'Editor',
      action: () => { onClose(); },
    },
    {
      id: 'editor-unfold-all',
      label: 'Unfold All',
      description: 'Unfold all code blocks',
      category: 'Editor',
      action: () => { onClose(); },
    },
  ], [allFiles, isSimulationRunning, openFile, onClose, togglePanel, setActiveView, startSimulation, stopSimulation, setSimulationSpeed]);

  const filteredCommands = useMemo(() => {
    if (!query.trim()) return commands;
    const lowerQuery = query.toLowerCase();
    return commands.filter(cmd =>
      cmd.label.toLowerCase().includes(lowerQuery) ||
      cmd.description.toLowerCase().includes(lowerQuery) ||
      cmd.category.toLowerCase().includes(lowerQuery)
    );
  }, [commands, query]);

  // Group by category
  const groupedCommands = useMemo(() => {
    const groups: Record<string, Command[]> = {};
    filteredCommands.forEach(cmd => {
      if (!groups[cmd.category]) groups[cmd.category] = [];
      groups[cmd.category].push(cmd);
    });
    return groups;
  }, [filteredCommands]);

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex(prev => Math.min(prev + 1, filteredCommands.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex(prev => Math.max(prev - 1, 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const cmd = filteredCommands[selectedIndex];
      if (cmd) cmd.action();
    } else if (e.key === 'Escape') {
      onClose();
    }
  }, [filteredCommands, selectedIndex, onClose]);

  // Scroll selected item into view
  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const selected = list.children[selectedIndex] as HTMLElement;
    if (selected) {
      selected.scrollIntoView({ block: 'nearest' });
    }
  }, [selectedIndex]);

  if (!isOpen) return null;

  let flatIndex = 0;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-start justify-center pt-[15vh] z-50" onClick={onClose}>
      <div
        className="w-[560px] bg-[#1c2128] border border-gray-700 rounded-xl shadow-2xl overflow-hidden"
        onClick={e => e.stopPropagation()}
      >
        {/* Search Input */}
        <div className="flex items-center gap-3 px-4 py-3 border-b border-gray-800">
          <span className="text-gray-500 text-sm">{'>'}</span>
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={e => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type a command or search..."
            className="flex-1 bg-transparent text-sm text-gray-200 placeholder-gray-600 outline-none"
            autoFocus
          />
          <kbd className="text-[10px] text-gray-600 bg-gray-800 px-1.5 py-0.5 rounded border border-gray-700">
            ESC
          </kbd>
        </div>

        {/* Results */}
        <div ref={listRef} className="max-h-[400px] overflow-y-auto py-2">
          {filteredCommands.length === 0 ? (
            <div className="text-center py-8 text-gray-600 text-sm">
              No commands found
            </div>
          ) : (
            Object.entries(groupedCommands).map(([category, cmds]) => (
              <div key={category}>
                <div className="px-4 py-1.5 text-[10px] font-semibold text-gray-500 uppercase tracking-wider">
                  {category}
                </div>
                {cmds.map(cmd => {
                  const currentIndex = flatIndex++;
                  const isSelected = currentIndex === selectedIndex;
                  return (
                    <button
                      key={cmd.id}
                      onClick={cmd.action}
                      onMouseEnter={() => setSelectedIndex(currentIndex)}
                      className={`w-full flex items-center justify-between px-4 py-2 text-left transition-colors ${
                        isSelected ? 'bg-blue-600/20 text-blue-300' : 'text-gray-300 hover:bg-gray-800/50'
                      }`}
                    >
                      <div className="flex-1 min-w-0">
                        <div className="text-sm truncate">{cmd.label}</div>
                        <div className="text-[10px] text-gray-500 truncate">{cmd.description}</div>
                      </div>
                      {cmd.shortcut && (
                        <kbd className="text-[10px] text-gray-500 bg-gray-800 px-1.5 py-0.5 rounded border border-gray-700 ml-3 flex-shrink-0">
                          {cmd.shortcut}
                        </kbd>
                      )}
                    </button>
                  );
                })}
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-4 py-2 border-t border-gray-800 text-[10px] text-gray-600">
          <div className="flex items-center gap-3">
            <span>↑↓ Navigate</span>
            <span>↵ Select</span>
            <span>ESC Close</span>
          </div>
          <span>{filteredCommands.length} commands</span>
        </div>
      </div>
    </div>
  );
}
