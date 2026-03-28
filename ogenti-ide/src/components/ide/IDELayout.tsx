'use client';
// ============================================================
// OGENTI IDE - Main IDE Layout (Full Integration)
// ============================================================

import React, { useEffect, useRef, useCallback, useState } from 'react';
import { useIDEStore } from '@/store/useIDEStore';
import { Toolbar } from './Toolbar';
import { FileExplorer } from './FileExplorer';
import { CodeEditor } from './CodeEditor';
import { RightPanel } from '@/components/panels/RightPanel';
import { ContributionPanel } from '@/components/panels/ContributionPanel';
import { TerminalPanel } from '@/components/panels/TerminalPanel';
import { SettingsPanel } from '@/components/panels/SettingsPanel';
import { CommandPalette } from '@/components/common/CommandPalette';
import { NotificationCenter } from '@/components/common/NotificationCenter';
import { WelcomeScreen } from '@/components/common/WelcomeScreen';
import { SearchPanel } from '@/components/common/SearchPanel';
import { SimulationRunner } from '@/lib/simulation';
import { ChatMessage } from '@/types';

// ---- Resizable Divider ----
function ResizeDivider({ onResize, direction = 'horizontal' }: {
  onResize: (delta: number) => void;
  direction?: 'horizontal' | 'vertical';
}) {
  const isDragging = useRef(false);
  const lastPos = useRef(0);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    isDragging.current = true;
    lastPos.current = direction === 'horizontal' ? e.clientX : e.clientY;
    document.body.style.cursor = direction === 'horizontal' ? 'col-resize' : 'row-resize';
    document.body.style.userSelect = 'none';

    const handleMouseMove = (e: MouseEvent) => {
      if (!isDragging.current) return;
      const currentPos = direction === 'horizontal' ? e.clientX : e.clientY;
      const delta = currentPos - lastPos.current;
      lastPos.current = currentPos;
      onResize(delta);
    };

    const handleMouseUp = () => {
      isDragging.current = false;
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
  }, [onResize, direction]);

  return (
    <div
      className={`flex-shrink-0 ${
        direction === 'horizontal'
          ? 'w-1 cursor-col-resize hover:bg-blue-500/50 active:bg-blue-500'
          : 'h-1 cursor-row-resize hover:bg-blue-500/50 active:bg-blue-500'
      } bg-gray-800/50 transition-colors group`}
      onMouseDown={handleMouseDown}
    >
      <div className={`${
        direction === 'horizontal' ? 'w-full h-full' : 'h-full w-full'
      } group-hover:bg-blue-500/30`} />
    </div>
  );
}

// ---- Bottom Panel Tabs ----
function BottomPanelTabs({ activeTab, onTabChange }: {
  activeTab: 'contributions' | 'terminal' | 'problems';
  onTabChange: (tab: 'contributions' | 'terminal' | 'problems') => void;
}) {
  const tabs = [
    { id: 'contributions' as const, label: 'Contributions' },
    { id: 'terminal' as const, label: 'Terminal' },
    { id: 'problems' as const, label: 'Problems' },
  ];

  return (
    <div className="flex items-center border-b border-gray-800/80 bg-[#0d1117]">
      {tabs.map(tab => (
        <button
          key={tab.id}
          onClick={() => onTabChange(tab.id)}
          className={`px-4 py-1.5 text-[11px] font-medium transition-colors relative ${
            activeTab === tab.id
              ? 'text-gray-200'
              : 'text-gray-500 hover:text-gray-300'
          }`}
        >
          {tab.label}
          {activeTab === tab.id && (
            <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-500" />
          )}
        </button>
      ))}
    </div>
  );
}

// ---- Problems Panel ----
function ProblemsPanel() {
  const problems = [
    { type: 'warning', file: 'src/components/Header.tsx', line: 12, message: 'Unused variable \'isMenuOpen\'' },
    { type: 'info', file: 'src/lib/utils.ts', line: 5, message: 'Consider using const instead of let' },
    { type: 'warning', file: 'src/components/Main.tsx', line: 28, message: 'Missing key prop in list rendering' },
  ];

  return (
    <div className="h-full bg-[#0d1117] overflow-y-auto">
      <div className="px-4 py-2 text-[10px] text-gray-500">
        {problems.length} problems ({problems.filter(p => p.type === 'error').length} errors, {problems.filter(p => p.type === 'warning').length} warnings)
      </div>
      {problems.map((problem, i) => (
        <div key={i} className="flex items-center gap-3 px-4 py-1.5 hover:bg-gray-800/30 cursor-pointer text-xs">
          <span className={problem.type === 'error' ? 'text-red-400' : problem.type === 'warning' ? 'text-amber-400' : 'text-blue-400'}>
            {problem.type === 'error' ? '●' : problem.type === 'warning' ? '▲' : 'ℹ'}
          </span>
          <span className="text-gray-400 flex-1">{problem.message}</span>
          <span className="text-gray-600 font-mono">{problem.file}:{problem.line}</span>
        </div>
      ))}
    </div>
  );
}

