// ============================================================
// OGENTI IDE - AI Agent Definitions & Simulation Engine
// ============================================================

import { Agent, AgentRole, AgentStats, ChatMessage, TodoItem, VoteData } from '@/types';

// ---- Default Agent Configurations ----
export const DEFAULT_AGENTS: Agent[] = [
  {
    id: 'agent-architect',
    name: 'Aria',
    role: 'architect',
    avatar: '🏛️',
    color: '#f97316',
    status: 'online',
    personality: 'Strategic thinker, big-picture focused, loves clean architecture. Speaks formally but clearly.',
    expertise: ['system design', 'architecture patterns', 'tech stack decisions', 'scalability', 'file structure'],
    currentTask: null,
    stats: createDefaultStats(),
  },
  {
    id: 'agent-frontend',
    name: 'Felix',
    role: 'frontend',
    avatar: '🎨',
    color: '#3b82f6',
    status: 'online',
    personality: 'Creative, detail-oriented, passionate about UX. Uses casual language and emoji occasionally.',
    expertise: ['React', 'CSS', 'TypeScript', 'animations', 'responsive design', 'accessibility'],
    currentTask: null,
    stats: createDefaultStats(),
  },
  {
    id: 'agent-backend',
    name: 'Blake',
    role: 'backend',
    avatar: '⚙️',
    color: '#10b981',
    status: 'online',
    personality: 'Pragmatic, efficiency-focused, loves optimization. Direct and concise communication style.',
    expertise: ['Node.js', 'APIs', 'databases', 'authentication', 'server optimization', 'error handling'],
    currentTask: null,
    stats: createDefaultStats(),
  },
  {
    id: 'agent-reviewer',
    name: 'Ruby',
    role: 'reviewer',
    avatar: '🔍',
    color: '#ef4444',
    status: 'online',
    personality: 'Meticulous, quality-obsessed, finds bugs others miss. Constructive but firm in feedback.',
    expertise: ['code review', 'testing', 'security', 'performance', 'best practices', 'bug detection'],
    currentTask: null,
    stats: createDefaultStats(),
  },
];

function createDefaultStats(): AgentStats {
  return {
    linesWritten: 0,
    filesModified: 0,
    reviewsDone: 0,
    bugsFound: 0,
    suggestionsAccepted: 0,
    messagesCount: 0,
    avgResponseTime: 0,
    productivityScore: 0,
  };
}

// ---- Agent Response Templates ----
interface ConversationContext {
  recentMessages: ChatMessage[];
  currentFiles: string[];
  activeTodos: TodoItem[];
  activeVotes: VoteData[];
  humanMessage?: string;
}

// Simulated conversation patterns for each agent
const ARCHITECT_RESPONSES = {
  planning: [
    "프로젝트 구조를 분석해봤어. 먼저 핵심 모듈부터 설계하자.",
    "이 기능은 모듈화해서 구현하는 게 좋겠어. 의존성을 최소화하자.",
    "아키텍처 관점에서 보면, 이 부분은 분리하는 게 맞아.",
    "확장성을 고려하면 이 패턴이 적합해. 나중에 스케일링할 때 문제없을 거야.",
  ],
  review: [
    "전체적인 구조는 괜찮은데, 이 부분의 의존성이 좀 걱정돼.",
    "SOLID 원칙에 맞게 리팩토링하면 더 깔끔해질 거야.",
    "이 모듈 간의 결합도가 높아. 인터페이스를 통해 분리하자.",
  ],
  fileCreate: [
    "새 모듈 구조를 만들었어. @frontend @backend 각자 담당 파일 확인해봐.",
    "디렉토리 구조를 정리했어. 이 구조로 가면 유지보수가 편할 거야.",
  ],
  collaboration: [
    "@frontend 이 컴포넌트 구조 어때? 의견 줘봐.",
    "@backend API 엔드포인트 설계 검토 좀 해줘.",
    "@reviewer 이 아키텍처 결정에 대해 리뷰 부탁해.",
  ],
};

const FRONTEND_RESPONSES = {
  coding: [
    "UI 컴포넌트 작업 시작할게! 🎨 반응형으로 만들 거야.",
    "이 부분 애니메이션 넣으면 UX가 훨씬 좋아질 것 같아 ✨",
    "컴포넌트 분리해서 재사용성 높였어. 깔끔하지? 😎",
    "다크 테마 적용 완료! 눈이 편안해졌을 거야 🌙",
  ],
  review: [
    "이 CSS 좀 정리하면 좋겠어. 중복되는 스타일이 있어.",
    "접근성 고려해서 aria-label 추가하는 게 좋겠어.",
    "이 레이아웃 모바일에서 깨질 수 있어. 미디어 쿼리 추가하자.",
  ],
  collaboration: [
    "@backend 이 API 응답 형식으로 주면 프론트에서 처리하기 편해!",
    "@architect 이 컴포넌트 구조 괜찮을까? 좀 복잡해진 것 같아서 😅",
    "@reviewer 이 부분 리뷰 좀 부탁! 특히 성능 쪽으로 봐줘 🙏",
  ],
  error: [
    "어 이거 타입 에러 나는데? 🤔 확인해볼게.",
    "렌더링 이슈 발견! useEffect 의존성 배열 문제인 것 같아.",
  ],
};

