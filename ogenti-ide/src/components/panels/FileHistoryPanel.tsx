'use client';
// ============================================================
// OGENTI IDE - File History Panel
// ============================================================

import React, { useState, useMemo } from 'react';
import { useIDEStore } from '@/store/useIDEStore';
import { VirtualFile, FileChange } from '@/types';
import { getAllFiles } from '@/lib/virtualFS';
import { DEFAULT_AGENTS } from '@/lib/agents';

// ---- Diff Viewer ----
function DiffViewer({ oldContent, newContent, fileName }: {
  oldContent: string;
  newContent: string;
  fileName: string;
}) {
  const oldLines = oldContent.split('\n');
  const newLines = newContent.split('\n');
  const maxLines = Math.max(oldLines.length, newLines.length);

  return (
    <div className="border border-gray-700/50 rounded-lg overflow-hidden bg-[#0d1117]">
      <div className="flex items-center justify-between px-3 py-1.5 bg-gray-800/50 border-b border-gray-700/50">
        <span className="text-xs text-gray-400 font-mono">{fileName}</span>
        <div className="flex items-center gap-3 text-[10px]">
          <span className="text-green-400">+{newLines.length - oldLines.length > 0 ? newLines.length - oldLines.length : 0}</span>
          <span className="text-red-400">-{oldLines.length - newLines.length > 0 ? oldLines.length - newLines.length : 0}</span>
        </div>
      </div>
      <div className="overflow-x-auto max-h-[300px] overflow-y-auto">
        <table className="w-full text-[12px] font-mono">
          <tbody>
            {Array.from({ length: maxLines }).map((_, i) => {
              const oldLine = oldLines[i] || '';
              const newLine = newLines[i] || '';
              const isAdded = i >= oldLines.length;
              const isRemoved = i >= newLines.length;
              const isModified = !isAdded && !isRemoved && oldLine !== newLine;

              return (
                <React.Fragment key={i}>
                  {(isRemoved || isModified) && (
                    <tr className="bg-red-500/5">
                      <td className="w-10 text-right pr-2 text-gray-600 select-none border-r border-gray-800/50">{i + 1}</td>
                      <td className="w-4 text-center text-red-400 select-none">-</td>
                      <td className="pl-2 text-red-300/70 whitespace-pre">{oldLine}</td>
                    </tr>
                  )}
                  {(isAdded || isModified) && (
                    <tr className="bg-green-500/5">
                      <td className="w-10 text-right pr-2 text-gray-600 select-none border-r border-gray-800/50">{i + 1}</td>
                      <td className="w-4 text-center text-green-400 select-none">+</td>
                      <td className="pl-2 text-green-300/70 whitespace-pre">{newLine}</td>
                    </tr>
                  )}
                  {!isAdded && !isRemoved && !isModified && (
                    <tr>
                      <td className="w-10 text-right pr-2 text-gray-700 select-none border-r border-gray-800/50">{i + 1}</td>
                      <td className="w-4 text-center text-gray-700 select-none"> </td>
                      <td className="pl-2 text-gray-500 whitespace-pre">{oldLine}</td>
                    </tr>
                  )}
                </React.Fragment>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ---- History Entry ----
function HistoryEntry({ change, isLast }: { change: FileChange; isLast: boolean }) {
  const [expanded, setExpanded] = useState(false);
  const agent = DEFAULT_AGENTS.find(a => a.id === change.agentId);
  const timeStr = new Date(change.timestamp).toLocaleTimeString('ko-KR', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });

  return (
    <div className="flex gap-3">
      {/* Timeline */}
      <div className="flex flex-col items-center">
        <div
          className="w-3 h-3 rounded-full border-2 flex-shrink-0"
          style={{
            borderColor: agent?.color || '#6b7280',
            backgroundColor: expanded ? agent?.color || '#6b7280' : 'transparent',
          }}
        />
        {!isLast && <div className="w-px flex-1 bg-gray-800 mt-1" />}
      </div>

      {/* Content */}
      <div className="flex-1 pb-4">
        <button
          onClick={() => setExpanded(!expanded)}
          className="w-full text-left hover:bg-gray-800/20 rounded-lg p-2 -ml-2 transition-colors"
        >
          <div className="flex items-center gap-2 mb-0.5">
            {agent && <span className="text-sm">{agent.avatar}</span>}
            <span className="text-xs font-medium" style={{ color: agent?.color || '#9ca3af' }}>
              {change.agentName}
            </span>
            <span className="text-[10px] text-gray-600">{timeStr}</span>
          </div>
          <div className="text-xs text-gray-400">{change.description}</div>
          <div className="flex items-center gap-3 mt-1 text-[10px]">
            <span className="text-green-400">+{change.linesAdded} lines</span>
            <span className="text-red-400">-{change.linesRemoved} lines</span>
          </div>
        </button>

        {expanded && (
          <div className="mt-2 ml-0">
            <div className="bg-gray-800/20 rounded-lg p-3 text-xs text-gray-400 font-mono">
              <div className="text-[10px] text-gray-500 mb-2">Change ID: {change.id}</div>
              <div className="text-[10px] text-gray-500">Diff preview not available for this change</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ---- File Stats ----
function FileStats({ file }: { file: VirtualFile }) {
  const lines = file.content.split('\n').length;
  const chars = file.content.length;
  const words = file.content.split(/\s+/).filter(Boolean).length;
  const lastModified = new Date(file.lastModifiedAt).toLocaleString('ko-KR');

  return (
    <div className="grid grid-cols-2 gap-2">
      <div className="bg-gray-800/30 rounded-lg p-2">
        <div className="text-sm font-bold text-gray-200">{lines}</div>
        <div className="text-[10px] text-gray-500">Lines</div>
      </div>
      <div className="bg-gray-800/30 rounded-lg p-2">
        <div className="text-sm font-bold text-gray-200">{words}</div>
        <div className="text-[10px] text-gray-500">Words</div>
      </div>
      <div className="bg-gray-800/30 rounded-lg p-2">
        <div className="text-sm font-bold text-gray-200">{chars}</div>
        <div className="text-[10px] text-gray-500">Characters</div>
      </div>
      <div className="bg-gray-800/30 rounded-lg p-2">
        <div className="text-sm font-bold text-gray-200">{file.history.length}</div>
        <div className="text-[10px] text-gray-500">Changes</div>
      </div>
    </div>
  );
}

// ---- Contributors List ----
function ContributorsList({ file }: { file: VirtualFile }) {
  const contributors = useMemo(() => {
    const map = new Map<string, { agentId: string; agentName: string; changes: number; linesAdded: number }>();

    file.history.forEach(change => {
      const existing = map.get(change.agentId);
      if (existing) {
        existing.changes++;
        existing.linesAdded += change.linesAdded;
      } else {
        map.set(change.agentId, {
          agentId: change.agentId,
          agentName: change.agentName,
          changes: 1,
          linesAdded: change.linesAdded,
        });
      }
    });

    return Array.from(map.values()).sort((a, b) => b.changes - a.changes);
  }, [file.history]);

  if (contributors.length === 0) {
    return (
      <div className="text-xs text-gray-600 text-center py-4">
        No contributors yet
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {contributors.map(contributor => {
        const agent = DEFAULT_AGENTS.find(a => a.id === contributor.agentId);
        return (
          <div key={contributor.agentId} className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-800/20">
            <span className="text-base">{agent?.avatar || '👤'}</span>
            <div className="flex-1">
              <div className="text-xs font-medium" style={{ color: agent?.color || '#9ca3af' }}>
                {contributor.agentName}
              </div>
              <div className="text-[10px] text-gray-500">
                {contributor.changes} changes, +{contributor.linesAdded} lines
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ---- Main File History Panel ----
export function FileHistoryPanel({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const { files, activeFileId } = useIDEStore();
  const [activeTab, setActiveTab] = useState<'history' | 'stats' | 'contributors'>('history');

  const allFiles = useMemo(() => getAllFiles(files), [files]);
  const activeFile = useMemo(
    () => allFiles.find(f => f.id === activeFileId) || null,
    [allFiles, activeFileId]
  );

  if (!isOpen) return null;

  const tabs = [
    { id: 'history' as const, label: 'History' },
    { id: 'stats' as const, label: 'Stats' },
    { id: 'contributors' as const, label: 'Contributors' },
  ];

  return (
    <div className="fixed right-0 top-11 bottom-6 w-80 bg-[#161b22] border-l border-gray-700 shadow-2xl z-40 flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-800">
        <div>
          <div className="text-sm font-semibold text-gray-200">File History</div>
          {activeFile && (
            <div className="text-[10px] text-gray-500 font-mono mt-0.5">{activeFile.path}</div>
          )}
        </div>
        <button onClick={onClose} className="text-gray-500 hover:text-gray-200 text-xs">✕</button>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-800">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex-1 py-2 text-[11px] font-medium transition-colors relative ${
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
      <div className="flex-1 overflow-y-auto p-4">
        {!activeFile ? (
          <div className="text-center py-8 text-gray-600 text-xs">
            Select a file to view its history
          </div>
        ) : (
          <>
            {activeTab === 'history' && (
              <div>
                {activeFile.history.length === 0 ? (
                  <div className="text-center py-8 text-gray-600 text-xs">
                    No changes recorded yet
                  </div>
                ) : (
                  activeFile.history
                    .sort((a, b) => b.timestamp - a.timestamp)
                    .map((change, i) => (
                      <HistoryEntry
                        key={change.id}
                        change={change}
                        isLast={i === activeFile.history.length - 1}
                      />
                    ))
                )}
              </div>
            )}

            {activeTab === 'stats' && <FileStats file={activeFile} />}

            {activeTab === 'contributors' && <ContributorsList file={activeFile} />}
          </>
        )}
      </div>
    </div>
  );
}
