// ============================================================
// OGENTI IDE - Virtual File System
// ============================================================

import { VirtualFile, FileChange } from '@/types';

// ---- Default Project Files ----
export function createDefaultProject(): VirtualFile[] {
  return [
    createDirectory('src', '/', [
      createDirectory('components', '/src', [
        createFile('App.tsx', '/src/components', 'tsx', `import React from 'react';
import { Header } from './Header';
import { Main } from './Main';
import { Footer } from './Footer';

export function App() {
  return (
    <div className="min-h-screen bg-gray-900 text-white">
      <Header />
      <Main />
      <Footer />
    </div>
  );
}

export default App;`),
        createFile('Header.tsx', '/src/components', 'tsx', `import React from 'react';

interface HeaderProps {
  title?: string;
}

export function Header({ title = 'OGENTI App' }: HeaderProps) {
  return (
    <header className="bg-gray-800 border-b border-gray-700 px-6 py-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-white">{title}</h1>
        <nav className="flex gap-4">
          <a href="#" className="text-gray-400 hover:text-white transition">Home</a>
          <a href="#" className="text-gray-400 hover:text-white transition">About</a>
          <a href="#" className="text-gray-400 hover:text-white transition">Contact</a>
        </nav>
      </div>
    </header>
  );
}`),
        createFile('Main.tsx', '/src/components', 'tsx', `import React from 'react';

export function Main() {
  return (
    <main className="container mx-auto px-6 py-12">
      <section className="text-center mb-16">
        <h2 className="text-4xl font-bold mb-4">Welcome to OGENTI</h2>
        <p className="text-gray-400 text-lg max-w-2xl mx-auto">
          A collaborative AI-powered development environment where
          multiple AI agents work together to build amazing software.
        </p>
      </section>
      <section className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <FeatureCard
          title="Multi-Agent Collaboration"
          description="Multiple AI agents with different specialties work together like a real dev team."
        />
        <FeatureCard
          title="Real-time Feedback"
          description="Intervene anytime during AI conversations to correct course instantly."
        />
        <FeatureCard
          title="Contribution Tracking"
          description="Monitor which AI agent contributes the most and performs the best."
        />
      </section>
    </main>
  );
}

function FeatureCard({ title, description }: { title: string; description: string }) {
  return (
    <div className="bg-gray-800 rounded-xl p-6 border border-gray-700 hover:border-blue-500 transition">
      <h3 className="text-xl font-semibold mb-3">{title}</h3>
      <p className="text-gray-400">{description}</p>
    </div>
  );
}`),
        createFile('Footer.tsx', '/src/components', 'tsx', `import React from 'react';

export function Footer() {
  return (
    <footer className="bg-gray-800 border-t border-gray-700 px-6 py-4 mt-auto">
      <div className="flex items-center justify-between text-gray-500 text-sm">
        <span>Built with OGENTI IDE</span>
        <span>© 2026 OGENTI Team</span>
      </div>
    </footer>
  );
}`),
      ]),
      createDirectory('lib', '/src', [
        createFile('utils.ts', '/src/lib', 'typescript', `export function cn(...classes: (string | boolean | undefined)[]): string {
  return classes.filter(Boolean).join(' ');
}

export function formatDate(timestamp: number): string {
  return new Date(timestamp).toLocaleDateString('ko-KR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

export function debounce<T extends (...args: unknown[]) => void>(
  fn: T,
  delay: number
): (...args: Parameters<T>) => void {
  let timer: NodeJS.Timeout;
  return (...args: Parameters<T>) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}

export function generateId(): string {
  return Math.random().toString(36).substring(2, 15) +
    Math.random().toString(36).substring(2, 15);
}

export function truncate(str: string, maxLength: number): string {
  if (str.length <= maxLength) return str;
  return str.substring(0, maxLength - 3) + '...';
}`),
        createFile('api.ts', '/src/lib', 'typescript', `const API_BASE = '/api';

interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

export async function get<T>(endpoint: string): Promise<ApiResponse<T>> {
  try {
    const res = await fetch(\`\${API_BASE}\${endpoint}\`);
    const data = await res.json();
    return { success: true, data };
  } catch (error) {
    return { success: false, error: String(error) };
  }
}

export async function post<T>(endpoint: string, body: unknown): Promise<ApiResponse<T>> {
  try {
    const res = await fetch(\`\${API_BASE}\${endpoint}\`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const data = await res.json();
    return { success: true, data };
  } catch (error) {
    return { success: false, error: String(error) };
  }
}`),
      ]),
      createDirectory('styles', '/src', [
        createFile('globals.css', '/src/styles', 'css', `@tailwind base;
@tailwind components;
@tailwind utilities;

:root {
  --bg-primary: #0d1117;
  --bg-secondary: #161b22;
  --bg-tertiary: #1c2128;
  --text-primary: #c9d1d9;
  --text-secondary: #8b949e;
  --accent-blue: #1f6feb;
  --accent-green: #238636;
  --accent-red: #da3633;
  --border-color: #30363d;
}

* {
  scrollbar-width: thin;
  scrollbar-color: #30363d transparent;
}

*::-webkit-scrollbar {
  width: 8px;
  height: 8px;
}

*::-webkit-scrollbar-track {
  background: transparent;
}

*::-webkit-scrollbar-thumb {
  background: #30363d;
  border-radius: 4px;
}

*::-webkit-scrollbar-thumb:hover {
  background: #484f58;
}`),
      ]),
      createFile('index.tsx', '/src', 'tsx', `import React from 'react';
import { App } from './components/App';

export default function Home() {
  return <App />;
}`),
    ]),
    createFile('package.json', '/', 'json', `{
  "name": "ogenti-project",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "next lint"
  },
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "next": "^14.0.0",
    "typescript": "^5.0.0"
  },
  "devDependencies": {
    "@types/react": "^18.2.0",
    "@types/node": "^20.0.0",
    "tailwindcss": "^3.4.0",
    "autoprefixer": "^10.4.0",
    "postcss": "^8.4.0"
  }
}`),
    createFile('tsconfig.json', '/', 'json', `{
  "compilerOptions": {
    "target": "es5",
    "lib": ["dom", "dom.iterable", "esnext"],
    "allowJs": true,
    "skipLibCheck": true,
    "strict": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "preserve",
    "incremental": true,
    "paths": {
      "@/*": ["./src/*"]
    }
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx"],
  "exclude": ["node_modules"]
}`),
    createFile('README.md', '/', 'markdown', `# OGENTI Project

Built collaboratively by AI agents using OGENTI IDE.

## Getting Started

\`\`\`bash
npm install
npm run dev
\`\`\`

## Tech Stack
- Next.js 14
- TypeScript
- Tailwind CSS

## Team
- 🏛️ Aria (Architect)
- 🎨 Felix (Frontend)
- ⚙️ Blake (Backend)
- 🔍 Ruby (Reviewer)
`),
    createFile('.gitignore', '/', 'text', `node_modules/
.next/
.env
.env.local
dist/
build/
*.log`),
  ];
}

