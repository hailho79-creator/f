'use client';
// ============================================================
// OGENTI IDE - Main IDE Store (Zustand)
// ============================================================

import { create } from 'zustand';
import {
  Agent, ChatMessage, VirtualFile, TodoItem, VoteData,
  ContributionData, Notification, EditorTab, PanelLayout,
  TodoStatus, TodoPriority, ActivityItem,
} from '@/types';
import { DEFAULT_AGENTS } from '@/lib/agents';
import { createDefaultProject, updateFileContent, getAllFiles, addFileToDirectory, deleteFile } from '@/lib/virtualFS';

// ---- Store Interface ----
interface IDEState {
  // Agents
  agents: Agent[];
  setAgentStatus: (agentId: string, status: Agent['status']) => void;
  updateAgentStats: (agentId: string, updates: Partial<Agent['stats']>) => void;

  // Files
  files: VirtualFile[];
  activeFileId: string | null;
  openTabs: EditorTab[];
  openFile: (fileId: string) => void;
  closeTab: (fileId: string) => void;
  setActiveFile: (fileId: string) => void;
  updateFile: (fileId: string, content: string, agentId: string, agentName: string) => void;
  toggleDirectory: (fileId: string) => void;
  createNewFile: (parentPath: string, name: string, content: string, agentId: string) => void;
  deleteFileById: (fileId: string) => void;

  // Messages
  messages: ChatMessage[];
  addMessage: (message: ChatMessage) => void;
  addReaction: (messageId: string, emoji: string, agentId: string) => void;
  typingAgents: string[];
  setTyping: (agentId: string, isTyping: boolean) => void;

  // Todos
  todos: TodoItem[];
  addTodo: (todo: TodoItem) => void;
  updateTodo: (todoId: string, updates: Partial<TodoItem>) => void;
  deleteTodo: (todoId: string) => void;
  toggleSubtask: (todoId: string, subtaskId: string) => void;

  // Votes
  votes: VoteData[];
  addVote: (vote: VoteData) => void;
  castVote: (voteId: string, optionId: string, agentId: string) => void;
  closeVote: (voteId: string) => void;

  // Contributions
  contributions: ContributionData[];
  updateContribution: (agentId: string, activity: ActivityItem) => void;

  // Notifications
  notifications: Notification[];
  addNotification: (notification: Notification) => void;
  markNotificationRead: (notificationId: string) => void;
  clearNotifications: () => void;

  // UI Layout
  layout: PanelLayout;
  setLayout: (updates: Partial<PanelLayout>) => void;
  togglePanel: (panel: 'fileExplorer' | 'chat' | 'bottomPanel') => void;

  // Simulation
  isSimulationRunning: boolean;
  simulationSpeed: number;
  startSimulation: () => void;
  stopSimulation: () => void;
  setSimulationSpeed: (speed: number) => void;

  // Active view
  activeView: 'chat' | 'todos' | 'votes' | 'contributions';
  setActiveView: (view: 'chat' | 'todos' | 'votes' | 'contributions') => void;

  // Thread
  activeThreadId: string | null;
  setActiveThread: (threadId: string | null) => void;
}

// ---- Initial Contributions ----
function createInitialContributions(): ContributionData[] {
  return DEFAULT_AGENTS.map(agent => ({
    agentId: agent.id,
    agentName: agent.name,
    agentRole: agent.role,
    agentColor: agent.color,
    stats: { ...agent.stats },
    recentActivity: [],
    hourlyActivity: new Array(24).fill(0),
  }));
}