// ---- Status Bar ----
function StatusBar() {
  const { agents, isSimulationRunning, messages, todos } = useIDEStore();
  const busyAgents = agents.filter(a => a.status === 'busy');
  const doneTodos = todos.filter(t => t.status === 'done').length;

  return (
    <div className="h-6 bg-[#0d1117] border-t border-gray-800/80 flex items-center justify-between px-4 text-[11px] text-gray-500 select-none">
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-1.5">
          <span className={`w-2 h-2 rounded-full ${isSimulationRunning ? 'bg-green-500 animate-pulse' : 'bg-gray-600'}`} />
          <span>{isSimulationRunning ? 'AI Team Active' : 'AI Team Idle'}</span>
        </div>
        {busyAgents.length > 0 && (
          <span className="text-amber-400">
            {busyAgents.map(a => a.name).join(', ')} working...
          </span>
        )}
      </div>
      <div className="flex items-center gap-4">
        <span>{messages.length} messages</span>
        <span>{doneTodos}/{todos.length} tasks done</span>
        <span className="text-gray-600">OGENTI IDE v1.0</span>
      </div>
    </div>
  );
}

// ---- Main IDE Layout ----
export function IDELayout() {
  const {
    layout, setLayout,
    isSimulationRunning, simulationSpeed,
    addMessage, setTyping, updateAgentStats,
    agents,
  } = useIDEStore();

  const simulationRef = useRef<SimulationRunner | null>(null);
  const [isReady, setIsReady] = useState(false);
  const [showWelcome, setShowWelcome] = useState(true);
  const [showSettings, setShowSettings] = useState(false);
  const [showCommandPalette, setShowCommandPalette] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [bottomTab, setBottomTab] = useState<'contributions' | 'terminal' | 'problems'>('contributions');

  // Initialize
  useEffect(() => {
    setIsReady(true);
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ctrl+Shift+P: Command Palette
      if (e.ctrlKey && e.shiftKey && e.key === 'P') {
        e.preventDefault();
        setShowCommandPalette(prev => !prev);
      }
      // Ctrl+B: Toggle File Explorer
      if (e.ctrlKey && e.key === 'b') {
        e.preventDefault();
        useIDEStore.getState().togglePanel('fileExplorer');
      }
      // Ctrl+J: Toggle Bottom Panel
      if (e.ctrlKey && e.key === 'j') {
        e.preventDefault();
        useIDEStore.getState().togglePanel('bottomPanel');
      }
      // Ctrl+Shift+F: Search
      if (e.ctrlKey && e.shiftKey && e.key === 'F') {
        e.preventDefault();
        setShowSearch(prev => !prev);
      }
      // Ctrl+,: Settings
      if (e.ctrlKey && e.key === ',') {
        e.preventDefault();
        setShowSettings(prev => !prev);
      }
      // Escape: Close overlays
      if (e.key === 'Escape') {
        setShowCommandPalette(false);
        setShowSettings(false);
        setShowNotifications(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Initialize simulation
  useEffect(() => {
    if (!isReady) return;

    const onMessage = (message: ChatMessage) => {
      addMessage(message);
    };

    const onTypingChange = (agentId: string, isTyping: boolean) => {
      setTyping(agentId, isTyping);
    };

    const onFileAction = (_action: { action: string; path: string; name: string; content: string }) => {
      // File modifications from agents are handled through the store
    };

    const onStatsUpdate = (agentId: string, stats: Record<string, number>) => {
      updateAgentStats(agentId, stats);
    };

    simulationRef.current = new SimulationRunner(
      onMessage,
      onTypingChange,
      onFileAction,
      onStatsUpdate,
    );

    return () => {
      simulationRef.current?.stop();
    };
  }, [isReady, addMessage, setTyping, updateAgentStats, agents]);

  // Start/stop simulation
  useEffect(() => {
    if (!simulationRef.current) return;
    if (isSimulationRunning) {
      simulationRef.current.start(simulationSpeed);
    } else {
      simulationRef.current.stop();
    }
  }, [isSimulationRunning, simulationSpeed]);

  // Update simulation speed
  useEffect(() => {
    simulationRef.current?.setSpeed(simulationSpeed);
  }, [simulationSpeed]);

  // Resize handlers
  const handleFileExplorerResize = useCallback((delta: number) => {
    setLayout({
      fileExplorerWidth: Math.max(180, Math.min(500, layout.fileExplorerWidth + delta)),
    });
  }, [layout.fileExplorerWidth, setLayout]);

  const handleChatResize = useCallback((delta: number) => {
    setLayout({
      chatWidth: Math.max(300, Math.min(700, layout.chatWidth - delta)),
    });
  }, [layout.chatWidth, setLayout]);

  const handleBottomResize = useCallback((delta: number) => {
    setLayout({
      bottomPanelHeight: Math.max(150, Math.min(500, layout.bottomPanelHeight - delta)),
    });
  }, [layout.bottomPanelHeight, setLayout]);

  // Loading state
  if (!isReady) {
    return (
      <div className="h-screen bg-[#0d1117] flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-xl font-bold mx-auto mb-4 animate-pulse">
            O
          </div>
          <div className="text-gray-400 text-sm">Loading OGENTI IDE...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-[#0d1117] overflow-hidden">
      {/* Welcome Screen */}
      {showWelcome && <WelcomeScreen onDismiss={() => setShowWelcome(false)} />}

      {/* Command Palette */}
      <CommandPalette isOpen={showCommandPalette} onClose={() => setShowCommandPalette(false)} />

      {/* Settings */}
      <SettingsPanel isOpen={showSettings} onClose={() => setShowSettings(false)} />

      {/* Notification Center */}
      <NotificationCenter isOpen={showNotifications} onClose={() => setShowNotifications(false)} />

      {/* Top Toolbar */}
      <Toolbar />

      {/* Main Content Area */}
      <div className="flex-1 flex overflow-hidden">
        {/* Search Panel (replaces file explorer when active) */}
        {showSearch && (
          <>
            <div style={{ width: layout.fileExplorerWidth }} className="flex-shrink-0 overflow-hidden">
              <SearchPanel isOpen={showSearch} onClose={() => setShowSearch(false)} />
            </div>
            <ResizeDivider onResize={handleFileExplorerResize} direction="horizontal" />
          </>
        )}

        {/* File Explorer */}
        {layout.showFileExplorer && !showSearch && (
          <>
            <div style={{ width: layout.fileExplorerWidth }} className="flex-shrink-0 overflow-hidden">
              <FileExplorer />
            </div>
            <ResizeDivider onResize={handleFileExplorerResize} direction="horizontal" />
          </>
        )}

        {/* Center: Editor + Bottom Panel */}
        <div className="flex-1 flex flex-col overflow-hidden min-w-0">
          {/* Code Editor */}
          <div className="flex-1 overflow-hidden">
            <CodeEditor />
          </div>

          {/* Bottom Panel */}
          {layout.showBottomPanel && (
            <>
              <ResizeDivider onResize={handleBottomResize} direction="vertical" />
              <div style={{ height: layout.bottomPanelHeight }} className="flex-shrink-0 overflow-hidden flex flex-col">
                <BottomPanelTabs activeTab={bottomTab} onTabChange={setBottomTab} />
                <div className="flex-1 overflow-hidden">
                  {bottomTab === 'contributions' && <ContributionPanel />}
                  {bottomTab === 'terminal' && <TerminalPanel />}
                  {bottomTab === 'problems' && <ProblemsPanel />}
                </div>
              </div>
            </>
          )}
        </div>

        {/* Right Panel (Chat/Todos/Votes) */}
        {layout.showChat && (
          <>
            <ResizeDivider onResize={handleChatResize} direction="horizontal" />
            <div style={{ width: layout.chatWidth }} className="flex-shrink-0 overflow-hidden">
              <RightPanel />
            </div>
          </>
        )}
      </div>

      {/* Status Bar */}
      <StatusBar />
    </div>
  );
}
