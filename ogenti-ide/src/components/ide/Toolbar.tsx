'use client';
// ============================================================
// OGENTI IDE - Top Toolbar
// ============================================================

import React, { useState } from 'react';
import { useIDEStore } from '@/store/useIDEStore';

export function Toolbar() {
  const {
    isSimulationRunning, startSimulation, stopSimulation,
    simulationSpeed, setSimulationSpeed,
    layout, togglePanel, agents, notifications,
  } = useIDEStore();
  const [showSpeedMenu, setShowSpeedMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  const onlineAgents = agents.filter(a => a.status === 'online' || a.status === 'busy').length;
  const unreadNotifications = notifications.filter(n => !n.read).length;

  return (
    <div className="h-11 bg-[#0d1117] border-b border-gray-800/80 flex items-center justify-between px-4 select-none">
      {/* Left: Logo & Project */}
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-xs font-bold shadow-lg shadow-blue-500/20">
            O
          </div>
          <span className="text-sm font-bold text-gray-200 tracking-tight">OGENTI IDE</span>
        </div>

        <div className="h-4 w-px bg-gray-800" />

        <div className="flex items-center gap-2 text-xs text-gray-500">
          <span className="text-gray-400 font-medium">ogenti-project</span>
          <span className="text-gray-700">/</span>
          <span>main</span>
        </div>
      </div>

      {/* Center: Simulation Controls */}
      <div className="flex items-center gap-3">
        <button
          onClick={isSimulationRunning ? stopSimulation : startSimulation}
          className={`flex items-center gap-2 px-4 py-1.5 rounded-lg text-xs font-medium transition-all ${
            isSimulationRunning
              ? 'bg-red-500/20 text-red-400 border border-red-500/30 hover:bg-red-500/30'
              : 'bg-green-500/20 text-green-400 border border-green-500/30 hover:bg-green-500/30'
          }`}
        >
          <span className={`w-2 h-2 rounded-full ${isSimulationRunning ? 'bg-red-500 animate-pulse' : 'bg-green-500'}`} />
          {isSimulationRunning ? 'Stop AI Team' : 'Start AI Team'}
        </button>

        {/* Speed Control */}
        <div className="relative">
          <button
            onClick={() => setShowSpeedMenu(!showSpeedMenu)}
            className="flex items-center gap-1 px-2 py-1.5 rounded text-[11px] text-gray-400 hover:text-gray-200 bg-gray-800/30 hover:bg-gray-800/60 transition-colors"
          >
            <span>{simulationSpeed}x</span>
            <span className="text-[8px]">▼</span>
          </button>
          {showSpeedMenu && (
            <div className="absolute top-full mt-1 right-0 bg-gray-800 border border-gray-700 rounded-lg shadow-xl z-50 overflow-hidden">
              {[0.5, 1, 1.5, 2, 3, 5].map(speed => (
                <button
                  key={speed}
                  onClick={() => { setSimulationSpeed(speed); setShowSpeedMenu(false); }}
                  className={`block w-full px-4 py-1.5 text-xs text-left hover:bg-gray-700 transition-colors ${
                    simulationSpeed === speed ? 'text-blue-400' : 'text-gray-300'
                  }`}
                >
                  {speed}x {speed === 1 ? '(Normal)' : speed > 2 ? '(Fast)' : ''}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Agent Status */}
        <div className="flex items-center gap-1.5 px-2 py-1 rounded bg-gray-800/20 text-[11px] text-gray-400">
          <span className="w-2 h-2 rounded-full bg-green-500" />
          <span>{onlineAgents} agents online</span>
        </div>
      </div>

      {/* Right: Panel Toggles & Notifications */}
      <div className="flex items-center gap-2">
        <button
          onClick={() => togglePanel('fileExplorer')}
          className={`px-2 py-1.5 rounded text-[11px] transition-colors ${
            layout.showFileExplorer ? 'text-blue-400 bg-blue-500/10' : 'text-gray-500 hover:text-gray-300'
          }`}
          title="Toggle File Explorer"
        >
          Files
        </button>
        <button
          onClick={() => togglePanel('chat')}
          className={`px-2 py-1.5 rounded text-[11px] transition-colors ${
            layout.showChat ? 'text-blue-400 bg-blue-500/10' : 'text-gray-500 hover:text-gray-300'
          }`}
          title="Toggle Chat Panel"
        >
          Chat
        </button>
        <button
          onClick={() => togglePanel('bottomPanel')}
          className={`px-2 py-1.5 rounded text-[11px] transition-colors ${
            layout.showBottomPanel ? 'text-blue-400 bg-blue-500/10' : 'text-gray-500 hover:text-gray-300'
          }`}
          title="Toggle Bottom Panel"
        >
          Dashboard
        </button>

        <div className="h-4 w-px bg-gray-800 mx-1" />

        {/* Notifications */}
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative px-2 py-1.5 rounded text-[11px] text-gray-500 hover:text-gray-300 transition-colors"
          >
            Alerts
            {unreadNotifications > 0 && (
              <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-red-500 rounded-full text-[9px] text-white flex items-center justify-center">
                {unreadNotifications}
              </span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
