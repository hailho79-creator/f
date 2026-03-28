'use client';
// ============================================================
// OGENTI IDE - Terminal Panel
// ============================================================

import React, { useState, useRef, useEffect, useCallback } from 'react';

interface TerminalLine {
  id: string;
  type: 'input' | 'output' | 'error' | 'info' | 'success';
  content: string;
  timestamp: number;
}

// ---- Simulated File System for Terminal ----
const TERMINAL_FS: Record<string, string[]> = {
  '/': ['src', 'package.json', 'tsconfig.json', 'README.md', '.gitignore', 'node_modules'],
  '/src': ['components', 'lib', 'styles', 'index.tsx'],
  '/src/components': ['App.tsx', 'Header.tsx', 'Main.tsx', 'Footer.tsx'],
  '/src/lib': ['utils.ts', 'api.ts'],
  '/src/styles': ['globals.css'],
};

// ---- Command Processor ----
function processCommand(cmd: string, cwd: string): { output: string; type: TerminalLine['type']; newCwd?: string } {
  const parts = cmd.trim().split(/\s+/);
  const command = parts[0]?.toLowerCase();
  const args = parts.slice(1);

  switch (command) {
    case 'help':
      return {
        type: 'info',
        output: `Available commands:
  help          - Show this help message
  ls [dir]      - List directory contents
  cd <dir>      - Change directory
  pwd           - Print working directory
  cat <file>    - Display file contents
  echo <text>   - Print text
  clear         - Clear terminal
  whoami        - Show current user
  date          - Show current date/time
  npm <cmd>     - Run npm commands (simulated)
  git <cmd>     - Run git commands (simulated)
  node <file>   - Run node script (simulated)
  agents        - Show AI agent status
  stats         - Show project statistics
  history       - Show command history
  neofetch      - Show system info`,
      };

    case 'ls': {
      const targetDir = args[0] ? resolvePath(cwd, args[0]) : cwd;
      const contents = TERMINAL_FS[targetDir];
      if (!contents) {
        return { type: 'error', output: `ls: cannot access '${args[0] || targetDir}': No such file or directory` };
      }
      const formatted = contents.map(item => {
        const isDir = TERMINAL_FS[`${targetDir}/${item}`] || TERMINAL_FS[`${targetDir === '/' ? '' : targetDir}/${item}`];
        return isDir ? `\x1b[34m${item}/\x1b[0m` : item;
      }).join('  ');
      return { type: 'output', output: formatted };
    }

    case 'cd': {
      if (!args[0] || args[0] === '~' || args[0] === '/') {
        return { type: 'output', output: '', newCwd: '/' };
      }
      if (args[0] === '..') {
        const parent = cwd.split('/').slice(0, -1).join('/') || '/';
        return { type: 'output', output: '', newCwd: parent };
      }
      const newPath = resolvePath(cwd, args[0]);
      if (TERMINAL_FS[newPath]) {
        return { type: 'output', output: '', newCwd: newPath };
      }
      return { type: 'error', output: `cd: no such file or directory: ${args[0]}` };
    }

    case 'pwd':
      return { type: 'output', output: `/home/ogenti/project${cwd === '/' ? '' : cwd}` };

    case 'cat': {
      if (!args[0]) return { type: 'error', output: 'cat: missing file operand' };
      const fileContents: Record<string, string> = {
        'package.json': '{\n  "name": "ogenti-project",\n  "version": "1.0.0",\n  "private": true,\n  "scripts": {\n    "dev": "next dev",\n    "build": "next build"\n  }\n}',
        'README.md': '# OGENTI Project\n\nBuilt collaboratively by AI agents using OGENTI IDE.',
        '.gitignore': 'node_modules/\n.next/\n.env\ndist/',
        'tsconfig.json': '{\n  "compilerOptions": {\n    "target": "es5",\n    "strict": true,\n    "jsx": "preserve"\n  }\n}',
      };
      const content = fileContents[args[0]];
      if (content) return { type: 'output', output: content };
      return { type: 'error', output: `cat: ${args[0]}: No such file or directory` };
    }

    case 'echo':
      return { type: 'output', output: args.join(' ') };

    case 'clear':
      return { type: 'info', output: '__CLEAR__' };

    case 'whoami':
      return { type: 'output', output: 'ogenti-user' };

    case 'date':
      return { type: 'output', output: new Date().toString() };

    case 'npm': {
      const npmCmd = args[0];
      switch (npmCmd) {
        case 'run':
          if (args[1] === 'dev') return { type: 'success', output: '> next dev\n\n  ▲ Next.js 14.0.0\n  - Local:    http://localhost:3000\n  - Network:  http://192.168.1.100:3000\n\n ✓ Ready in 1.2s' };
          if (args[1] === 'build') return { type: 'success', output: '> next build\n\n   Creating an optimized production build...\n   ✓ Compiled successfully\n   ✓ Linting and checking validity\n   ✓ Collecting page data\n   ✓ Generating static pages (4/4)\n   ✓ Finalizing page optimization\n\n   Route (app)              Size     First Load JS\n   ┌ ○ /                    5.2 kB   89.5 kB\n   └ ○ /_not-found          873 B    85.2 kB\n\n   ○ (Static) prerendered as static content' };
          if (args[1] === 'lint') return { type: 'success', output: '> next lint\n\n✔ No ESLint warnings or errors' };
          if (args[1] === 'test') return { type: 'success', output: '> jest\n\n PASS  src/__tests__/App.test.tsx\n PASS  src/__tests__/utils.test.ts\n\nTest Suites: 2 passed, 2 total\nTests:       8 passed, 8 total\nTime:        2.341s' };
          return { type: 'error', output: `npm ERR! Missing script: "${args[1]}"` };
        case 'install':
        case 'i':
          return { type: 'success', output: 'added 1247 packages in 12s\n\n189 packages are looking for funding\n  run `npm fund` for details' };
        case 'test':
          return { type: 'success', output: '> jest\n\nPASS  src/__tests__/App.test.tsx\nPASS  src/__tests__/utils.test.ts\n\nTest Suites: 2 passed, 2 total\nTests:       8 passed, 8 total' };
        default:
          return { type: 'error', output: `npm ERR! Unknown command "${npmCmd}"` };
      }
    }

    case 'git': {
      const gitCmd = args[0];
      switch (gitCmd) {
        case 'status':
          return { type: 'output', output: 'On branch main\nYour branch is up to date with \'origin/main\'.\n\nChanges not staged for commit:\n  modified:   src/components/Header.tsx\n  modified:   src/components/Main.tsx\n\nUntracked files:\n  src/lib/queryKeys.ts\n  src/lib/errors.ts' };
        case 'log':
          return { type: 'output', output: 'commit a1b2c3d (HEAD -> main)\nAuthor: Aria (Architect) <aria@ogenti.ai>\nDate:   ' + new Date().toISOString() + '\n\n    feat: initial project structure\n\ncommit e4f5g6h\nAuthor: Felix (Frontend) <felix@ogenti.ai>\nDate:   ' + new Date(Date.now() - 3600000).toISOString() + '\n\n    feat: add Header and Main components' };
        case 'branch':
          return { type: 'output', output: '* main\n  feature/auth\n  feature/api\n  fix/header-responsive' };
        case 'diff':
          return { type: 'output', output: 'diff --git a/src/components/Header.tsx b/src/components/Header.tsx\n--- a/src/components/Header.tsx\n+++ b/src/components/Header.tsx\n@@ -1,5 +1,8 @@\n+import React, { useState } from \'react\';\n+\n export function Header() {\n+  const [isMenuOpen, setIsMenuOpen] = useState(false);\n   return (\n-    <header>\n+    <header className="sticky top-0 z-50">' };
        default:
          return { type: 'error', output: `git: '${gitCmd}' is not a git command.` };
      }
    }

    case 'node':
      if (args[0]) {
        return { type: 'success', output: `Running ${args[0]}...\n\n✓ Script executed successfully\nExecution time: ${(Math.random() * 500 + 100).toFixed(0)}ms` };
      }
      return { type: 'info', output: 'Welcome to Node.js v20.10.0.\nType ".help" for more information.\n> ' };

    case 'agents':
      return {
        type: 'info',
        output: `🤖 AI Agent Status:
┌──────────────┬──────────┬──────────┬────────────┐
│ Agent        │ Role     │ Status   │ Task       │
├──────────────┼──────────┼──────────┼────────────┤
│ 🏛️ Aria      │ Architect│ 🟢 Online│ Planning   │
│ 🎨 Felix     │ Frontend │ 🟢 Online│ UI Work    │
│ ⚙️ Blake     │ Backend  │ 🟢 Online│ API Design │
│ 🔍 Ruby      │ Reviewer │ 🟢 Online│ Reviewing  │
└──────────────┴──────────┴──────────┴────────────┘`,
      };

    case 'stats':
      return {
        type: 'info',
        output: `📊 Project Statistics:
─────────────────────────────
Total Files:     14
Total Lines:     847
Languages:       TypeScript, CSS, JSON
Dependencies:    12
Dev Deps:        6
Last Build:      ${new Date().toLocaleTimeString()}
Build Status:    ✅ Success
Test Coverage:   87.3%
─────────────────────────────`,
      };

    case 'neofetch':
      return {
        type: 'info',
        output: `
   ██████╗  ██████╗ ███████╗███╗   ██╗████████╗██╗
  ██╔═══██╗██╔════╝ ██╔════╝████╗  ██║╚══██╔══╝██║
  ██║   ██║██║  ███╗█████╗  ██╔██╗ ██║   ██║   ██║
  ██║   ██║██║   ██║██╔══╝  ██║╚██╗██║   ██║   ██║
  ╚██████╔╝╚██████╔╝███████╗██║ ╚████║   ██║   ██║
   ╚═════╝  ╚═════╝ ╚══════╝╚═╝  ╚═══╝   ╚═╝   ╚═╝

  OS:        OGENTI IDE v1.0
  Kernel:    Next.js 14.0
  Shell:     OGENTI Terminal
  Theme:     Dark (GitHub)
  Agents:    4 AI + 1 Human
  Uptime:    ${Math.floor(Math.random() * 60)}m ${Math.floor(Math.random() * 60)}s
  Memory:    ${(Math.random() * 500 + 200).toFixed(0)} MB / 2048 MB
  CPU:       ${(Math.random() * 30 + 10).toFixed(1)}%`,
      };

    case 'history':
      return { type: 'output', output: '  1  npm install\n  2  npm run dev\n  3  git status\n  4  agents\n  5  stats' };

    case '':
      return { type: 'output', output: '' };

    default:
      return { type: 'error', output: `command not found: ${command}. Type 'help' for available commands.` };
  }
}

