'use client';
// ============================================================
// OGENTI IDE - Code Editor Component (Monaco-style)
// ============================================================

import React, { useState, useRef, useCallback, useMemo } from 'react';
import { useIDEStore } from '@/store/useIDEStore';
import { getAllFiles } from '@/lib/virtualFS';

// ---- Syntax Highlighting (Simple Token-based) ----
const KEYWORDS_TS = new Set([
  'import', 'export', 'from', 'const', 'let', 'var', 'function', 'return',
  'if', 'else', 'for', 'while', 'do', 'switch', 'case', 'break', 'continue',
  'class', 'extends', 'implements', 'interface', 'type', 'enum', 'namespace',
  'new', 'this', 'super', 'typeof', 'instanceof', 'in', 'of', 'as',
  'async', 'await', 'try', 'catch', 'finally', 'throw', 'default',
  'true', 'false', 'null', 'undefined', 'void', 'never', 'any', 'unknown',
  'string', 'number', 'boolean', 'object', 'symbol', 'bigint',
  'public', 'private', 'protected', 'static', 'readonly', 'abstract',
  'declare', 'module', 'require', 'yield', 'delete', 'debugger', 'with',
]);

const KEYWORDS_CSS = new Set([
  'display', 'flex', 'grid', 'block', 'inline', 'none', 'position', 'relative',
  'absolute', 'fixed', 'sticky', 'top', 'right', 'bottom', 'left', 'width',
  'height', 'margin', 'padding', 'border', 'background', 'color', 'font',
  'text', 'align', 'justify', 'items', 'content', 'gap', 'overflow',
  'transition', 'transform', 'animation', 'opacity', 'z-index', 'cursor',
  'hover', 'focus', 'active', 'before', 'after', 'first-child', 'last-child',
  '@media', '@keyframes', '@import', '@tailwind', '@apply', '@layer',
]);

