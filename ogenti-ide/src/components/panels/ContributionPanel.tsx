'use client';
// ============================================================
// OGENTI IDE - Contribution Dashboard Panel
// ============================================================

import React, { useState, useMemo } from 'react';
import { useIDEStore } from '@/store/useIDEStore';
import { Agent, ContributionData } from '@/types';

// ---- Stat Card ----
function StatCard({ label, value, color, icon }: { label: string; value: number | string; color: string; icon: string }) {
  return (
    <div className="bg-gray-800/30 border border-gray-700/30 rounded-lg p-3">
      <div className="flex items-center gap-2 mb-1">
        <span className="text-sm">{icon}</span>
        <span className="text-[10px] text-gray-500 uppercase tracking-wider">{label}</span>
      </div>
      <div className="text-xl font-bold" style={{ color }}>{value}</div>
    </div>
  );
}

// ---- Bar Chart (Simple CSS) ----
function BarChart({ data, maxValue }: { data: { label: string; value: number; color: string }[]; maxValue: number }) {
  return (
    <div className="space-y-2">
      {data.map((item, i) => (
        <div key={i} className="flex items-center gap-3">
          <span className="text-xs text-gray-400 w-20 truncate">{item.label}</span>
          <div className="flex-1 h-5 bg-gray-800/50 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-700 ease-out"
              style={{
                width: `${maxValue > 0 ? (item.value / maxValue) * 100 : 0}%`,
                backgroundColor: item.color,
                opacity: 0.8,
              }}
            />
          </div>
          <span className="text-xs text-gray-400 w-10 text-right font-mono">{item.value}</span>
        </div>
      ))}
    </div>
  );
}

// ---- Activity Heatmap ----
function ActivityHeatmap({ hourlyData, color }: { hourlyData: number[]; color: string }) {
  const maxActivity = Math.max(...hourlyData, 1);

  return (
    <div className="flex gap-0.5">
      {hourlyData.map((value, hour) => {
        const intensity = value / maxActivity;
        return (
          <div
            key={hour}
            className="w-3 h-8 rounded-sm transition-colors"
            style={{
              backgroundColor: intensity > 0 ? color : '#1f2937',
              opacity: intensity > 0 ? 0.3 + intensity * 0.7 : 0.2,
            }}
            title={`${hour}:00 - ${value} activities`}
          />
        );
      })}
    </div>
  );
}