function resolvePath(cwd: string, path: string): string {
  if (path.startsWith('/')) return path;
  if (cwd === '/') return `/${path}`;
  return `${cwd}/${path}`;
}

// ---- Terminal Component ----
export function TerminalPanel() {
  const [lines, setLines] = useState<TerminalLine[]>([
    {
      id: 'welcome',
      type: 'info',
      content: `Welcome to OGENTI Terminal v1.0
Type 'help' for available commands.
`,
      timestamp: Date.now(),
    },
  ]);
  const [input, setInput] = useState('');
  const [cwd, setCwd] = useState('/');
  const [commandHistory, setCommandHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo(0, scrollRef.current.scrollHeight);
  }, [lines]);

  const handleSubmit = useCallback((e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() && input !== '') return;

    const inputLine: TerminalLine = {
      id: `input-${Date.now()}`,
      type: 'input',
      content: input,
      timestamp: Date.now(),
    };

    const result = processCommand(input, cwd);

    if (result.output === '__CLEAR__') {
      setLines([]);
      setInput('');
      return;
    }

    if (result.newCwd) {
      setCwd(result.newCwd);
    }

    const outputLine: TerminalLine = {
      id: `output-${Date.now()}`,
      type: result.type,
      content: result.output,
      timestamp: Date.now(),
    };

    setLines(prev => [...prev, inputLine, ...(result.output ? [outputLine] : [])]);
    setCommandHistory(prev => [input, ...prev].slice(0, 50));
    setHistoryIndex(-1);
    setInput('');
  }, [input, cwd]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (historyIndex < commandHistory.length - 1) {
        const newIndex = historyIndex + 1;
        setHistoryIndex(newIndex);
        setInput(commandHistory[newIndex]);
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIndex > 0) {
        const newIndex = historyIndex - 1;
        setHistoryIndex(newIndex);
        setInput(commandHistory[newIndex]);
      } else {
        setHistoryIndex(-1);
        setInput('');
      }
    } else if (e.key === 'Tab') {
      e.preventDefault();
      // Simple tab completion
      const parts = input.split(' ');
      const lastPart = parts[parts.length - 1];
      const commands = ['help', 'ls', 'cd', 'pwd', 'cat', 'echo', 'clear', 'whoami', 'date', 'npm', 'git', 'node', 'agents', 'stats', 'neofetch', 'history'];
      const match = commands.find(c => c.startsWith(lastPart));
      if (match) {
        parts[parts.length - 1] = match;
        setInput(parts.join(' '));
      }
    }
  }, [historyIndex, commandHistory, input]);

  const getLineColor = (type: TerminalLine['type']): string => {
    switch (type) {
      case 'input': return 'text-gray-200';
      case 'output': return 'text-gray-400';
      case 'error': return 'text-red-400';
      case 'info': return 'text-blue-400';
      case 'success': return 'text-green-400';
      default: return 'text-gray-400';
    }
  };

  const promptPath = cwd === '/' ? '~' : `~${cwd}`;

  return (
    <div
      className="h-full flex flex-col bg-[#0d1117] font-mono text-[13px]"
      onClick={() => inputRef.current?.focus()}
    >
      {/* Terminal Header */}
      <div className="flex items-center justify-between px-4 py-1.5 bg-[#161b22] border-b border-gray-800/80">
        <div className="flex items-center gap-2">
          <div className="flex gap-1.5">
            <div className="w-3 h-3 rounded-full bg-red-500/80" />
            <div className="w-3 h-3 rounded-full bg-yellow-500/80" />
            <div className="w-3 h-3 rounded-full bg-green-500/80" />
          </div>
          <span className="text-xs text-gray-400 ml-2">OGENTI Terminal</span>
        </div>
        <div className="flex items-center gap-2 text-[10px] text-gray-600">
          <span>bash</span>
          <span>|</span>
          <span>{promptPath}</span>
        </div>
      </div>

      {/* Terminal Output */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-3 space-y-0.5">
        {lines.map(line => (
          <div key={line.id}>
            {line.type === 'input' ? (
              <div className="flex items-center gap-2">
                <span className="text-green-400">ogenti</span>
                <span className="text-blue-400">{promptPath}</span>
                <span className="text-gray-500">$</span>
                <span className="text-gray-200">{line.content}</span>
              </div>
            ) : (
              <pre className={`whitespace-pre-wrap ${getLineColor(line.type)} leading-relaxed`}>
                {line.content}
              </pre>
            )}
          </div>
        ))}

        {/* Input Line */}
        <form onSubmit={handleSubmit} className="flex items-center gap-2">
          <span className="text-green-400">ogenti</span>
          <span className="text-blue-400">{promptPath}</span>
          <span className="text-gray-500">$</span>
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            className="flex-1 bg-transparent text-gray-200 outline-none caret-green-400"
            autoFocus
            spellCheck={false}
            autoComplete="off"
          />
        </form>
      </div>
    </div>
  );
}