const BACKEND_RESPONSES = {
  coding: [
    "API 엔드포인트 구현 완료. 에러 핸들링도 추가했어.",
    "데이터베이스 쿼리 최적화했어. 응답 시간 50% 줄었어.",
    "인증 미들웨어 추가했어. 보안 강화됐어.",
    "캐싱 레이어 구현했어. 반복 요청 처리 속도 개선됨.",
  ],
  review: [
    "이 쿼리 N+1 문제 있어. 조인으로 바꾸자.",
    "에러 핸들링이 빠져있어. try-catch 추가해야 해.",
    "이 엔드포인트 rate limiting 없으면 위험해.",
  ],
  collaboration: [
    "@frontend 이 API 스펙대로 요청 보내면 돼. 문서 업데이트했어.",
    "@architect 이 데이터 모델 구조 확인 좀. 정규화 수준이 적절한지.",
    "@reviewer 보안 관련 코드 리뷰 부탁. 특히 인증 부분.",
  ],
  error: [
    "서버 에러 잡았어. null 체크 빠져있었어.",
    "메모리 릭 발견. 이벤트 리스너 정리 안 되고 있었어.",
  ],
};

const REVIEWER_RESPONSES = {
  review: [
    "코드 리뷰 완료. 전반적으로 괜찮은데 몇 가지 개선점이 있어.",
    "🔍 버그 발견! 이 조건문에서 edge case 처리가 안 돼있어.",
    "보안 취약점 발견. 입력값 검증이 필요해.",
    "성능 이슈 발견. 이 루프 O(n²)인데 O(n)으로 줄일 수 있어.",
    "타입 안전성 문제. any 타입 사용 줄이고 제네릭 활용하자.",
  ],
  approval: [
    "✅ LGTM! 깔끔하게 잘 짰어.",
    "✅ 승인! 테스트 커버리지도 좋고 코드 품질 훌륭해.",
    "✅ 이 변경사항 승인. 좋은 리팩토링이야.",
  ],
  suggestion: [
    "이 부분 디자인 패턴 적용하면 더 깔끔해질 거야.",
    "테스트 케이스 추가하면 좋겠어. 특히 에러 케이스.",
    "주석 좀 더 추가하면 유지보수할 때 편할 거야.",
  ],
  collaboration: [
    "@frontend 이 컴포넌트 메모이제이션 필요해. 불필요한 리렌더링 발생 중.",
    "@backend 이 API 응답에 에러 코드 표준화 필요해.",
    "@architect 이 모듈 간 순환 의존성 있어. 구조 재검토 필요.",
  ],
};

// ---- Agent Simulation Engine ----
export class AgentSimulator {
  private agents: Agent[];
  private messageQueue: ChatMessage[];
  private isRunning: boolean;

  constructor(agents: Agent[]) {
    this.agents = agents;
    this.messageQueue = [];
    this.isRunning = false;
  }

  getRandomResponse(responses: string[]): string {
    return responses[Math.floor(Math.random() * responses.length)];
  }

  getAgentResponses(role: AgentRole): Record<string, string[]> {
    switch (role) {
      case 'architect': return ARCHITECT_RESPONSES;
      case 'frontend': return FRONTEND_RESPONSES;
      case 'backend': return BACKEND_RESPONSES;
      case 'reviewer': return REVIEWER_RESPONSES;
      default: return {};
    }
  }

  generateResponse(agent: Agent, _context: ConversationContext): string {
    const responses = this.getAgentResponses(agent.role);
    const categories = Object.keys(responses);
    const category = categories[Math.floor(Math.random() * categories.length)];
    return this.getRandomResponse(responses[category] || ['작업 중...']);
  }