// ---- Store Implementation ----
export const useIDEStore = create<IDEState>((set, get) => ({
  // ---- Agents ----
  agents: DEFAULT_AGENTS,
  setAgentStatus: (agentId, status) =>
    set(state => ({
      agents: state.agents.map(a => a.id === agentId ? { ...a, status } : a),
    })),
  updateAgentStats: (agentId, updates) =>
    set(state => ({
      agents: state.agents.map(a =>
        a.id === agentId ? { ...a, stats: { ...a.stats, ...updates } } : a
      ),
    })),

  // ---- Files ----
  files: createDefaultProject(),
  activeFileId: null,
  openTabs: [],

  openFile: (fileId) => {
    const state = get();
    const allFiles = getAllFiles(state.files);
    const file = allFiles.find(f => f.id === fileId);
    if (!file || file.type === 'directory') return;

    const existingTab = state.openTabs.find(t => t.fileId === fileId);
    if (existingTab) {
      set({
        activeFileId: fileId,
        openTabs: state.openTabs.map(t => ({ ...t, isActive: t.fileId === fileId })),
      });
    } else {
      const newTab: EditorTab = {
        fileId: file.id,
        fileName: file.name,
        filePath: file.path,
        language: file.language,
        isModified: false,
        isActive: true,
      };
      set({
        activeFileId: fileId,
        openTabs: [
          ...state.openTabs.map(t => ({ ...t, isActive: false })),
          newTab,
        ],
      });
    }
  },

  closeTab: (fileId) =>
    set(state => {
      const newTabs = state.openTabs.filter(t => t.fileId !== fileId);
      const wasActive = state.activeFileId === fileId;
      return {
        openTabs: newTabs,
        activeFileId: wasActive
          ? (newTabs.length > 0 ? newTabs[newTabs.length - 1].fileId : null)
          : state.activeFileId,
      };
    }),

  setActiveFile: (fileId) =>
    set(state => ({
      activeFileId: fileId,
      openTabs: state.openTabs.map(t => ({ ...t, isActive: t.fileId === fileId })),
    })),

  updateFile: (fileId, content, agentId, agentName) =>
    set(state => ({
      files: updateFileContent(state.files, fileId, content, agentId, agentName),
      openTabs: state.openTabs.map(t =>
        t.fileId === fileId ? { ...t, isModified: true } : t
      ),
    })),

  toggleDirectory: (fileId) =>
    set(state => ({
      files: toggleDir(state.files, fileId),
    })),

  createNewFile: (parentPath, name, content, agentId) => {
    const newFile: VirtualFile = {
      id: `file-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      name,
      path: parentPath === '/' ? `/${name}` : `${parentPath}/${name}`,
      type: 'file',
      content,
      language: detectLang(name),
      lastModifiedBy: agentId,
      lastModifiedAt: Date.now(),
      createdBy: agentId,
      createdAt: Date.now(),
      history: [],
      isOpen: false,
      isActive: false,
    };
    set(state => ({
      files: addFileToDirectory(state.files, parentPath, newFile),
    }));
  },

  deleteFileById: (fileId) =>
    set(state => ({
      files: deleteFile(state.files, fileId),
      openTabs: state.openTabs.filter(t => t.fileId !== fileId),
      activeFileId: state.activeFileId === fileId ? null : state.activeFileId,
    })),

  // ---- Messages ----
  messages: [],
  addMessage: (message) =>
    set(state => ({
      messages: [...state.messages, message],
    })),
  addReaction: (messageId, emoji, agentId) =>
    set(state => ({
      messages: state.messages.map(m => {
        if (m.id !== messageId) return m;
        const existingReaction = m.reactions.find(r => r.emoji === emoji);
        if (existingReaction) {
          if (existingReaction.agentIds.includes(agentId)) {
            return {
              ...m,
              reactions: m.reactions.map(r =>
                r.emoji === emoji
                  ? { ...r, agentIds: r.agentIds.filter(id => id !== agentId), count: r.count - 1 }
                  : r
              ).filter(r => r.count > 0),
            };
          }
          return {
            ...m,
            reactions: m.reactions.map(r =>
              r.emoji === emoji
                ? { ...r, agentIds: [...r.agentIds, agentId], count: r.count + 1 }
                : r
            ),
          };
        }
        return {
          ...m,
          reactions: [...m.reactions, { emoji, agentIds: [agentId], count: 1 }],
        };
      }),
    })),
  typingAgents: [],
  setTyping: (agentId, isTyping) =>
    set(state => ({
      typingAgents: isTyping
        ? [...state.typingAgents.filter(id => id !== agentId), agentId]
        : state.typingAgents.filter(id => id !== agentId),
    })),

  // ---- Todos ----
  todos: [
    {
      id: 'todo-1',
      title: '프로젝트 초기 구조 설계',
      description: '컴포넌트 구조와 디렉토리 레이아웃 결정',
      status: 'done' as TodoStatus,
      priority: 'high' as TodoPriority,
      assigneeId: 'agent-architect',
      createdBy: 'agent-architect',
      createdAt: Date.now() - 3600000,
      updatedAt: Date.now() - 1800000,
      tags: ['architecture', 'setup'],
      subtasks: [
        { id: 'st-1', title: '디렉토리 구조 생성', done: true },
        { id: 'st-2', title: 'tsconfig 설정', done: true },
        { id: 'st-3', title: 'tailwind 설정', done: true },
      ],
    },
    {
      id: 'todo-2',
      title: 'UI 컴포넌트 구현',
      description: 'Header, Main, Footer 컴포넌트 구현',
      status: 'in_progress' as TodoStatus,
      priority: 'high' as TodoPriority,
      assigneeId: 'agent-frontend',
      createdBy: 'agent-architect',
      createdAt: Date.now() - 1800000,
      updatedAt: Date.now() - 600000,
      tags: ['frontend', 'ui'],
      subtasks: [
        { id: 'st-4', title: 'Header 컴포넌트', done: true },
        { id: 'st-5', title: 'Main 컴포넌트', done: true },
        { id: 'st-6', title: 'Footer 컴포넌트', done: false },
      ],
    },
    {
      id: 'todo-3',
      title: 'API 엔드포인트 설계',
      description: 'REST API 엔드포인트 설계 및 구현',
      status: 'pending' as TodoStatus,
      priority: 'medium' as TodoPriority,
      assigneeId: 'agent-backend',
      createdBy: 'agent-architect',
      createdAt: Date.now() - 900000,
      updatedAt: Date.now() - 900000,
      tags: ['backend', 'api'],
      subtasks: [
        { id: 'st-7', title: 'API 스펙 문서화', done: false },
        { id: 'st-8', title: '인증 미들웨어', done: false },
      ],
    },
    {
      id: 'todo-4',
      title: '코드 리뷰 - 1차',
      description: '전체 코드베이스 1차 리뷰',
      status: 'pending' as TodoStatus,
      priority: 'medium' as TodoPriority,
      assigneeId: 'agent-reviewer',
      createdBy: 'agent-reviewer',
      createdAt: Date.now() - 600000,
      updatedAt: Date.now() - 600000,
      tags: ['review', 'quality'],
      subtasks: [],
    },
  ],
  addTodo: (todo) => set(state => ({ todos: [...state.todos, todo] })),
  updateTodo: (todoId, updates) =>
    set(state => ({
      todos: state.todos.map(t => t.id === todoId ? { ...t, ...updates, updatedAt: Date.now() } : t),
    })),
  deleteTodo: (todoId) =>
    set(state => ({ todos: state.todos.filter(t => t.id !== todoId) })),
  toggleSubtask: (todoId, subtaskId) =>
    set(state => ({
      todos: state.todos.map(t =>
        t.id === todoId
          ? {
              ...t,
              subtasks: t.subtasks.map(st =>
                st.id === subtaskId ? { ...st, done: !st.done } : st
              ),
            }
          : t
      ),
    })),

  // ---- Votes ----
  votes: [
    {
      id: 'vote-1',
      question: '상태 관리 라이브러리 선택',
      options: [
        { id: 'opt-1', text: 'Zustand', votes: ['agent-architect', 'agent-frontend'] },
        { id: 'opt-2', text: 'Redux Toolkit', votes: ['agent-backend'] },
        { id: 'opt-3', text: 'Jotai', votes: ['agent-reviewer'] },
      ],
      createdBy: 'agent-architect',
      status: 'closed',
      createdAt: Date.now() - 7200000,
      expiresAt: null,
    },
    {
      id: 'vote-2',
      question: 'CSS 프레임워크 선택',
      options: [
        { id: 'opt-4', text: 'Tailwind CSS', votes: ['agent-frontend', 'agent-architect'] },
        { id: 'opt-5', text: 'Styled Components', votes: [] },
        { id: 'opt-6', text: 'CSS Modules', votes: ['agent-reviewer'] },
      ],
      createdBy: 'agent-frontend',
      status: 'active',
      createdAt: Date.now() - 3600000,
      expiresAt: Date.now() + 3600000,
    },
  ],
  addVote: (vote) => set(state => ({ votes: [...state.votes, vote] })),
  castVote: (voteId, optionId, agentId) =>
    set(state => ({
      votes: state.votes.map(v => {
        if (v.id !== voteId || v.status !== 'active') return v;
        return {
          ...v,
          options: v.options.map(opt => {
            const withoutAgent = opt.votes.filter(id => id !== agentId);
            if (opt.id === optionId) {
              return { ...opt, votes: [...withoutAgent, agentId] };
            }
            return { ...opt, votes: withoutAgent };
          }),
        };
      }),
    })),
  closeVote: (voteId) =>
    set(state => ({
      votes: state.votes.map(v => v.id === voteId ? { ...v, status: 'closed' as const } : v),
    })),

  // ---- Contributions ----
  contributions: createInitialContributions(),
  updateContribution: (agentId, activity) =>
    set(state => ({
      contributions: state.contributions.map(c => {
        if (c.agentId !== agentId) return c;
        const hour = new Date().getHours();
        const newHourly = [...c.hourlyActivity];
        newHourly[hour] = (newHourly[hour] || 0) + 1;
        return {
          ...c,
          recentActivity: [activity, ...c.recentActivity].slice(0, 50),
          hourlyActivity: newHourly,
        };
      }),
    })),

  // ---- Notifications ----
  notifications: [],
  addNotification: (notification) =>
    set(state => ({
      notifications: [notification, ...state.notifications].slice(0, 100),
    })),
  markNotificationRead: (notificationId) =>
    set(state => ({
      notifications: state.notifications.map(n =>
        n.id === notificationId ? { ...n, read: true } : n
      ),
    })),
  clearNotifications: () => set({ notifications: [] }),

  // ---- UI Layout ----
  layout: {
    fileExplorerWidth: 260,
    editorWidth: 0,
    chatWidth: 420,
    bottomPanelHeight: 250,
    showFileExplorer: true,
    showChat: true,
    showBottomPanel: true,
    activeBottomTab: 'contributions',
  },
  setLayout: (updates) =>
    set(state => ({ layout: { ...state.layout, ...updates } })),
  togglePanel: (panel) =>
    set(state => {
      const key = panel === 'fileExplorer' ? 'showFileExplorer'
        : panel === 'chat' ? 'showChat' : 'showBottomPanel';
      return { layout: { ...state.layout, [key]: !state.layout[key] } };
    }),

  // ---- Simulation ----
  isSimulationRunning: false,
  simulationSpeed: 1,
  startSimulation: () => set({ isSimulationRunning: true }),
  stopSimulation: () => set({ isSimulationRunning: false }),
  setSimulationSpeed: (speed) => set({ simulationSpeed: speed }),

  // ---- Active View ----
  activeView: 'chat',
  setActiveView: (view) => set({ activeView: view }),

  // ---- Thread ----
  activeThreadId: null,
  setActiveThread: (threadId) => set({ activeThreadId: threadId }),
}));

// ---- Helper Functions ----
function toggleDir(files: VirtualFile[], fileId: string): VirtualFile[] {
  return files.map(file => {
    if (file.id === fileId && file.type === 'directory') {
      return { ...file, isOpen: !file.isOpen };
    }
    if (file.type === 'directory' && file.children) {
      return { ...file, children: toggleDir(file.children, fileId) };
    }
    return file;
  });
}

function detectLang(fileName: string): string {
  const ext = fileName.split('.').pop()?.toLowerCase() || '';
  const map: Record<string, string> = {
    ts: 'typescript', tsx: 'typescript', js: 'javascript', jsx: 'javascript',
    json: 'json', css: 'css', html: 'html', md: 'markdown', py: 'python',
    rs: 'rust', go: 'go', txt: 'plaintext',
  };
  return map[ext] || 'plaintext';
}
