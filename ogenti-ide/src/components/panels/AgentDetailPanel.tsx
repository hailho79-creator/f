'use client';
// ============================================================
// OGENTI IDE - Agent Detail Panel
// ============================================================

import React, { useState, useMemo } from 'react';
import { useIDEStore } from '@/store/useIDEStore';
import { Agent, AgentRole, ContributionData } from '@/types';
import { DEFAULT_AGENTS } from '@/lib/agents';

// ---- Skill Radar Chart (CSS-based) ----
function SkillRadar({ skills }: { skills: { name: string; level: number }[] }) {
  const maxLevel = 100;
  const centerX = 100;
  const centerY = 100;
  const radius = 80;
  const angleStep = (2 * Math.PI) / skills.length;

  return (
    <div className="relative w-[200px] h-[200px] mx-auto">
      <svg viewBox="0 0 200 200" className="w-full h-full">
        {/* Background rings */}
        {[0.25, 0.5, 0.75, 1].map((scale, i) => (
          <polygon
            key={i}
            points={skills.map((_, j) => {
              const angle = j * angleStep - Math.PI / 2;
              const x = centerX + Math.cos(angle) * radius * scale;
              const y = centerY + Math.sin(angle) * radius * scale;
              return `${x},${y}`;
            }).join(' ')}
            fill="none"
            stroke="#1f2937"
            strokeWidth="1"
          />
        ))}

        {/* Axis lines */}
        {skills.map((_, i) => {
          const angle = i * angleStep - Math.PI / 2;
          const x = centerX + Math.cos(angle) * radius;
          const y = centerY + Math.sin(angle) * radius;
          return (
            <line
              key={i}
              x1={centerX}
              y1={centerY}
              x2={x}
              y2={y}
              stroke="#1f2937"
              strokeWidth="1"
            />
          );
        })}

        {/* Data polygon */}
        <polygon
          points={skills.map((skill, i) => {
            const angle = i * angleStep - Math.PI / 2;
            const r = (skill.level / maxLevel) * radius;
            const x = centerX + Math.cos(angle) * r;
            const y = centerY + Math.sin(angle) * r;
            return `${x},${y}`;
          }).join(' ')}
          fill="rgba(59, 130, 246, 0.2)"
          stroke="#3b82f6"
          strokeWidth="2"
        />

        {/* Data points */}
        {skills.map((skill, i) => {
          const angle = i * angleStep - Math.PI / 2;
          const r = (skill.level / maxLevel) * radius;
          const x = centerX + Math.cos(angle) * r;
          const y = centerY + Math.sin(angle) * r;
          return (
            <circle
              key={i}
              cx={x}
              cy={y}
              r="3"
              fill="#3b82f6"
            />
          );
        })}

        {/* Labels */}
        {skills.map((skill, i) => {
          const angle = i * angleStep - Math.PI / 2;
          const x = centerX + Math.cos(angle) * (radius + 20);
          const y = centerY + Math.sin(angle) * (radius + 20);
          return (
            <text
              key={i}
              x={x}
              y={y}
              textAnchor="middle"
              dominantBaseline="middle"
              className="fill-gray-400 text-[9px]"
            >
              {skill.name}
            </text>
          );
        })}
      </svg>
    </div>
  );
}

// ---- Activity Timeline ----
function ActivityTimeline({ activities }: { activities: { time: string; action: string; type: string }[] }) {
  const typeColors: Record<string, string> = {
    code: 'bg-blue-500',
    review: 'bg-purple-500',
    message: 'bg-green-500',
    bug: 'bg-red-500',
    suggestion: 'bg-amber-500',
  };

  return (
    <div className="space-y-3">
      {activities.map((activity, i) => (
        <div key={i} className="flex gap-3">
          <div className="flex flex-col items-center">
            <div className={`w-2.5 h-2.5 rounded-full ${typeColors[activity.type] || 'bg-gray-500'}`} />
            {i < activities.length - 1 && <div className="w-px flex-1 bg-gray-800 mt-1" />}
          </div>
          <div className="flex-1 pb-3">
            <div className="text-xs text-gray-300">{activity.action}</div>
            <div className="text-[10px] text-gray-600">{activity.time}</div>
          </div>
        </div>
      ))}
    </div>
  );
}

