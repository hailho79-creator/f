'use client';
// ============================================================
// OGENTI IDE - Git Integration Panel
// ============================================================

import React, { useState, useMemo } from 'react';
import { useIDEStore } from '@/store/useIDEStore';
import { getAllFiles } from '@/lib/virtualFS';
import { DEFAULT_AGENTS } from '@/lib/agents';

// ---- Git Types ----
interface GitCommit {
  id: string;
  hash: string;
  message: string;
  author: string;
  authorAvatar: string;
  authorColor: string;
  timestamp: number;
  filesChanged: number;
  additions: number;
  deletions: number;
  branch: string;
}

interface GitBranch {
  name: string;
  isActive: boolean;
  lastCommit: string;
  ahead: number;
  behind: number;
}

// ---- Simulated Git Data ----
function generateCommits(): GitCommit[] {
  const commits: GitCommit[] = [];
  const messages = [
    { msg: 'feat: initial project structure', agent: DEFAULT_AGENTS[0] },
    { msg: 'feat: add Header and Navigation components', agent: DEFAULT_AGENTS[1] },
    { msg: 'feat: implement REST API endpoints', agent: DEFAULT_AGENTS[2] },
    { msg: 'fix: resolve responsive layout issues', agent: DEFAULT_AGENTS[1] },
    { msg: 'refactor: extract utility functions', agent: DEFAULT_AGENTS[0] },
    { msg: 'feat: add authentication middleware', agent: DEFAULT_AGENTS[2] },
    { msg: 'review: code quality improvements', agent: DEFAULT_AGENTS[3] },
    { msg: 'fix: handle edge cases in API validation', agent: DEFAULT_AGENTS[2] },
    { msg: 'feat: implement FeatureCard component', agent: DEFAULT_AGENTS[1] },
    { msg: 'docs: update README with setup instructions', agent: DEFAULT_AGENTS[0] },
    { msg: 'fix: memory leak in event listeners', agent: DEFAULT_AGENTS[3] },
    { msg: 'feat: add error boundary component', agent: DEFAULT_AGENTS[1] },
    { msg: 'perf: optimize database queries', agent: DEFAULT_AGENTS[2] },
    { msg: 'style: improve dark theme consistency', agent: DEFAULT_AGENTS[1] },
    { msg: 'test: add unit tests for utils', agent: DEFAULT_AGENTS[3] },
  ];

  const now = Date.now();
  messages.forEach((item, i) => {
    const hash = Math.random().toString(16).substring(2, 9);
    commits.push({
      id: `commit-${i}`,
      hash,
      message: item.msg,
      author: item.agent.name,
      authorAvatar: item.agent.avatar,
      authorColor: item.agent.color,
      timestamp: now - (i * 1800000) - Math.random() * 600000,
      filesChanged: Math.floor(Math.random() * 5) + 1,
      additions: Math.floor(Math.random() * 100) + 5,
      deletions: Math.floor(Math.random() * 30),
      branch: 'main',
    });
  });

  return commits;
}

const BRANCHES: GitBranch[] = [
  { name: 'main', isActive: true, lastCommit: 'feat: initial project structure', ahead: 0, behind: 0 },
  { name: 'feature/auth', isActive: false, lastCommit: 'feat: add authentication middleware', ahead: 3, behind: 1 },
  { name: 'feature/api', isActive: false, lastCommit: 'feat: implement REST API endpoints', ahead: 5, behind: 2 },
  { name: 'fix/header-responsive', isActive: false, lastCommit: 'fix: resolve responsive layout issues', ahead: 1, behind: 4 },
  { name: 'feature/dashboard', isActive: false, lastCommit: 'feat: add contribution dashboard', ahead: 7, behind: 0 },
];