// ---- Agent Contribution Card ----
function AgentContributionCard({ agent, contribution, rank }: {
  agent: Agent;
  contribution: ContributionData;
  rank: number;
}) {
  const [expanded, setExpanded] = useState(false);
  const stats = agent.stats;

  const productivityScore = useMemo(() => {
    return Math.min(100, Math.round(
      (stats.linesWritten * 0.3 +
       stats.filesModified * 5 +
       stats.reviewsDone * 10 +
       stats.bugsFound * 15 +
       stats.suggestionsAccepted * 8 +
       stats.messagesCount * 0.5) / 10
    ));
  }, [stats]);

  const rankColors = ['text-amber-400', 'text-gray-300', 'text-amber-600'];
  const rankEmojis = ['🥇', '🥈', '🥉'];

  return (
    <div className="border border-gray-700/30 rounded-lg overflow-hidden bg-gray-800/10 hover:bg-gray-800/20 transition-colors">
      <div
        className="p-3 cursor-pointer"
        onClick={() => setExpanded(!expanded)}
      >
        <div className="flex items-center gap-3">
          {/* Rank */}
          <div className={`text-lg ${rank < 3 ? rankColors[rank] : 'text-gray-600'}`}>
            {rank < 3 ? rankEmojis[rank] : `#${rank + 1}`}
          </div>

          {/* Agent Info */}
          <div
            className="w-9 h-9 rounded-lg flex items-center justify-center text-lg"
            style={{ backgroundColor: `${agent.color}20`, border: `1px solid ${agent.color}40` }}
          >
            {agent.avatar}
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold" style={{ color: agent.color }}>{agent.name}</span>
              <span className="text-[10px] text-gray-500 capitalize">{agent.role}</span>
            </div>
            <div className="flex items-center gap-3 text-[10px] text-gray-500 mt-0.5">
              <span>{stats.linesWritten} lines</span>
              <span>{stats.filesModified} files</span>
              <span>{stats.reviewsDone} reviews</span>
              <span>{stats.bugsFound} bugs</span>
            </div>
          </div>

          {/* Score */}
          <div className="text-right">
            <div className="text-lg font-bold" style={{ color: agent.color }}>{productivityScore}</div>
            <div className="text-[10px] text-gray-500">score</div>
          </div>

          <span className={`text-gray-600 text-xs transition-transform ${expanded ? 'rotate-90' : ''}`}>▶</span>
        </div>

        {/* Mini Progress Bar */}
        <div className="mt-2 h-1 bg-gray-800 rounded-full overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{ width: `${productivityScore}%`, backgroundColor: agent.color }}
          />
        </div>
      </div>

      {/* Expanded Details */}
      {expanded && (
        <div className="px-3 pb-3 border-t border-gray-800/50 pt-3 space-y-3">
          {/* Detailed Stats */}
          <div className="grid grid-cols-3 gap-2">
            <div className="bg-gray-800/30 rounded p-2 text-center">
              <div className="text-sm font-bold text-gray-200">{stats.linesWritten}</div>
              <div className="text-[10px] text-gray-500">Lines Written</div>
            </div>
            <div className="bg-gray-800/30 rounded p-2 text-center">
              <div className="text-sm font-bold text-gray-200">{stats.filesModified}</div>
              <div className="text-[10px] text-gray-500">Files Modified</div>
            </div>
            <div className="bg-gray-800/30 rounded p-2 text-center">
              <div className="text-sm font-bold text-gray-200">{stats.reviewsDone}</div>
              <div className="text-[10px] text-gray-500">Reviews</div>
            </div>
            <div className="bg-gray-800/30 rounded p-2 text-center">
              <div className="text-sm font-bold text-gray-200">{stats.bugsFound}</div>
              <div className="text-[10px] text-gray-500">Bugs Found</div>
            </div>
            <div className="bg-gray-800/30 rounded p-2 text-center">
              <div className="text-sm font-bold text-gray-200">{stats.suggestionsAccepted}</div>
              <div className="text-[10px] text-gray-500">Suggestions</div>
            </div>
            <div className="bg-gray-800/30 rounded p-2 text-center">
              <div className="text-sm font-bold text-gray-200">{stats.messagesCount}</div>
              <div className="text-[10px] text-gray-500">Messages</div>
            </div>
          </div>

          {/* Activity Heatmap */}
          <div>
            <div className="text-[10px] text-gray-500 mb-1">24h Activity</div>
            <ActivityHeatmap hourlyData={contribution.hourlyActivity} color={agent.color} />
            <div className="flex justify-between text-[9px] text-gray-600 mt-0.5">
              <span>0:00</span>
              <span>6:00</span>
              <span>12:00</span>
              <span>18:00</span>
              <span>23:00</span>
            </div>
          </div>

          {/* Recent Activity */}
          {contribution.recentActivity.length > 0 && (
            <div>
              <div className="text-[10px] text-gray-500 mb-1">Recent Activity</div>
              <div className="space-y-1 max-h-32 overflow-y-auto">
                {contribution.recentActivity.slice(0, 5).map(activity => (
                  <div key={activity.id} className="flex items-center gap-2 text-[11px]">
                    <span className="text-gray-600">{new Date(activity.timestamp).toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' })}</span>
                    <span className="text-gray-400">{activity.description}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ---- Main Contribution Panel ----
export function ContributionPanel() {
  const { agents, contributions } = useIDEStore();

  const sortedAgents = useMemo(() => {
    return [...agents].sort((a, b) => {
      const scoreA = a.stats.linesWritten + a.stats.filesModified * 5 + a.stats.reviewsDone * 10 + a.stats.bugsFound * 15;
      const scoreB = b.stats.linesWritten + b.stats.filesModified * 5 + b.stats.reviewsDone * 10 + b.stats.bugsFound * 15;
      return scoreB - scoreA;
    });
  }, [agents]);

  const totalStats = useMemo(() => ({
    totalLines: agents.reduce((sum, a) => sum + a.stats.linesWritten, 0),
    totalFiles: agents.reduce((sum, a) => sum + a.stats.filesModified, 0),
    totalReviews: agents.reduce((sum, a) => sum + a.stats.reviewsDone, 0),
    totalBugs: agents.reduce((sum, a) => sum + a.stats.bugsFound, 0),
    totalMessages: agents.reduce((sum, a) => sum + a.stats.messagesCount, 0),
  }), [agents]);

  const linesData = sortedAgents.map(a => ({
    label: a.name,
    value: a.stats.linesWritten,
    color: a.color,
  }));

  const maxLines = Math.max(...linesData.map(d => d.value), 1);

  return (
    <div className="h-full flex flex-col bg-[#0d1117]">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-2 border-b border-gray-800/80">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-gray-300">Contribution Dashboard</span>
        </div>
        <div className="flex items-center gap-3 text-[10px] text-gray-500">
          <span>Lines: {totalStats.totalLines}</span>
          <span>Files: {totalStats.totalFiles}</span>
          <span>Reviews: {totalStats.totalReviews}</span>
          <span>Bugs: {totalStats.totalBugs}</span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        <div className="flex gap-4 p-4">
          {/* Left: Rankings */}
          <div className="flex-1 space-y-2">
            <div className="text-[10px] font-semibold text-gray-500 uppercase tracking-wider mb-2">Agent Rankings</div>
            {sortedAgents.map((agent, i) => {
              const contribution = contributions.find(c => c.agentId === agent.id);
              if (!contribution) return null;
              return (
                <AgentContributionCard
                  key={agent.id}
                  agent={agent}
                  contribution={contribution}
                  rank={i}
                />
              );
            })}
          </div>

          {/* Right: Charts */}
          <div className="w-72 space-y-4 flex-shrink-0">
            <div>
              <div className="text-[10px] font-semibold text-gray-500 uppercase tracking-wider mb-2">Lines Written</div>
              <BarChart data={linesData} maxValue={maxLines} />
            </div>

            {/* Team Overview */}
            <div className="grid grid-cols-2 gap-2">
              <StatCard label="Total Lines" value={totalStats.totalLines} color="#3b82f6" icon="📝" />
              <StatCard label="Files" value={totalStats.totalFiles} color="#10b981" icon="📁" />
              <StatCard label="Reviews" value={totalStats.totalReviews} color="#ef4444" icon="🔍" />
              <StatCard label="Bugs Found" value={totalStats.totalBugs} color="#f97316" icon="🐛" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
