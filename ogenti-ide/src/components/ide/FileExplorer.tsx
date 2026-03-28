'use client';
// ============================================================
// OGENTI IDE - File Explorer Component
// ============================================================

import React, { useState, useCallback } from 'react';
import { useIDEStore } from '@/store/useIDEStore';
import { VirtualFile } from '@/types';
import { getFileIcon } from '@/lib/virtualFS';

// ---- File Tree Item ----
function FileTreeItem({ file, depth = 0 }: { file: VirtualFile; depth?: number }) {
  const { openFile, toggleDirectory, activeFileId, deleteFileById } = useIDEStore();
  const [showActions, setShowActions] = useState(false);
  const isActive = file.id === activeFileId;

  const handleClick = useCallback(() => {
    if (file.type === 'directory') {
      toggleDirectory(file.id);
    } else {
      openFile(file.id);
    }
  }, [file.id, file.type, openFile, toggleDirectory]);

  const handleDelete = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    deleteFileById(file.id);
  }, [file.id, deleteFileById]);

  return (
    <div>
      <div
        className={`flex items-center gap-1.5 px-2 py-1 cursor-pointer text-sm transition-colors duration-100 group
          ${isActive ? 'bg-blue-600/20 text-blue-300' : 'text-gray-400 hover:bg-gray-800/60 hover:text-gray-200'}`}
        style={{ paddingLeft: `${depth * 16 + 8}px` }}
        onClick={handleClick}
        onMouseEnter={() => setShowActions(true)}
        onMouseLeave={() => setShowActions(false)}
      >
        {file.type === 'directory' && (
          <span className={`text-[10px] transition-transform duration-150 ${file.isOpen ? 'rotate-90' : ''}`}>
            ▶
          </span>
        )}
        <span className="text-xs flex-shrink-0">{getFileIcon(file)}</span>
        <span className="truncate flex-1 font-mono text-[13px]">{file.name}</span>
        {showActions && file.type === 'file' && (
          <button
            onClick={handleDelete}
            className="text-gray-600 hover:text-red-400 text-xs opacity-0 group-hover:opacity-100 transition-opacity"
            title="Delete file"
          >
            ✕
          </button>
        )}
      </div>
      {file.type === 'directory' && file.isOpen && file.children && (
        <div>
          {file.children
            .sort((a, b) => {
              if (a.type === 'directory' && b.type !== 'directory') return -1;
              if (a.type !== 'directory' && b.type === 'directory') return 1;
              return a.name.localeCompare(b.name);
            })
            .map(child => (
              <FileTreeItem key={child.id} file={child} depth={depth + 1} />
            ))}
        </div>
      )}
    </div>
  );
}

// ---- New File Dialog ----
function NewFileDialog({ onClose, onSubmit }: { onClose: () => void; onSubmit: (name: string) => void }) {
  const [name, setName] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim()) {
      onSubmit(name.trim());
      onClose();
    }
  };

  return (
    <div className="px-3 py-2 border-b border-gray-800">
      <form onSubmit={handleSubmit} className="flex gap-2">
        <input
          type="text"
          value={name}
          onChange={e => setName(e.target.value)}
          placeholder="filename.ts"
          className="flex-1 bg-gray-800 border border-gray-700 rounded px-2 py-1 text-sm text-gray-200 focus:outline-none focus:border-blue-500"
          autoFocus
        />
        <button type="submit" className="text-xs text-blue-400 hover:text-blue-300">
          Add
        </button>
        <button type="button" onClick={onClose} className="text-xs text-gray-500 hover:text-gray-300">
          Cancel
        </button>
      </form>
    </div>
  );
}

// ---- Main File Explorer ----
export function FileExplorer() {
  const { files, createNewFile } = useIDEStore();
  const [showNewFile, setShowNewFile] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const handleNewFile = useCallback((name: string) => {
    createNewFile('/src', name, `// ${name}\n// Created by OGENTI IDE\n\n`, 'human');
  }, [createNewFile]);

  return (
    <div className="h-full flex flex-col bg-[#0d1117] border-r border-gray-800/80">
      {/* Header */}
      <div className="flex items-center justify-between px-3 py-2.5 border-b border-gray-800/80">
        <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Explorer</span>
        <div className="flex gap-1">
          <button
            onClick={() => setShowNewFile(!showNewFile)}
            className="w-6 h-6 flex items-center justify-center text-gray-500 hover:text-gray-200 hover:bg-gray-800 rounded transition-colors text-sm"
            title="New File"
          >
            +
          </button>
        </div>
      </div>

      {/* Search */}
      <div className="px-3 py-2 border-b border-gray-800/50">
        <input
          type="text"
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
          placeholder="Search files..."
          className="w-full bg-gray-800/50 border border-gray-700/50 rounded px-2.5 py-1.5 text-xs text-gray-300 placeholder-gray-600 focus:outline-none focus:border-blue-500/50"
        />
      </div>

      {/* New File Dialog */}
      {showNewFile && (
        <NewFileDialog onClose={() => setShowNewFile(false)} onSubmit={handleNewFile} />
      )}

      {/* File Tree */}
      <div className="flex-1 overflow-y-auto py-1">
        <div className="px-3 py-1.5">
          <span className="text-[11px] font-semibold text-gray-500 uppercase tracking-wider">
            OGENTI-PROJECT
          </span>
        </div>
        {files
          .sort((a, b) => {
            if (a.type === 'directory' && b.type !== 'directory') return -1;
            if (a.type !== 'directory' && b.type === 'directory') return 1;
            return a.name.localeCompare(b.name);
          })
          .map(file => (
            <FileTreeItem key={file.id} file={file} depth={0} />
          ))}
      </div>

      {/* Footer Stats */}
      <div className="px-3 py-2 border-t border-gray-800/80 text-[11px] text-gray-600">
        <div className="flex justify-between">
          <span>Files: {countFiles(files)}</span>
          <span>Dirs: {countDirs(files)}</span>
        </div>
      </div>
    </div>
  );
}

function countFiles(files: VirtualFile[]): number {
  let count = 0;
  for (const f of files) {
    if (f.type === 'file') count++;
    if (f.children) count += countFiles(f.children);
  }
  return count;
}

function countDirs(files: VirtualFile[]): number {
  let count = 0;
  for (const f of files) {
    if (f.type === 'directory') count++;
    if (f.children) count += countDirs(f.children);
  }
  return count;
}