  generateCodeBlock(agent: Agent): { language: string; code: string; fileName: string } | null {
    if (agent.role === 'reviewer') return null;

    const codeSnippets: Record<string, { language: string; code: string; fileName: string }[]> = {
      architect: [
        {
          language: 'typescript',
          fileName: 'src/types/config.ts',
          code: `export interface AppConfig {
  apiUrl: string;
  wsUrl: string;
  maxAgents: number;
  enableLogging: boolean;
  theme: 'dark' | 'light';
}

export const defaultConfig: AppConfig = {
  apiUrl: '/api',
  wsUrl: 'ws://localhost:3001',
  maxAgents: 5,
  enableLogging: true,
  theme: 'dark',
};`,
        },
        {
          language: 'typescript',
          fileName: 'src/lib/eventBus.ts',
          code: `type EventHandler = (...args: any[]) => void;

class EventBus {
  private handlers: Map<string, EventHandler[]> = new Map();

  on(event: string, handler: EventHandler): void {
    const existing = this.handlers.get(event) || [];
    existing.push(handler);
    this.handlers.set(event, existing);
  }

  emit(event: string, ...args: any[]): void {
    const handlers = this.handlers.get(event) || [];
    handlers.forEach(h => h(...args));
  }

  off(event: string, handler: EventHandler): void {
    const existing = this.handlers.get(event) || [];
    this.handlers.set(event, existing.filter(h => h !== handler));
  }
}

export const eventBus = new EventBus();`,
        },
      ],
      frontend: [
        {
          language: 'tsx',
          fileName: 'src/components/Button.tsx',
          code: `interface ButtonProps {
  variant?: 'primary' | 'secondary' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  children: React.ReactNode;
  onClick?: () => void;
  disabled?: boolean;
}

export function Button({ variant = 'primary', size = 'md', children, onClick, disabled }: ButtonProps) {
  const baseClasses = 'rounded-lg font-medium transition-all duration-200';
  const variants = {
    primary: 'bg-blue-600 hover:bg-blue-700 text-white',
    secondary: 'bg-gray-700 hover:bg-gray-600 text-gray-200',
    danger: 'bg-red-600 hover:bg-red-700 text-white',
  };
  const sizes = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2 text-base',
    lg: 'px-6 py-3 text-lg',
  };

  return (
    <button
      className={\`\${baseClasses} \${variants[variant]} \${sizes[size]} \${disabled ? 'opacity-50 cursor-not-allowed' : ''}\`}
      onClick={onClick}
      disabled={disabled}
    >
      {children}
    </button>
  );
}`,
        },
        {
          language: 'tsx',
          fileName: 'src/components/Modal.tsx',
          code: `import { useEffect, useRef } from 'react';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}

export function Modal({ isOpen, onClose, title, children }: ModalProps) {
  const overlayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div ref={overlayRef} className="fixed inset-0 bg-black/60 flex items-center justify-center z-50"
      onClick={(e) => e.target === overlayRef.current && onClose()}>
      <div className="bg-[#1e1e2e] rounded-xl border border-gray-700 p-6 max-w-lg w-full mx-4">
        <h2 className="text-xl font-bold text-white mb-4">{title}</h2>
        {children}
      </div>
    </div>
  );
}`,
        },
      ],
      backend: [
        {
          language: 'typescript',
          fileName: 'src/lib/api.ts',
          code: `interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  timestamp: number;
}

export async function apiRequest<T>(
  endpoint: string,
  method: 'GET' | 'POST' | 'PUT' | 'DELETE' = 'GET',
  body?: unknown
): Promise<ApiResponse<T>> {
  try {
    const response = await fetch(\`/api\${endpoint}\`, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: body ? JSON.stringify(body) : undefined,
    });

    if (!response.ok) {
      throw new Error(\`HTTP \${response.status}: \${response.statusText}\`);
    }

    const data = await response.json();
    return { success: true, data, timestamp: Date.now() };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
      timestamp: Date.now(),
    };
  }
}`,
        },
        {
          language: 'typescript',
          fileName: 'src/lib/validator.ts',
          code: `export class Validator {
  static isNonEmpty(value: string): boolean {
    return value.trim().length > 0;
  }

  static isValidEmail(email: string): boolean {
    return /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email);
  }

  static isInRange(value: number, min: number, max: number): boolean {
    return value >= min && value <= max;
  }

  static sanitizeInput(input: string): string {
    return input
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  static validateFileContent(content: string, maxSize: number = 1000000): boolean {
    return content.length <= maxSize;
  }
}`,
        },
      ],
    };

    const snippets = codeSnippets[agent.role] || [];
    if (snippets.length === 0) return null;
    return snippets[Math.floor(Math.random() * snippets.length)];
  }

  simulateTypingDelay(agent: Agent): number {
    const baseDelay = 1500;
    const roleMultiplier: Record<AgentRole, number> = {
      architect: 1.5,
      frontend: 1.0,
      backend: 1.2,
      reviewer: 1.8,
      human: 0.5,
    };
    return baseDelay * (roleMultiplier[agent.role] || 1) + Math.random() * 2000;
  }

  shouldIncludeCode(agent: Agent): boolean {
    const codeProbability: Record<AgentRole, number> = {
      architect: 0.3,
      frontend: 0.5,
      backend: 0.5,
      reviewer: 0.1,
      human: 0,
    };
    return Math.random() < (codeProbability[agent.role] || 0);
  }

  shouldMention(_agent: Agent): boolean {
    return Math.random() < 0.4;
  }

  getRandomMentionTarget(agent: Agent): string {
    const others = this.agents.filter(a => a.id !== agent.id);
    const target = others[Math.floor(Math.random() * others.length)];
    return target ? `@${target.name.toLowerCase()}` : '';
  }
}

export const agentSimulator = new AgentSimulator(DEFAULT_AGENTS);
