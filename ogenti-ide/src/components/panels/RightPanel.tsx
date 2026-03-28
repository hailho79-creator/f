'use client';
// ============================================================
// OGENTI IDE - Right Panel (Chat + Todos + Votes + Contributions)
// ============================================================

import React from 'react';
import { useIDEStore } from '@/store/useIDEStore';
import { ChatPanel } from '@/components/chat/ChatPanel';
import { TodoPanel } from './TodoPanel';
import { VotePanel } from './VotePanel';

// ---- Tab Navigation ----
function TabNav() {
  const { activeView, setActiveView, messages, todos, votes } = useIDEStore();

  const tabs = [
    { id: 'chat' as const, label: 'Chat', count: messages.length },
    { id: 'todos' as const, label: 'Tasks', count: todos.filter(t => t.status !== 'done').length },
    { id: 'votes' as const, label: 'Votes', count: votes.filter(v => v.status === 'active').length },
  ];

  return (
    <div className="flex border-b border-gray-800/80 bg-[#0d1117]">
      {tabs.map(tab => (
        <button
          key={tab.id}
          onClick={() => setActiveView(tab.id)}
          className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-medium transition-colors relative ${
            activeView === tab.id
              ? 'text-blue-400'
              : 'text-gray-500 hover:text-gray-300'
          }`}
        >
          {tab.label}
          {tab.count > 0 && (
            <span className={`text-[9px] px-1.5 py-0.5 rounded-full ${
              activeView === tab.id
                ? 'bg-blue-500/20 text-blue-400'
                : 'bg-gray-800 text-gray-500'
            }`}>
              {tab.count}
            </span>
          )}
          {activeView === tab.id && (
            <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-500" />
          )}
        </button>
      ))}
    </div>
  );
}

// ---- Main Right Panel ----
export function RightPanel() {
  return (
    <div className="h-full flex flex-col bg-[#0d1117] border-l border-gray-800/80">
      <TabNav />
      <div className="flex-1 overflow-hidden">
        <ChatPanel />
        <TodoPanel />
        <VotePanel />
      </div>
    </div>
  );
}