function tokenizeLine(line: string, language: string): React.ReactNode[] {
  const tokens: React.ReactNode[] = [];
  let remaining = line;
  let key = 0;

  while (remaining.length > 0) {
    let matched = false;

    // Comments
    if (remaining.startsWith('//') || remaining.startsWith('#')) {
      tokens.push(<span key={key++} className="text-gray-500 italic">{remaining}</span>);
      break;
    }

    // Multi-line comment start
    if (remaining.startsWith('/*')) {
      const end = remaining.indexOf('*/');
      if (end !== -1) {
        tokens.push(<span key={key++} className="text-gray-500 italic">{remaining.substring(0, end + 2)}</span>);
        remaining = remaining.substring(end + 2);
        matched = true;
        continue;
      }
    }

    // Strings (double quotes)
    const dqMatch = remaining.match(/^"(?:[^"\\]|\\.)*"/);
    if (dqMatch) {
      tokens.push(<span key={key++} className="text-emerald-400">{dqMatch[0]}</span>);
      remaining = remaining.substring(dqMatch[0].length);
      matched = true;
      continue;
    }

    // Strings (single quotes)
    const sqMatch = remaining.match(/^'(?:[^'\\]|\\.)*'/);
    if (sqMatch) {
      tokens.push(<span key={key++} className="text-emerald-400">{sqMatch[0]}</span>);
      remaining = remaining.substring(sqMatch[0].length);
      matched = true;
      continue;
    }

    // Template literals
    const tlMatch = remaining.match(/^`(?:[^`\\]|\\.)*`/);
    if (tlMatch) {
      tokens.push(<span key={key++} className="text-emerald-400">{tlMatch[0]}</span>);
      remaining = remaining.substring(tlMatch[0].length);
      matched = true;
      continue;
    }

    // Numbers
    const numMatch = remaining.match(/^\b\d+(\.\d+)?\b/);
    if (numMatch) {
      tokens.push(<span key={key++} className="text-amber-400">{numMatch[0]}</span>);
      remaining = remaining.substring(numMatch[0].length);
      matched = true;
      continue;
    }

    // JSX tags
    const jsxMatch = remaining.match(/^<\/?[A-Z][a-zA-Z]*/);
    if (jsxMatch) {
      tokens.push(<span key={key++} className="text-blue-400">{jsxMatch[0]}</span>);
      remaining = remaining.substring(jsxMatch[0].length);
      matched = true;
      continue;
    }

    // HTML tags
    const htmlMatch = remaining.match(/^<\/?[a-z][a-z0-9-]*/);
    if (htmlMatch) {
      tokens.push(<span key={key++} className="text-red-400">{htmlMatch[0]}</span>);
      remaining = remaining.substring(htmlMatch[0].length);
      matched = true;
      continue;
    }

    // Keywords
    const keywords = language === 'css' || language === 'scss' ? KEYWORDS_CSS : KEYWORDS_TS;
    const kwMatch = remaining.match(/^[a-zA-Z_$][a-zA-Z0-9_$]*/);
    if (kwMatch) {
      const word = kwMatch[0];
      if (keywords.has(word)) {
        tokens.push(<span key={key++} className="text-purple-400 font-medium">{word}</span>);
      } else if (word[0] === word[0].toUpperCase() && word[0] !== word[0].toLowerCase()) {
        tokens.push(<span key={key++} className="text-yellow-300">{word}</span>);
      } else if (remaining.substring(word.length).trimStart().startsWith('(')) {
        tokens.push(<span key={key++} className="text-blue-300">{word}</span>);
      } else {
        tokens.push(<span key={key++} className="text-gray-200">{word}</span>);
      }
      remaining = remaining.substring(word.length);
      matched = true;
      continue;
    }

    // Operators and punctuation
    const opMatch = remaining.match(/^[{}()\[\];:.,<>=!+\-*/%&|^~?@#\\]/);
    if (opMatch) {
      tokens.push(<span key={key++} className="text-gray-400">{opMatch[0]}</span>);
      remaining = remaining.substring(1);
      matched = true;
      continue;
    }

    // Whitespace
    const wsMatch = remaining.match(/^\s+/);
    if (wsMatch) {
      tokens.push(<span key={key++}>{wsMatch[0]}</span>);
      remaining = remaining.substring(wsMatch[0].length);
      matched = true;
      continue;
    }

    // Default: single character
    if (!matched) {
      tokens.push(<span key={key++} className="text-gray-300">{remaining[0]}</span>);
      remaining = remaining.substring(1);
    }
  }

  return tokens;
}

// ---- Editor Tabs ----
function EditorTabs() {
  const { openTabs, activeFileId, setActiveFile, closeTab } = useIDEStore();

  if (openTabs.length === 0) return null;

  return (
    <div className="flex bg-[#0d1117] border-b border-gray-800/80 overflow-x-auto">
      {openTabs.map(tab => (
        <div
          key={tab.fileId}
          className={`flex items-center gap-2 px-4 py-2 text-sm cursor-pointer border-r border-gray-800/50 min-w-0 group transition-colors
            ${tab.fileId === activeFileId
              ? 'bg-[#161b22] text-gray-200 border-t-2 border-t-blue-500'
              : 'bg-[#0d1117] text-gray-500 hover:text-gray-300 border-t-2 border-t-transparent'
            }`}
          onClick={() => setActiveFile(tab.fileId)}
        >
          <span className="truncate font-mono text-[13px]">
            {tab.isModified && <span className="text-amber-400 mr-1">●</span>}
            {tab.fileName}
          </span>
          <button
            onClick={(e) => { e.stopPropagation(); closeTab(tab.fileId); }}
            className="text-gray-600 hover:text-gray-200 opacity-0 group-hover:opacity-100 transition-opacity text-xs ml-1"
          >
            ✕
          </button>
        </div>
      ))}
    </div>
  );
}

// ---- Minimap ----
function Minimap({ content }: { content: string; language: string }) {
  const lines = content.split('\n');
  const maxLines = 200;
  const displayLines = lines.slice(0, maxLines);

  return (
    <div className="w-[60px] bg-[#0d1117] border-l border-gray-800/30 overflow-hidden flex-shrink-0 opacity-60 hover:opacity-100 transition-opacity">
      <div className="p-1">
        {displayLines.map((line, i) => (
          <div key={i} className="h-[2px] mb-[1px] flex">
            {line.trim().length > 0 && (
              <div
                className="h-full bg-gray-600/40 rounded-sm"
                style={{ width: `${Math.min(line.length * 0.8, 50)}px` }}
              />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

// ---- Breadcrumb ----
function Breadcrumb({ filePath }: { filePath: string }) {
  const parts = filePath.split('/').filter(Boolean);
  return (
    <div className="flex items-center gap-1 px-4 py-1.5 bg-[#161b22] border-b border-gray-800/50 text-xs text-gray-500">
      {parts.map((part, i) => (
        <React.Fragment key={i}>
          {i > 0 && <span className="text-gray-700">/</span>}
          <span className={i === parts.length - 1 ? 'text-gray-300' : 'hover:text-gray-300 cursor-pointer'}>
            {part}
          </span>
        </React.Fragment>
      ))}
    </div>
  );
}

// ---- Main Code Editor ----
export function CodeEditor() {
  const { files, activeFileId, updateFile, openTabs } = useIDEStore();
  const [cursorLine, setCursorLine] = useState(1);
  const [cursorCol, setCursorCol] = useState(1);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const editorRef = useRef<HTMLDivElement>(null);

  const allFiles = useMemo(() => getAllFiles(files), [files]);
  const activeFile = useMemo(
    () => allFiles.find(f => f.id === activeFileId) || null,
    [allFiles, activeFileId]
  );

  const lines = useMemo(
    () => (activeFile?.content || '').split('\n'),
    [activeFile?.content]
  );

  const handleContentChange = useCallback((e: React.ChangeEvent<HTMLTextAreaElement>) => {
    if (!activeFile) return;
    updateFile(activeFile.id, e.target.value, 'human', 'You');
  }, [activeFile, updateFile]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const textarea = textareaRef.current;
      if (!textarea) return;
      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;
      const value = textarea.value;
      const newValue = value.substring(0, start) + '  ' + value.substring(end);
      if (activeFile) {
        updateFile(activeFile.id, newValue, 'human', 'You');
      }
      requestAnimationFrame(() => {
        textarea.selectionStart = textarea.selectionEnd = start + 2;
      });
    }
  }, [activeFile, updateFile]);

  const handleScroll = useCallback(() => {
    if (editorRef.current && textareaRef.current) {
      editorRef.current.scrollTop = textareaRef.current.scrollTop;
      editorRef.current.scrollLeft = textareaRef.current.scrollLeft;
    }
  }, []);

  const handleCursorChange = useCallback(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    const value = textarea.value.substring(0, textarea.selectionStart);
    const lineNum = value.split('\n').length;
    const colNum = value.split('\n').pop()?.length || 0;
    setCursorLine(lineNum);
    setCursorCol(colNum + 1);
  }, []);

  // Empty state
  if (!activeFile) {
    return (
      <div className="h-full flex flex-col bg-[#0d1117]">
        <EditorTabs />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="text-6xl mb-6 opacity-20">OGENTI</div>
            <div className="text-gray-600 text-lg mb-2">No file open</div>
            <div className="text-gray-700 text-sm">Select a file from the explorer to start editing</div>
            <div className="mt-8 grid grid-cols-2 gap-3 text-xs text-gray-600 max-w-xs mx-auto">
              <div className="bg-gray-800/30 rounded-lg p-3 text-left">
                <div className="text-gray-500 mb-1">Open File</div>
                <div className="font-mono text-gray-400">Click in Explorer</div>
              </div>
              <div className="bg-gray-800/30 rounded-lg p-3 text-left">
                <div className="text-gray-500 mb-1">New File</div>
                <div className="font-mono text-gray-400">+ in Explorer</div>
              </div>
              <div className="bg-gray-800/30 rounded-lg p-3 text-left">
                <div className="text-gray-500 mb-1">AI Chat</div>
                <div className="font-mono text-gray-400">Right Panel</div>
              </div>
              <div className="bg-gray-800/30 rounded-lg p-3 text-left">
                <div className="text-gray-500 mb-1">Contributions</div>
                <div className="font-mono text-gray-400">Bottom Panel</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const activeTab = openTabs.find(t => t.fileId === activeFileId);

  return (
    <div className="h-full flex flex-col bg-[#0d1117]">
      <EditorTabs />
      {activeTab && <Breadcrumb filePath={activeTab.filePath} />}

      <div className="flex-1 flex overflow-hidden">
        {/* Main Editor Area */}
        <div className="flex-1 relative overflow-hidden">
          {/* Syntax Highlighted Display */}
          <div
            ref={editorRef}
            className="absolute inset-0 overflow-auto font-mono text-[13px] leading-[20px]"
            style={{ pointerEvents: 'none' }}
          >
            <div className="flex min-h-full">
              {/* Line Numbers */}
              <div className="flex-shrink-0 bg-[#0d1117] text-right pr-4 pl-4 select-none border-r border-gray-800/30 sticky left-0 z-10">
                {lines.map((_, i) => (
                  <div
                    key={i}
                    className={`h-[20px] text-[12px] ${
                      i + 1 === cursorLine ? 'text-gray-300' : 'text-gray-600'
                    }`}
                  >
                    {i + 1}
                  </div>
                ))}
              </div>

              {/* Code Content */}
              <div className="flex-1 pl-4 pr-4 py-0">
                {lines.map((line, i) => (
                  <div
                    key={i}
                    className={`h-[20px] whitespace-pre ${
                      i + 1 === cursorLine ? 'bg-gray-800/30' : ''
                    }`}
                  >
                    {tokenizeLine(line, activeFile.language)}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Invisible Textarea for Input */}
          <textarea
            ref={textareaRef}
            value={activeFile.content}
            onChange={handleContentChange}
            onKeyDown={handleKeyDown}
            onScroll={handleScroll}
            onClick={handleCursorChange}
            onKeyUp={handleCursorChange}
            className="absolute inset-0 w-full h-full font-mono text-[13px] leading-[20px] bg-transparent text-transparent caret-blue-400 resize-none outline-none p-0 overflow-auto z-20"
            style={{
              paddingLeft: `${String(lines.length).length * 8 + 32 + 16}px`,
              paddingRight: '76px',
              caretColor: '#60a5fa',
            }}
            spellCheck={false}
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
          />
        </div>

        {/* Minimap */}
        <Minimap content={activeFile.content} language={activeFile.language} />
      </div>

      {/* Status Bar */}
      <div className="flex items-center justify-between px-4 py-1 bg-[#161b22] border-t border-gray-800/80 text-[11px] text-gray-500">
        <div className="flex items-center gap-4">
          <span>{activeFile.language}</span>
          <span>UTF-8</span>
          <span>Spaces: 2</span>
        </div>
        <div className="flex items-center gap-4">
          <span>Ln {cursorLine}, Col {cursorCol}</span>
          <span>{lines.length} lines</span>
          <span className="text-gray-600">
            Last modified by {activeFile.lastModifiedBy === 'system' ? 'System' : activeFile.lastModifiedBy}
          </span>
        </div>
      </div>
    </div>
  );
}
