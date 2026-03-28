'use client';
// ============================================================
// OGENTI IDE - Global Search Panel
// ============================================================

import React, { useState, useMemo, useCallback, useRef, useEffect } from 'react';
import { useIDEStore } from '@/store/useIDEStore';
import { getAllFiles } from '@/lib/virtualFS';
import { VirtualFile } from '@/types';

interface SearchResult {
  file: VirtualFile;
  matches: {
    lineNumber: number;
    lineContent: string;
    matchStart: number;
    matchEnd: number;
  }[];
}

export function SearchPanel({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const [query, setQuery] = useState('');
  const [caseSensitive, setCaseSensitive] = useState(false);
  const [wholeWord, setWholeWord] = useState(false);
  const [useRegex, setUseRegex] = useState(false);
  const [replaceMode, setReplaceMode] = useState(false);
  const [replaceText, setReplaceText] = useState('');
  const [fileFilter, setFileFilter] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const { files, openFile } = useIDEStore();
  const allFiles = useMemo(() => getAllFiles(files).filter(f => f.type === 'file'), [files]);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen]);

  const results = useMemo((): SearchResult[] => {
    if (!query.trim()) return [];

    const filteredFiles = fileFilter
      ? allFiles.filter(f => f.name.includes(fileFilter) || f.path.includes(fileFilter))
      : allFiles;

    return filteredFiles
      .map(file => {
        const lines = file.content.split('\n');
        const matches: SearchResult['matches'] = [];

        lines.forEach((line, lineIndex) => {
          let searchLine = caseSensitive ? line : line.toLowerCase();
          let searchQuery = caseSensitive ? query : query.toLowerCase();

          if (useRegex) {
            try {
              const regex = new RegExp(query, caseSensitive ? 'g' : 'gi');
              let match;
              while ((match = regex.exec(line)) !== null) {
                matches.push({
                  lineNumber: lineIndex + 1,
                  lineContent: line,
                  matchStart: match.index,
                  matchEnd: match.index + match[0].length,
                });
              }
            } catch {
              // Invalid regex, skip
            }
          } else {
            let startIndex = 0;
            while (true) {
              const index = searchLine.indexOf(searchQuery, startIndex);
              if (index === -1) break;

              if (wholeWord) {
                const before = index > 0 ? searchLine[index - 1] : ' ';
                const after = index + searchQuery.length < searchLine.length
                  ? searchLine[index + searchQuery.length] : ' ';
                if (/\w/.test(before) || /\w/.test(after)) {
                  startIndex = index + 1;
                  continue;
                }
              }

              matches.push({
                lineNumber: lineIndex + 1,
                lineContent: line,
                matchStart: index,
                matchEnd: index + searchQuery.length,
              });
              startIndex = index + 1;
            }
          }
        });

        return { file, matches };
      })
      .filter(result => result.matches.length > 0);
  }, [query, allFiles, caseSensitive, wholeWord, useRegex, fileFilter]);

  const totalMatches = useMemo(
    () => results.reduce((sum, r) => sum + r.matches.length, 0),
    [results]
  );

  const handleResultClick = useCallback((fileId: string) => {
    openFile(fileId);
    onClose();
  }, [openFile, onClose]);

  if (!isOpen) return null;

  return (
    <div className="h-full flex flex-col bg-[#0d1117] border-r border-gray-800/80">
      {/* Header */}
      <div className="flex items-center justify-between px-3 py-2.5 border-b border-gray-800/80">
        <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Search</span>
        <button onClick={onClose} className="text-gray-600 hover:text-gray-300 text-xs">✕</button>
      </div>

      {/* Search Input */}
      <div className="px-3 py-2 border-b border-gray-800/50 space-y-2">
        <div className="flex gap-1">
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Search..."
            className="flex-1 bg-gray-800/50 border border-gray-700/50 rounded px-2.5 py-1.5 text-xs text-gray-300 placeholder-gray-600 focus:outline-none focus:border-blue-500/50"
          />
        </div>

        {/* Search Options */}
        <div className="flex gap-1">
          <button
            onClick={() => setCaseSensitive(!caseSensitive)}
            className={`px-1.5 py-0.5 text-[10px] rounded border transition-colors ${
              caseSensitive
                ? 'bg-blue-600/20 border-blue-500/30 text-blue-400'
                : 'border-gray-700/50 text-gray-500 hover:text-gray-300'
            }`}
            title="Case Sensitive"
          >
            Aa
          </button>
          <button
            onClick={() => setWholeWord(!wholeWord)}
            className={`px-1.5 py-0.5 text-[10px] rounded border transition-colors ${
              wholeWord
                ? 'bg-blue-600/20 border-blue-500/30 text-blue-400'
                : 'border-gray-700/50 text-gray-500 hover:text-gray-300'
            }`}
            title="Whole Word"
          >
            W
          </button>
          <button
            onClick={() => setUseRegex(!useRegex)}
            className={`px-1.5 py-0.5 text-[10px] rounded border transition-colors ${
              useRegex
                ? 'bg-blue-600/20 border-blue-500/30 text-blue-400'
                : 'border-gray-700/50 text-gray-500 hover:text-gray-300'
            }`}
            title="Use Regex"
          >
            .*
          </button>
          <button
            onClick={() => setReplaceMode(!replaceMode)}
            className={`px-1.5 py-0.5 text-[10px] rounded border transition-colors ${
              replaceMode
                ? 'bg-blue-600/20 border-blue-500/30 text-blue-400'
                : 'border-gray-700/50 text-gray-500 hover:text-gray-300'
            }`}
            title="Replace Mode"
          >
            Replace
          </button>
        </div>

        {/* Replace Input */}
        {replaceMode && (
          <input
            type="text"
            value={replaceText}
            onChange={e => setReplaceText(e.target.value)}
            placeholder="Replace with..."
            className="w-full bg-gray-800/50 border border-gray-700/50 rounded px-2.5 py-1.5 text-xs text-gray-300 placeholder-gray-600 focus:outline-none focus:border-blue-500/50"
          />
        )}

        {/* File Filter */}
        <input
          type="text"
          value={fileFilter}
          onChange={e => setFileFilter(e.target.value)}
          placeholder="Filter by file name..."
          className="w-full bg-gray-800/30 border border-gray-700/30 rounded px-2.5 py-1 text-[11px] text-gray-400 placeholder-gray-600 focus:outline-none focus:border-blue-500/50"
        />
      </div>

      {/* Results Summary */}
      {query.trim() && (
        <div className="px-3 py-1.5 border-b border-gray-800/30 text-[10px] text-gray-500">
          {totalMatches} results in {results.length} files
        </div>
      )}

      {/* Results */}
      <div className="flex-1 overflow-y-auto">
        {results.map(result => (
          <div key={result.file.id} className="border-b border-gray-800/30">
            {/* File Header */}
            <button
              onClick={() => handleResultClick(result.file.id)}
              className="w-full flex items-center gap-2 px-3 py-1.5 text-left hover:bg-gray-800/30 transition-colors"
            >
              <span className="text-xs text-gray-300 font-medium truncate">{result.file.name}</span>
              <span className="text-[10px] text-gray-600 truncate">{result.file.path}</span>
              <span className="text-[10px] text-gray-600 ml-auto flex-shrink-0">{result.matches.length}</span>
            </button>

            {/* Match Lines */}
            <div className="pl-6">
              {result.matches.slice(0, 10).map((match, i) => (
                <button
                  key={i}
                  onClick={() => handleResultClick(result.file.id)}
                  className="w-full flex items-start gap-2 px-3 py-0.5 text-left hover:bg-gray-800/20 transition-colors"
                >
                  <span className="text-[10px] text-gray-600 w-6 text-right flex-shrink-0 font-mono">
                    {match.lineNumber}
                  </span>
                  <span className="text-[11px] text-gray-400 truncate font-mono">
                    {match.lineContent.substring(0, match.matchStart)}
                    <span className="bg-amber-500/30 text-amber-300 rounded-sm px-0.5">
                      {match.lineContent.substring(match.matchStart, match.matchEnd)}
                    </span>
                    {match.lineContent.substring(match.matchEnd)}
                  </span>
                </button>
              ))}
              {result.matches.length > 10 && (
                <div className="px-3 py-1 text-[10px] text-gray-600">
                  ... and {result.matches.length - 10} more matches
                </div>
              )}
            </div>
          </div>
        ))}

        {query.trim() && results.length === 0 && (
          <div className="text-center py-8 text-gray-600 text-xs">
            No results found for &quot;{query}&quot;
          </div>
        )}
      </div>
    </div>
  );
}