let fileIdCounter = 0;

function createFile(
  name: string,
  parentPath: string,
  language: string,
  content: string
): VirtualFile {
  const path = parentPath === '/' ? `/${name}` : `${parentPath}/${name}`;
  return {
    id: `file-${++fileIdCounter}`,
    name,
    path,
    type: 'file',
    content,
    language: detectLanguage(name),
    lastModifiedBy: 'system',
    lastModifiedAt: Date.now(),
    createdBy: 'system',
    createdAt: Date.now(),
    history: [],
    isOpen: false,
    isActive: false,
  };
}

function createDirectory(
  name: string,
  parentPath: string,
  children: VirtualFile[]
): VirtualFile {
  const path = parentPath === '/' ? `/${name}` : `${parentPath}/${name}`;
  return {
    id: `dir-${++fileIdCounter}`,
    name,
    path,
    type: 'directory',
    content: '',
    language: '',
    children,
    lastModifiedBy: 'system',
    lastModifiedAt: Date.now(),
    createdBy: 'system',
    createdAt: Date.now(),
    history: [],
    isOpen: false,
    isActive: false,
  };
}

function detectLanguage(fileName: string): string {
  const ext = fileName.split('.').pop()?.toLowerCase() || '';
  const langMap: Record<string, string> = {
    ts: 'typescript',
    tsx: 'typescript',
    js: 'javascript',
    jsx: 'javascript',
    json: 'json',
    css: 'css',
    scss: 'scss',
    html: 'html',
    md: 'markdown',
    py: 'python',
    rs: 'rust',
    go: 'go',
    yaml: 'yaml',
    yml: 'yaml',
    toml: 'toml',
    sql: 'sql',
    sh: 'shell',
    bash: 'shell',
    txt: 'plaintext',
    gitignore: 'plaintext',
  };
  return langMap[ext] || 'plaintext';
}