// ---- Commit Item ----
function CommitItem({ commit }: { commit: GitCommit }) {
  const [expanded, setExpanded] = useState(false);
  const timeStr = getTimeAgo(commit.timestamp);

  const typeColor = commit.message.startsWith('feat:') ? 'text-green-400' :
    commit.message.startsWith('fix:') ? 'text-red-400' :
    commit.message.startsWith('refactor:') ? 'text-blue-400' :
    commit.message.startsWith('perf:') ? 'text-amber-400' :
    commit.message.startsWith('test:') ? 'text-purple-400' :
    commit.message.startsWith('docs:') ? 'text-cyan-400' :
    commit.message.startsWith('style:') ? 'text-pink-400' :
    commit.message.startsWith('review:') ? 'text-orange-400' : 'text-gray-400';

  return (
    <div className="border-b border-gray-800/30 last:border-0">
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full text-left px-4 py-2.5 hover:bg-gray-800/20 transition-colors"
      >
        <div className="flex items-start gap-3">
          {/* Commit Graph */}
          <div className="flex flex-col items-center mt-1">
            <div className="w-2.5 h-2.5 rounded-full border-2" style={{ borderColor: commit.authorColor }} />
            <div className="w-px h-full bg-gray-800 mt-1" />
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-0.5">
              <span className={`text-xs font-medium ${typeColor}`}>
                {commit.message.split(':')[0]}:
              </span>
              <span className="text-xs text-gray-300 truncate">
                {commit.message.split(':').slice(1).join(':').trim()}
              </span>
            </div>
            <div className="flex items-center gap-3 text-[10px] text-gray-500">
              <span className="flex items-center gap-1">
                <span>{commit.authorAvatar}</span>
                <span style={{ color: commit.authorColor }}>{commit.author}</span>
              </span>
              <span className="font-mono text-gray-600">{commit.hash}</span>
              <span>{timeStr}</span>
            </div>
          </div>

          <div className="flex items-center gap-2 text-[10px] flex-shrink-0">
            <span className="text-green-400">+{commit.additions}</span>
            <span className="text-red-400">-{commit.deletions}</span>
          </div>
        </div>
      </button>

      {expanded && (
        <div className="px-4 pb-3 ml-8">
          <div className="bg-gray-800/20 rounded-lg p-3 text-xs space-y-2">
            <div className="flex items-center gap-2">
              <span className="text-gray-500">Hash:</span>
              <span className="text-gray-300 font-mono">{commit.hash}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-gray-500">Author:</span>
              <span style={{ color: commit.authorColor }}>{commit.author}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-gray-500">Date:</span>
              <span className="text-gray-300">{new Date(commit.timestamp).toLocaleString('ko-KR')}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-gray-500">Files:</span>
              <span className="text-gray-300">{commit.filesChanged} changed</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-gray-500">Branch:</span>
              <span className="text-gray-300">{commit.branch}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ---- Branch Item ----
function BranchItem({ branch }: { branch: GitBranch }) {
  return (
    <div className={`flex items-center gap-3 px-4 py-2 hover:bg-gray-800/20 transition-colors cursor-pointer ${
      branch.isActive ? 'bg-blue-500/5' : ''
    }`}>
      <div className={`w-2 h-2 rounded-full ${branch.isActive ? 'bg-green-500' : 'bg-gray-600'}`} />
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className={`text-xs font-mono ${branch.isActive ? 'text-green-400 font-medium' : 'text-gray-300'}`}>
            {branch.name}
          </span>
          {branch.isActive && (
            <span className="text-[9px] bg-green-500/20 text-green-400 px-1.5 py-0.5 rounded-full">current</span>
          )}
        </div>
        <div className="text-[10px] text-gray-500 truncate">{branch.lastCommit}</div>
      </div>
      <div className="flex items-center gap-2 text-[10px]">
        {branch.ahead > 0 && <span className="text-green-400">↑{branch.ahead}</span>}
        {branch.behind > 0 && <span className="text-red-400">↓{branch.behind}</span>}
      </div>
    </div>
  );
}

// ---- Changed Files ----
function ChangedFiles() {
  const { files } = useIDEStore();
  const allFiles = useMemo(() => getAllFiles(files).filter(f => f.type === 'file'), [files]);

  const changedFiles = allFiles
    .filter(f => f.history.length > 0)
    .slice(0, 8);

  const stagedFiles = changedFiles.slice(0, 3);
  const unstagedFiles = changedFiles.slice(3);

  return (
    <div className="space-y-3">
      {/* Staged */}
      <div>
        <div className="text-[10px] font-semibold text-gray-500 uppercase tracking-wider px-4 mb-1">
          Staged Changes ({stagedFiles.length})
        </div>
        {stagedFiles.map(file => (
          <div key={file.id} className="flex items-center gap-2 px-4 py-1 hover:bg-gray-800/20 text-xs">
            <span className="text-green-400 w-3">M</span>
            <span className="text-gray-300 font-mono truncate">{file.path}</span>
          </div>
        ))}
      </div>

      {/* Unstaged */}
      <div>
        <div className="text-[10px] font-semibold text-gray-500 uppercase tracking-wider px-4 mb-1">
          Changes ({unstagedFiles.length})
        </div>
        {unstagedFiles.map(file => (
          <div key={file.id} className="flex items-center gap-2 px-4 py-1 hover:bg-gray-800/20 text-xs">
            <span className="text-amber-400 w-3">M</span>
            <span className="text-gray-400 font-mono truncate">{file.path}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ---- Main Git Panel ----
export function GitPanel({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const [activeTab, setActiveTab] = useState<'commits' | 'branches' | 'changes'>('commits');
  const [commitMessage, setCommitMessage] = useState('');

  const commits = useMemo(() => generateCommits(), []);

  if (!isOpen) return null;

  const tabs = [
    { id: 'commits' as const, label: 'Commits', count: commits.length },
    { id: 'branches' as const, label: 'Branches', count: BRANCHES.length },
    { id: 'changes' as const, label: 'Changes', count: 5 },
  ];

  return (
    <div className="h-full flex flex-col bg-[#0d1117] border-r border-gray-800/80">
      {/* Header */}
      <div className="flex items-center justify-between px-3 py-2.5 border-b border-gray-800/80">
        <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Source Control</span>
        <button onClick={onClose} className="text-gray-600 hover:text-gray-300 text-xs">✕</button>
      </div>

      {/* Commit Input */}
      <div className="px-3 py-2 border-b border-gray-800/50">
        <textarea
          value={commitMessage}
          onChange={e => setCommitMessage(e.target.value)}
          placeholder="Commit message..."
          className="w-full bg-gray-800/50 border border-gray-700/50 rounded px-2.5 py-1.5 text-xs text-gray-300 placeholder-gray-600 focus:outline-none focus:border-blue-500/50 resize-none"
          rows={2}
        />
        <button
          className="w-full mt-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded text-xs font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          disabled={!commitMessage.trim()}
        >
          Commit
        </button>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-800/80">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex-1 flex items-center justify-center gap-1 py-2 text-[11px] font-medium transition-colors relative ${
              activeTab === tab.id ? 'text-blue-400' : 'text-gray-500 hover:text-gray-300'
            }`}
          >
            {tab.label}
            <span className={`text-[9px] px-1 py-0.5 rounded-full ${
              activeTab === tab.id ? 'bg-blue-500/20 text-blue-400' : 'bg-gray-800 text-gray-600'
            }`}>
              {tab.count}
            </span>
            {activeTab === tab.id && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-500" />
            )}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto">
        {activeTab === 'commits' && (
          <div>
            {commits.map(commit => (
              <CommitItem key={commit.id} commit={commit} />
            ))}
          </div>
        )}

        {activeTab === 'branches' && (
          <div className="py-1">
            {BRANCHES.map(branch => (
              <BranchItem key={branch.name} branch={branch} />
            ))}
          </div>
        )}

        {activeTab === 'changes' && <ChangedFiles />}
      </div>

      {/* Footer */}
      <div className="px-3 py-2 border-t border-gray-800/80 text-[10px] text-gray-600 flex items-center gap-2">
        <span className="w-2 h-2 rounded-full bg-green-500" />
        <span>main</span>
        <span className="text-gray-700">|</span>
        <span>{commits.length} commits</span>
      </div>
    </div>
  );
}

// ---- Utility ----
function getTimeAgo(timestamp: number): string {
  const diff = Date.now() - timestamp;
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}
