// ============================================================
// OGENTI IDE - Core Type Definitions
// ============================================================

// ---- Agent Types ----
export type AgentRole = 'architect' | 'frontend' | 'backend' | 'reviewer' | 'human';

export interface Agent {
  id: string;
  name: string;
  role: AgentRole;
  avatar: string;
  color: string;
  status: 'online' | 'busy' | 'idle' | 'offline';
  personality: string;
  expertise: string[];
  currentTask: string | null;
  stats: AgentStats;
}

export interface AgentStats {
  linesWritten: number;
  filesModified: number;
  reviewsDone: number;
  bugsFound: number;
  suggestionsAccepted: number;
  messagesCount: number;
  avgResponseTime: number;
  productivityScore: number;
}

// ---- Message Types ----
export type MessageType = 'text' | 'code' | 'file_change' | 'todo' | 'vote' | 'system' | 'review' | 'error' | 'suggestion';

export interface ChatMessage {
  id: string;
  agentId: string;
  agentName: string;
  agentRole: AgentRole;
  agentColor: string;
  type: MessageType;
  content: string;
  codeBlock?: CodeBlock;
  mentions: string[];
  reactions: Reaction[];
  threadId: string | null;
  threadReplies: ChatMessage[];
  timestamp: number;
  fileRef?: string;
  todoItem?: TodoItem;
  voteData?: VoteData;
  reviewData?: ReviewData;
  isEdited: boolean;
}

export interface CodeBlock {
  language: string;
  code: string;
  fileName?: string;
  startLine?: number;
  endLine?: number;
}

export interface Reaction {
  emoji: string;
  agentIds: string[];
  count: number;
}

export interface ReviewData {
  fileId: string;
  fileName: string;
  status: 'approved' | 'changes_requested' | 'commented';
  comments: ReviewComment[];
}

export interface ReviewComment {
  line: number;
  content: string;
  agentId: string;
  severity: 'info' | 'warning' | 'error';
}

// ---- TODO Types ----
export type TodoStatus = 'pending' | 'in_progress' | 'done' | 'blocked';
export type TodoPriority = 'low' | 'medium' | 'high' | 'critical';

export interface TodoItem {
  id: string;
  title: string;
  description: string;
  status: TodoStatus;
  priority: TodoPriority;
  assigneeId: string | null;
  createdBy: string;
  createdAt: number;
  updatedAt: number;
  tags: string[];
  subtasks: SubTask[];
}

export interface SubTask {
  id: string;
  title: string;
  done: boolean;
}

// ---- Vote Types ----
export type VoteStatus = 'active' | 'closed';

export interface VoteData {
  id: string;
  question: string;
  options: VoteOption[];
  createdBy: string;
  status: VoteStatus;
  createdAt: number;
  expiresAt: number | null;
}

export interface VoteOption {
  id: string;
  text: string;
  votes: string[];
}

// ---- File System Types ----
export type FileType = 'file' | 'directory';

export interface VirtualFile {
  id: string;
  name: string;
  path: string;
  type: FileType;
  content: string;
  language: string;
  children?: VirtualFile[];
  lastModifiedBy: string;
  lastModifiedAt: number;
  createdBy: string;
  createdAt: number;
  history: FileChange[];
  isOpen: boolean;
  isActive: boolean;
}

export interface FileChange {
  id: string;
  agentId: string;
  agentName: string;
  timestamp: number;
  diff: string;
  linesAdded: number;
  linesRemoved: number;
  description: string;
}

// ---- Contribution Types ----
export interface ContributionData {
  agentId: string;
  agentName: string;
  agentRole: AgentRole;
  agentColor: string;
  stats: AgentStats;
  recentActivity: ActivityItem[];
  hourlyActivity: number[];
}

export interface ActivityItem {
  id: string;
  type: 'code_write' | 'code_review' | 'bug_fix' | 'suggestion' | 'file_create' | 'message';
  description: string;
  timestamp: number;
  impact: number;
}

// ---- Notification Types ----
export interface Notification {
  id: string;
  type: 'mention' | 'review' | 'todo' | 'vote' | 'file_change' | 'error';
  title: string;
  message: string;
  agentId: string;
  timestamp: number;
  read: boolean;
}

// ---- Project Types ----
export interface Project {
  id: string;
  name: string;
  description: string;
  createdAt: number;
  agents: Agent[];
  files: VirtualFile[];
  messages: ChatMessage[];
  todos: TodoItem[];
  votes: VoteData[];
  contributions: ContributionData[];
}

// ---- WebSocket Event Types ----
export type WSEventType =
  | 'agent_message'
  | 'file_update'
  | 'agent_status'
  | 'todo_update'
  | 'vote_update'
  | 'contribution_update'
  | 'notification'
  | 'human_message'
  | 'agent_typing'
  | 'error';

export interface WSEvent {
  type: WSEventType;
  payload: unknown;
  timestamp: number;
}

// ---- UI State Types ----
export interface PanelLayout {
  fileExplorerWidth: number;
  editorWidth: number;
  chatWidth: number;
  bottomPanelHeight: number;
  showFileExplorer: boolean;
  showChat: boolean;
  showBottomPanel: boolean;
  activeBottomTab: 'contributions' | 'terminal' | 'problems';
}

export interface EditorTab {
  fileId: string;
  fileName: string;
  filePath: string;
  language: string;
  isModified: boolean;
  isActive: boolean;
}