// ---- File System Operations ----
export function findFileByPath(files: VirtualFile[], path: string): VirtualFile | null {
  for (const file of files) {
    if (file.path === path) return file;
    if (file.type === 'directory' && file.children) {
      const found = findFileByPath(file.children, path);
      if (found) return found;
    }
  }
  return null;
}

export function findFileById(files: VirtualFile[], id: string): VirtualFile | null {
  for (const file of files) {
    if (file.id === id) return file;
    if (file.type === 'directory' && file.children) {
      const found = findFileById(file.children, id);
      if (found) return found;
    }
  }
  return null;
}

export function getAllFiles(files: VirtualFile[]): VirtualFile[] {
  const result: VirtualFile[] = [];
  for (const file of files) {
    result.push(file);
    if (file.type === 'directory' && file.children) {
      result.push(...getAllFiles(file.children));
    }
  }
  return result;
}

export function updateFileContent(
  files: VirtualFile[],
  fileId: string,
  content: string,
  agentId: string,
  agentName: string
): VirtualFile[] {
  return files.map(file => {
    if (file.id === fileId) {
      const change: FileChange = {
        id: `change-${Date.now()}`,
        agentId,
        agentName,
        timestamp: Date.now(),
        diff: `Updated by ${agentName}`,
        linesAdded: content.split('\n').length,
        linesRemoved: file.content.split('\n').length,
        description: `Modified by ${agentName}`,
      };
      return {
        ...file,
        content,
        lastModifiedBy: agentId,
        lastModifiedAt: Date.now(),
        history: [...file.history, change],
      };
    }
    if (file.type === 'directory' && file.children) {
      return {
        ...file,
        children: updateFileContent(file.children, fileId, content, agentId, agentName),
      };
    }
    return file;
  });
}

export function addFileToDirectory(
  files: VirtualFile[],
  parentPath: string,
  newFile: VirtualFile
): VirtualFile[] {
  return files.map(file => {
    if (file.path === parentPath && file.type === 'directory') {
      return {
        ...file,
        children: [...(file.children || []), newFile],
      };
    }
    if (file.type === 'directory' && file.children) {
      return {
        ...file,
        children: addFileToDirectory(file.children, parentPath, newFile),
      };
    }
    return file;
  });
}

export function deleteFile(files: VirtualFile[], fileId: string): VirtualFile[] {
  return files
    .filter(file => file.id !== fileId)
    .map(file => {
      if (file.type === 'directory' && file.children) {
        return {
          ...file,
          children: deleteFile(file.children, fileId),
        };
      }
      return file;
    });
}

export function getFileIcon(file: VirtualFile): string {
  if (file.type === 'directory') {
    return file.isOpen ? '📂' : '📁';
  }
  const iconMap: Record<string, string> = {
    typescript: '🔷',
    javascript: '🟡',
    json: '📋',
    css: '🎨',
    html: '🌐',
    markdown: '📝',
    python: '🐍',
    rust: '🦀',
    go: '🐹',
    plaintext: '📄',
  };
  return iconMap[file.language] || '📄';
}
