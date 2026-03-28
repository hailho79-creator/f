// ============================================================
// OGENTI IDE - Message Parser & Command Handler
// ============================================================

import { ChatMessage, TodoItem, VoteData, AgentRole } from '@/types';
import { DEFAULT_AGENTS } from './agents';

// ---- Command Types ----
export type CommandType = 'todo' | 'vote' | 'assign' | 'status' | 'help' | 'clear' | 'speed' | 'mention' | 'file' | 'unknown';

export interface ParsedCommand {
  type: CommandType;
  args: string[];
  rawContent: string;
  mentions: string[];
  fileRefs: string[];
}

// ---- Parse Message Content ----
export function parseMessage(content: string): ParsedCommand {
  const mentions = extractMentions(content);
  const fileRefs = extractFileRefs(content);

  // Check for slash commands
  if (content.startsWith('/')) {
    const parts = content.substring(1).split(/\s+/);
    const command = parts[0].toLowerCase();
    const args = parts.slice(1);

    switch (command) {
      case 'todo':
        return { type: 'todo', args, rawContent: content, mentions, fileRefs };
      case 'vote':
        return { type: 'vote', args, rawContent: content, mentions, fileRefs };
      case 'assign':
        return { type: 'assign', args, rawContent: content, mentions, fileRefs };
      case 'status':
        return { type: 'status', args, rawContent: content, mentions, fileRefs };
      case 'help':
        return { type: 'help', args, rawContent: content, mentions, fileRefs };
      case 'clear':
        return { type: 'clear', args, rawContent: content, mentions, fileRefs };
      case 'speed':
        return { type: 'speed', args, rawContent: content, mentions, fileRefs };
      default:
        return { type: 'unknown', args: [command, ...args], rawContent: content, mentions, fileRefs };
    }
  }

  return { type: 'mention', args: [], rawContent: content, mentions, fileRefs };
}

// ---- Extract @mentions ----
export function extractMentions(content: string): string[] {
  const mentionRegex = /@(\w+)/g;
  const mentions: string[] = [];
  let match;

  while ((match = mentionRegex.exec(content)) !== null) {
    const name = match[1].toLowerCase();
    const agent = DEFAULT_AGENTS.find(a => a.name.toLowerCase() === name);
    if (agent) {
      mentions.push(agent.id);
    }
  }

  return [...new Set(mentions)];
}

// ---- Extract #file references ----
export function extractFileRefs(content: string): string[] {
  const fileRegex = /#([^\s]+)/g;
  const refs: string[] = [];
  let match;

  while ((match = fileRegex.exec(content)) !== null) {
    refs.push(match[1]);
  }

  return refs;
}

// ---- Process Todo Command ----
export function processTodoCommand(args: string[]): Partial<TodoItem> | null {
  if (args.length === 0) return null;

  const subCommand = args[0].toLowerCase();
  const rest = args.slice(1).join(' ');

  switch (subCommand) {
    case 'add':
      return {
        title: rest || 'New task',
        description: '',
        status: 'pending',
        priority: 'medium',
        tags: [],
        subtasks: [],
      };
    case 'done':
      return { status: 'done' };
    case 'progress':
      return { status: 'in_progress' };
    case 'block':
      return { status: 'blocked' };
    default:
      return {
        title: args.join(' '),
        description: '',
        status: 'pending',
        priority: 'medium',
        tags: [],
        subtasks: [],
      };
  }
}

