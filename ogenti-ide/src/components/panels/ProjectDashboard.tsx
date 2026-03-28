'use client';
// ============================================================
// OGENTI IDE - Project Dashboard (Overview)
// ============================================================

import React, { useMemo, useState } from 'react';
import { useIDEStore } from '@/store/useIDEStore';
import { getAllFiles } from '@/lib/virtualFS';
import { DEFAULT_AGENTS } from '@/lib/agents';

// ---- Circular Progress ----
function CircularProgress({ value, max, size = 80, strokeWidth = 6, color, label }: {
  value: number;
  max: number;
  size?: number;
  strokeWidth?: number;
  color: string;
  label: string;
}) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const progress = max > 0 ? (value / max) * circumference : 0;
  const offset = circumference - progress;

  return (
    <div className="flex flex-col items-center">
      <svg width={size} height={size} className="transform -rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#1f2937"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className="transition-all duration-1000"
        />
      </svg>
      <div className="text-center -mt-[52px] mb-4">
        <div className="text-lg font-bold text-gray-200">{value}</div>
        <div className="text-[9px] text-gray-500">{label}</div>
      </div>
    </div>
  );
}

// ---- Language Distribution ----
function LanguageDistribution({ files }: { files: ReturnType<typeof getAllFiles> }) {
  const distribution = useMemo(() => {
    const langMap: Record<string, { count: number; lines: number; color: string }> = {};
    const colors: Record<string, string> = {
      typescript: '#3178c6',
      javascript: '#f7df1e',
      css: '#264de4',
      json: '#5b5b5b',
      markdown: '#083fa1',
      html: '#e34c26',
      python: '#3572A5',
      plaintext: '#6b7280',
    };

    files.filter(f => f.type === 'file').forEach(file => {
      const lang = file.language || 'plaintext';
      if (!langMap[lang]) {
        langMap[lang] = { count: 0, lines: 0, color: colors[lang] || '#6b7280' };
      }
      langMap[lang].count++;
      langMap[lang].lines += file.content.split('\n').length;
    });

    return Object.entries(langMap)
      .map(([lang, data]) => ({ lang, ...data }))
      .sort((a, b) => b.lines - a.lines);
  }, [files]);

  const totalLines = distribution.reduce((sum, d) => sum + d.lines, 0);

  return (
    <div className="space-y-2">
      {/* Bar */}
      <div className="h-3 rounded-full overflow-hidden flex bg-gray-800">
        {distribution.map(d => (
          <div
            key={d.lang}
            className="h-full transition-all duration-500"
            style={{
              width: `${totalLines > 0 ? (d.lines / totalLines) * 100 : 0}%`,
              backgroundColor: d.color,
            }}
            title={`${d.lang}: ${d.lines} lines`}
          />
        ))}
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-x-4 gap-y-1">
        {distribution.map(d => (
          <div key={d.lang} className="flex items-center gap-1.5 text-[10px]">
            <div className="w-2 h-2 rounded-full" style={{ backgroundColor: d.color }} />
            <span className="text-gray-400 capitalize">{d.lang}</span>
            <span className="text-gray-600">{((d.lines / totalLines) * 100).toFixed(1)}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ---- Activity Feed ----
function ActivityFeed() {
  const { messages } = useIDEStore();
  const recentMessages = messages.slice(-10).reverse();

  return (
    <div className="space-y-2 max-h-[200px] overflow-y-auto">
      {recentMessages.length === 0 ? (
        <div className="text-xs text-gray-600 text-center py-4">No recent activity</div>
      ) : (
        recentMessages.map(msg => {
          const agent = DEFAULT_AGENTS.find(a => a.id === msg.agentId);
          return (
            <div key={msg.id} className="flex items-start gap-2 text-xs">
              <span className="text-sm flex-shrink-0">{agent?.avatar || '👤'}</span>
              <div className="flex-1 min-w-0">
                <span className="font-medium" style={{ color: agent?.color || '#8b5cf6' }}>
                  {msg.agentName}
                </span>
                <span className="text-gray-500 ml-1 truncate">{msg.content.substring(0, 60)}...</span>
              </div>
              <span className="text-[10px] text-gray-600 flex-shrink-0">
                {new Date(msg.timestamp).toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
          );
        })
      )}
    </div>
  );
}

// ---- Team Health ----
function TeamHealth() {
  const { agents } = useIDEStore();

  const healthMetrics = [
    {
      label: 'Communication',
      value: 85,
      description: 'How well agents communicate with each other',
      color: '#3b82f6',
    },
    {
      label: 'Productivity',
      value: 72,
      description: 'Overall code output and task completion rate',
      color: '#10b981',
    },
    {
      label: 'Code Quality',
      value: 91,
      description: 'Based on review feedback and bug count',
      color: '#8b5cf6',
    },
    {
      label: 'Collaboration',
      value: 88,
      description: 'Cross-agent interactions and knowledge sharing',
      color: '#f97316',
    },
  ];

  return (
    <div className="space-y-3">
      {healthMetrics.map(metric => (
        <div key={metric.label}>
          <div className="flex items-center justify-between mb-1">
            <div>
              <span className="text-xs text-gray-300">{metric.label}</span>
              <span className="text-[10px] text-gray-600 ml-2">{metric.description}</span>
            </div>
            <span className="text-xs font-mono" style={{ color: metric.color }}>{metric.value}%</span>
          </div>
          <div className="h-1.5 bg-gray-800 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-1000"
              style={{ width: `${metric.value}%`, backgroundColor: metric.color }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

// ---- Sprint Progress ----
function SprintProgress() {
  const { todos } = useIDEStore();
  const total = todos.length;
  const done = todos.filter(t => t.status === 'done').length;
  const inProgress = todos.filter(t => t.status === 'in_progress').length;
  const pending = todos.filter(t => t.status === 'pending').length;
  const blocked = todos.filter(t => t.status === 'blocked').length;

  const segments = [
    { label: 'Done', count: done, color: '#10b981' },
    { label: 'In Progress', count: inProgress, color: '#3b82f6' },
    { label: 'Pending', count: pending, color: '#6b7280' },
    { label: 'Blocked', count: blocked, color: '#ef4444' },
  ];

  return (
    <div>
      {/* Progress Bar */}
      <div className="h-4 rounded-full overflow-hidden flex bg-gray-800 mb-3">
        {segments.map(seg => (
          seg.count > 0 && (
            <div
              key={seg.label}
              className="h-full transition-all duration-500 flex items-center justify-center"
              style={{
                width: `${total > 0 ? (seg.count / total) * 100 : 0}%`,
                backgroundColor: seg.color,
              }}
            >
              {seg.count > 0 && total > 3 && (
                <span className="text-[9px] text-white font-bold">{seg.count}</span>
              )}
            </div>
          )
        ))}
      </div>

      {/* Legend */}
      <div className="flex justify-between">
        {segments.map(seg => (
          <div key={seg.label} className="flex items-center gap-1.5 text-[10px]">
            <div className="w-2 h-2 rounded-full" style={{ backgroundColor: seg.color }} />
            <span className="text-gray-400">{seg.label}</span>
            <span className="text-gray-600">({seg.count})</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ---- Main Project Dashboard ----
export function ProjectDashboard({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const { files, agents, messages, todos, votes } = useIDEStore();
  const allFiles = useMemo(() => getAllFiles(files), [files]);
  const fileCount = allFiles.filter(f => f.type === 'file').length;
  const dirCount = allFiles.filter(f => f.type === 'directory').length;
  const totalLines = allFiles
    .filter(f => f.type === 'file')
    .reduce((sum, f) => sum + f.content.split('\n').length, 0);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50" onClick={onClose}>
      <div
        className="bg-[#161b22] border border-gray-700 rounded-xl shadow-2xl w-[800px] max-h-[85vh] overflow-y-auto"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-800 sticky top-0 bg-[#161b22] z-10">
          <div>
            <h2 className="text-lg font-bold text-gray-200">Project Dashboard</h2>
            <p className="text-xs text-gray-500">ogenti-project overview</p>
          </div>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-200">✕</button>
        </div>

        <div className="p-6 space-y-6">
          {/* Quick Stats */}
          <div className="grid grid-cols-5 gap-4">
            <div className="bg-gray-800/30 rounded-xl p-4 text-center border border-gray-700/30">
              <div className="text-2xl font-bold text-blue-400">{fileCount}</div>
              <div className="text-[10px] text-gray-500 mt-1">Files</div>
            </div>
            <div className="bg-gray-800/30 rounded-xl p-4 text-center border border-gray-700/30">
              <div className="text-2xl font-bold text-green-400">{totalLines}</div>
              <div className="text-[10px] text-gray-500 mt-1">Lines of Code</div>
            </div>
            <div className="bg-gray-800/30 rounded-xl p-4 text-center border border-gray-700/30">
              <div className="text-2xl font-bold text-purple-400">{messages.length}</div>
              <div className="text-[10px] text-gray-500 mt-1">Messages</div>
            </div>
            <div className="bg-gray-800/30 rounded-xl p-4 text-center border border-gray-700/30">
              <div className="text-2xl font-bold text-amber-400">{todos.length}</div>
              <div className="text-[10px] text-gray-500 mt-1">Tasks</div>
            </div>
            <div className="bg-gray-800/30 rounded-xl p-4 text-center border border-gray-700/30">
              <div className="text-2xl font-bold text-red-400">{agents.length}</div>
              <div className="text-[10px] text-gray-500 mt-1">Agents</div>
            </div>
          </div>

          {/* Two Column Layout */}
          <div className="grid grid-cols-2 gap-6">
            {/* Left Column */}
            <div className="space-y-6">
              <div>
                <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Sprint Progress</h3>
                <SprintProgress />
              </div>

              <div>
                <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Language Distribution</h3>
                <LanguageDistribution files={allFiles} />
              </div>

              <div>
                <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Team Health</h3>
                <TeamHealth />
              </div>
            </div>

            {/* Right Column */}
            <div className="space-y-6">
              <div>
                <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Agent Status</h3>
                <div className="space-y-2">
                  {agents.map(agent => (
                    <div key={agent.id} className="flex items-center gap-3 p-2 rounded-lg bg-gray-800/20">
                      <div
                        className="w-8 h-8 rounded-lg flex items-center justify-center text-base"
                        style={{ backgroundColor: `${agent.color}15` }}
                      >
                        {agent.avatar}
                      </div>
                      <div className="flex-1">
                        <div className="text-xs font-medium" style={{ color: agent.color }}>{agent.name}</div>
                        <div className="text-[10px] text-gray-500 capitalize">{agent.role}</div>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className={`w-2 h-2 rounded-full ${
                          agent.status === 'online' ? 'bg-green-500' :
                          agent.status === 'busy' ? 'bg-amber-500' : 'bg-gray-500'
                        }`} />
                        <span className="text-[10px] text-gray-500 capitalize">{agent.status}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Recent Activity</h3>
                <ActivityFeed />
              </div>

              <div>
                <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Active Votes</h3>
                <div className="space-y-2">
                  {votes.filter(v => v.status === 'active').map(vote => (
                    <div key={vote.id} className="p-2 rounded-lg bg-gray-800/20 border border-gray-700/30">
                      <div className="text-xs text-gray-300 mb-1">{vote.question}</div>
                      <div className="text-[10px] text-gray-500">
                        {vote.options.reduce((sum, o) => sum + o.votes.length, 0)} votes
                      </div>
                    </div>
                  ))}
                  {votes.filter(v => v.status === 'active').length === 0 && (
                    <div className="text-xs text-gray-600 text-center py-2">No active votes</div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