// ---- Performance Metrics ----
function PerformanceMetrics({ agent }: { agent: Agent }) {
  const metrics = [
    { label: 'Code Quality', value: 85 + Math.floor(Math.random() * 15), color: '#3b82f6' },
    { label: 'Speed', value: 70 + Math.floor(Math.random() * 30), color: '#10b981' },
    { label: 'Collaboration', value: 75 + Math.floor(Math.random() * 25), color: '#f97316' },
    { label: 'Reliability', value: 80 + Math.floor(Math.random() * 20), color: '#8b5cf6' },
  ];

  return (
    <div className="space-y-3">
      {metrics.map(metric => (
        <div key={metric.label}>
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs text-gray-400">{metric.label}</span>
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

// ---- Communication Graph ----
function CommunicationGraph({ agentId }: { agentId: string }) {
  const { messages } = useIDEStore();

  const communicationStats = useMemo(() => {
    const stats: Record<string, number> = {};
    messages.forEach(msg => {
      if (msg.agentId === agentId) {
        msg.mentions.forEach(mentionId => {
          stats[mentionId] = (stats[mentionId] || 0) + 1;
        });
      }
      if (msg.mentions.includes(agentId)) {
        stats[msg.agentId] = (stats[msg.agentId] || 0) + 1;
      }
    });
    return stats;
  }, [messages, agentId]);

  return (
    <div className="space-y-2">
      {DEFAULT_AGENTS.filter(a => a.id !== agentId).map(agent => {
        const count = communicationStats[agent.id] || 0;
        const maxCount = Math.max(...Object.values(communicationStats), 1);
        return (
          <div key={agent.id} className="flex items-center gap-2">
            <span className="text-sm flex-shrink-0">{agent.avatar}</span>
            <span className="text-xs text-gray-400 w-16 truncate">{agent.name}</span>
            <div className="flex-1 h-2 bg-gray-800 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full"
                style={{
                  width: `${maxCount > 0 ? (count / maxCount) * 100 : 0}%`,
                  backgroundColor: agent.color,
                }}
              />
            </div>
            <span className="text-[10px] text-gray-500 w-6 text-right">{count}</span>
          </div>
        );
      })}
    </div>
  );
}

// ---- Main Agent Detail Panel ----
export function AgentDetailPanel({ agentId, isOpen, onClose }: {
  agentId: string | null;
  isOpen: boolean;
  onClose: () => void;
}) {
  const { agents, contributions, messages } = useIDEStore();
  const [activeTab, setActiveTab] = useState<'overview' | 'skills' | 'activity' | 'communication'>('overview');

  if (!isOpen || !agentId) return null;

  const agent = agents.find(a => a.id === agentId);
  const contribution = contributions.find(c => c.agentId === agentId);
  if (!agent) return null;

  const agentMessages = messages.filter(m => m.agentId === agentId);
  const mentionCount = messages.filter(m => m.mentions.includes(agentId)).length;

  const skills = getAgentSkills(agent.role);

  const recentActivities = [
    { time: '2 min ago', action: 'Modified Header.tsx - Added responsive navigation', type: 'code' },
    { time: '5 min ago', action: 'Reviewed Main.tsx - Found 2 issues', type: 'review' },
    { time: '8 min ago', action: 'Suggested using React.memo for FeatureCard', type: 'suggestion' },
    { time: '12 min ago', action: 'Created new file: queryKeys.ts', type: 'code' },
    { time: '15 min ago', action: 'Mentioned @Ruby for code review', type: 'message' },
    { time: '20 min ago', action: 'Fixed bug in API error handling', type: 'bug' },
    { time: '25 min ago', action: 'Voted for Zustand in state management poll', type: 'message' },
    { time: '30 min ago', action: 'Started working on authentication module', type: 'code' },
  ];

  const tabs = [
    { id: 'overview' as const, label: 'Overview' },
    { id: 'skills' as const, label: 'Skills' },
    { id: 'activity' as const, label: 'Activity' },
    { id: 'communication' as const, label: 'Communication' },
  ];

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50" onClick={onClose}>
      <div
        className="bg-[#161b22] border border-gray-700 rounded-xl shadow-2xl w-[550px] max-h-[80vh] overflow-hidden flex flex-col"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-6 border-b border-gray-800">
          <div className="flex items-center gap-4">
            <div
              className="w-16 h-16 rounded-2xl flex items-center justify-center text-3xl"
              style={{ backgroundColor: `${agent.color}15`, border: `2px solid ${agent.color}30` }}
            >
              {agent.avatar}
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <h2 className="text-xl font-bold" style={{ color: agent.color }}>{agent.name}</h2>
                <span className={`w-2.5 h-2.5 rounded-full ${
                  agent.status === 'online' ? 'bg-green-500' :
                  agent.status === 'busy' ? 'bg-amber-500' : 'bg-gray-500'
                }`} />
              </div>
              <div className="text-sm text-gray-400 capitalize mb-1">{agent.role}</div>
              <div className="text-xs text-gray-500">{agent.personality}</div>
            </div>
            <button onClick={onClose} className="text-gray-500 hover:text-gray-200 self-start">✕</button>
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-4 gap-3 mt-4">
            <div className="bg-gray-800/30 rounded-lg p-2 text-center">
              <div className="text-lg font-bold text-gray-200">{agent.stats.linesWritten}</div>
              <div className="text-[10px] text-gray-500">Lines</div>
            </div>
            <div className="bg-gray-800/30 rounded-lg p-2 text-center">
              <div className="text-lg font-bold text-gray-200">{agent.stats.filesModified}</div>
              <div className="text-[10px] text-gray-500">Files</div>
            </div>
            <div className="bg-gray-800/30 rounded-lg p-2 text-center">
              <div className="text-lg font-bold text-gray-200">{agentMessages.length}</div>
              <div className="text-[10px] text-gray-500">Messages</div>
            </div>
            <div className="bg-gray-800/30 rounded-lg p-2 text-center">
              <div className="text-lg font-bold text-gray-200">{mentionCount}</div>
              <div className="text-[10px] text-gray-500">Mentions</div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-800">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 py-2.5 text-xs font-medium transition-colors relative ${
                activeTab === tab.id ? 'text-blue-400' : 'text-gray-500 hover:text-gray-300'
              }`}
            >
              {tab.label}
              {activeTab === tab.id && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-500" />
              )}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Performance</h3>
                <PerformanceMetrics agent={agent} />
              </div>
              <div>
                <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Expertise</h3>
                <div className="flex flex-wrap gap-2">
                  {agent.expertise.map(skill => (
                    <span
                      key={skill}
                      className="text-xs px-2.5 py-1 rounded-full border"
                      style={{ borderColor: `${agent.color}30`, color: agent.color, backgroundColor: `${agent.color}08` }}
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'skills' && (
            <div>
              <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-4">Skill Radar</h3>
              <SkillRadar skills={skills} />
              <div className="mt-4 grid grid-cols-2 gap-2">
                {skills.map(skill => (
                  <div key={skill.name} className="flex items-center justify-between text-xs">
                    <span className="text-gray-400">{skill.name}</span>
                    <span className="text-gray-300 font-mono">{skill.level}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'activity' && (
            <div>
              <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-4">Recent Activity</h3>
              <ActivityTimeline activities={recentActivities} />
            </div>
          )}

          {activeTab === 'communication' && (
            <div>
              <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-4">Communication with Other Agents</h3>
              <CommunicationGraph agentId={agentId} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ---- Helper: Get Agent Skills ----
function getAgentSkills(role: AgentRole): { name: string; level: number }[] {
  const skillSets: Record<AgentRole, { name: string; level: number }[]> = {
    architect: [
      { name: 'Design', level: 95 },
      { name: 'Planning', level: 90 },
      { name: 'Scalability', level: 88 },
      { name: 'Patterns', level: 92 },
      { name: 'Leadership', level: 85 },
      { name: 'Documentation', level: 80 },
    ],
    frontend: [
      { name: 'React', level: 95 },
      { name: 'CSS', level: 92 },
      { name: 'TypeScript', level: 88 },
      { name: 'Animation', level: 85 },
      { name: 'A11y', level: 78 },
      { name: 'Performance', level: 82 },
    ],
    backend: [
      { name: 'Node.js', level: 95 },
      { name: 'APIs', level: 92 },
      { name: 'Database', level: 88 },
      { name: 'Security', level: 85 },
      { name: 'Caching', level: 80 },
      { name: 'DevOps', level: 75 },
    ],
    reviewer: [
      { name: 'Analysis', level: 95 },
      { name: 'Testing', level: 90 },
      { name: 'Security', level: 92 },
      { name: 'Performance', level: 88 },
      { name: 'Standards', level: 94 },
      { name: 'Debugging', level: 90 },
    ],
    human: [
      { name: 'Creativity', level: 90 },
      { name: 'Direction', level: 95 },
      { name: 'Feedback', level: 88 },
      { name: 'Decision', level: 92 },
      { name: 'Vision', level: 85 },
      { name: 'Communication', level: 80 },
    ],
  };

  return skillSets[role] || [];
}