// ---- Process Vote Command ----
export function processVoteCommand(args: string[]): Partial<VoteData> | null {
  if (args.length === 0) return null;

  // Format: /vote "Question?" "Option 1" "Option 2" "Option 3"
  const quotedStrings = args.join(' ').match(/"([^"]+)"/g);
  if (!quotedStrings || quotedStrings.length < 3) {
    // Simple format: /vote question | option1 | option2
    const parts = args.join(' ').split('|').map(s => s.trim());
    if (parts.length >= 3) {
      return {
        question: parts[0],
        options: parts.slice(1).map((text, i) => ({
          id: `opt-${Date.now()}-${i}`,
          text,
          votes: [],
        })),
        status: 'active',
      };
    }
    return null;
  }

  const cleaned = quotedStrings.map(s => s.replace(/"/g, ''));
  return {
    question: cleaned[0],
    options: cleaned.slice(1).map((text, i) => ({
      id: `opt-${Date.now()}-${i}`,
      text,
      votes: [],
    })),
    status: 'active',
  };
}

// ---- Format Help Message ----
export function getHelpMessage(): string {
  return `**OGENTI IDE Commands:**

\`/todo add <title>\` - Add a new task
\`/todo done\` - Mark current task as done
\`/todo progress\` - Mark task as in progress
\`/todo block\` - Mark task as blocked

\`/vote <question> | <option1> | <option2>\` - Create a vote
\`/assign @agent <task>\` - Assign a task to an agent

\`/status\` - Show team status
\`/speed <1-5>\` - Set simulation speed
\`/clear\` - Clear chat history
\`/help\` - Show this help message

**Shortcuts:**
\`@name\` - Mention an agent
\`#filepath\` - Reference a file
\`\`\`code\`\`\` - Share code block`;
}

// ---- Generate System Message ----
export function createSystemMessage(content: string): ChatMessage {
  return {
    id: `sys-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    agentId: 'system',
    agentName: 'System',
    agentRole: 'human',
    agentColor: '#6b7280',
    type: 'system',
    content,
    mentions: [],
    reactions: [],
    threadId: null,
    threadReplies: [],
    timestamp: Date.now(),
    isEdited: false,
  };
}

// ---- Detect Code Blocks in Message ----
export function extractCodeBlocks(content: string): { language: string; code: string }[] {
  const codeBlockRegex = /```(\w*)\n([\s\S]*?)```/g;
  const blocks: { language: string; code: string }[] = [];
  let match;

  while ((match = codeBlockRegex.exec(content)) !== null) {
    blocks.push({
      language: match[1] || 'plaintext',
      code: match[2].trim(),
    });
  }

  return blocks;
}

// ---- Detect Sentiment ----
export function detectSentiment(content: string): 'positive' | 'negative' | 'neutral' {
  const positiveWords = ['좋아', '잘했어', '완벽', '깔끔', 'LGTM', '승인', '동의', '좋은', '훌륭', '✅', '👍', '🎉', '✨'];
  const negativeWords = ['버그', '에러', '문제', '잘못', '틀렸', '위험', '❌', '🚨', '⚠️', '실패', '깨짐'];

  const lowerContent = content.toLowerCase();
  const positiveCount = positiveWords.filter(w => lowerContent.includes(w.toLowerCase())).length;
  const negativeCount = negativeWords.filter(w => lowerContent.includes(w.toLowerCase())).length;

  if (positiveCount > negativeCount) return 'positive';
  if (negativeCount > positiveCount) return 'negative';
  return 'neutral';
}

// ---- Calculate Message Importance ----
export function calculateImportance(message: ChatMessage): number {
  let score = 0;

  // Mentions increase importance
  score += message.mentions.length * 10;

  // Code blocks increase importance
  if (message.codeBlock) score += 20;

  // File references increase importance
  if (message.fileRef) score += 15;

  // Review messages are important
  if (message.type === 'review') score += 25;

  // Error messages are very important
  if (message.type === 'error') score += 30;

  // Reactions indicate importance
  score += message.reactions.reduce((sum, r) => sum + r.count, 0) * 5;

  // Longer messages tend to be more important
  score += Math.min(message.content.length / 50, 10);

  return Math.min(score, 100);
}

// ---- Format Timestamp ----
export function formatTimestamp(timestamp: number): string {
  const now = Date.now();
  const diff = now - timestamp;

  if (diff < 60000) return 'just now';
  if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
  if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
  if (diff < 604800000) return `${Math.floor(diff / 86400000)}d ago`;

  return new Date(timestamp).toLocaleDateString('ko-KR', {
    month: 'short',
    day: 'numeric',
  });
}

// ---- Truncate Text ----
export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength - 3) + '...';
}

// ---- Generate Agent Color Gradient ----
export function getAgentGradient(color: string): string {
  return `linear-gradient(135deg, ${color}20, ${color}05)`;
}

// ---- Role Display Names ----
export const ROLE_DISPLAY_NAMES: Record<AgentRole, string> = {
  architect: '아키텍트',
  frontend: '프론트엔드',
  backend: '백엔드',
  reviewer: '리뷰어',
  human: '사용자',
};

// ---- Role Descriptions ----
export const ROLE_DESCRIPTIONS: Record<AgentRole, string> = {
  architect: '시스템 설계, 파일 구조 결정, 기술 스택 선택을 담당합니다.',
  frontend: 'UI 컴포넌트, 스타일링, 사용자 인터랙션을 담당합니다.',
  backend: 'API, 데이터 로직, 서버 사이드 개발을 담당합니다.',
  reviewer: '코드 리뷰, 버그 탐지, 품질 관리를 담당합니다.',
  human: '실시간 피드백, 방향 수정, 의사결정을 담당합니다.',
};
