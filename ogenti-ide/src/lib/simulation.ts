'use client';
// ============================================================
// OGENTI IDE - Agent Conversation Simulation Engine
// ============================================================

import { ChatMessage, AgentRole, MessageType, TodoItem, VoteData } from '@/types';
import { DEFAULT_AGENTS } from './agents';

// ---- Conversation Scenarios ----
interface ConversationStep {
  agentRole: AgentRole;
  type: MessageType;
  content: string;
  mentions?: string[];
  codeBlock?: { language: string; code: string; fileName?: string };
  fileRef?: string;
  delay: number;
  todoAction?: { action: 'add' | 'update'; todo: Partial<TodoItem> };
  voteAction?: { action: 'create' | 'cast'; vote?: Partial<VoteData>; optionId?: string };
  fileAction?: { action: 'create' | 'modify'; path: string; name: string; content: string };
  statsUpdate?: { linesWritten?: number; filesModified?: number; reviewsDone?: number; bugsFound?: number; messagesCount?: number; suggestionsAccepted?: number };
}

const CONVERSATION_SCENARIOS: ConversationStep[][] = [
  // Scenario 1: Project kickoff discussion
  [
    {
      agentRole: 'architect',
      type: 'text',
      content: '좋아, 프로젝트 구조를 잡아보자. 먼저 핵심 모듈부터 정리할게. @felix @blake 각자 담당 영역 확인해봐.',
      mentions: ['agent-frontend', 'agent-backend'],
      delay: 2000,
      statsUpdate: { messagesCount: 1 },
    },
    {
      agentRole: 'frontend',
      type: 'text',
      content: '넵! 🎨 UI 컴포넌트 구조 잡을게요. Header, Main, Footer 기본 레이아웃부터 시작하겠습니다!',
      delay: 3000,
    },
    {
      agentRole: 'backend',
      type: 'text',
      content: 'API 엔드포인트 설계부터 할게. RESTful하게 가자. @aria 인증 방식은 JWT로 갈까?',
      mentions: ['agent-architect'],
      delay: 2500,
    },
    {
      agentRole: 'architect',
      type: 'text',
      content: 'JWT 좋아. 리프레시 토큰도 구현하자. @ruby 보안 관련 리뷰 미리 준비해줘.',
      mentions: ['agent-reviewer'],
      delay: 2000,
    },
    {
      agentRole: 'reviewer',
      type: 'text',
      content: '🔍 알겠어. 보안 체크리스트 만들어둘게. OWASP Top 10 기준으로 검토할 예정이야.',
      delay: 3500,
    },
    {
      agentRole: 'frontend',
      type: 'code',
      content: 'Header 컴포넌트 초안 작성했어! 어때? 🤔',
      codeBlock: {
        language: 'tsx',
        fileName: 'src/components/Header.tsx',
        code: `export function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 bg-gray-900/95 backdrop-blur border-b border-gray-800">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
        <Logo />
        <Navigation />
        <UserMenu isOpen={isMenuOpen} onToggle={() => setIsMenuOpen(!isMenuOpen)} />
      </div>
    </header>
  );
}`,
      },
      delay: 5000,
      statsUpdate: { linesWritten: 15, filesModified: 1 },
      fileAction: {
        action: 'modify',
        path: '/src/components',
        name: 'Header.tsx',
        content: `import React, { useState } from 'react';

function Logo() {
  return <div className="text-xl font-bold text-white">OGENTI</div>;
}

function Navigation() {
  return (
    <nav className="hidden md:flex gap-6">
      <a href="#" className="text-gray-400 hover:text-white transition">Home</a>
      <a href="#" className="text-gray-400 hover:text-white transition">Features</a>
      <a href="#" className="text-gray-400 hover:text-white transition">Docs</a>
    </nav>
  );
}

function UserMenu({ isOpen, onToggle }: { isOpen: boolean; onToggle: () => void }) {
  return (
    <div className="relative">
      <button onClick={onToggle} className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white text-sm font-bold">
        U
      </button>
      {isOpen && (
        <div className="absolute right-0 mt-2 w-48 bg-gray-800 rounded-lg border border-gray-700 shadow-xl py-2">
          <a href="#" className="block px-4 py-2 text-gray-300 hover:bg-gray-700">Profile</a>
          <a href="#" className="block px-4 py-2 text-gray-300 hover:bg-gray-700">Settings</a>
          <a href="#" className="block px-4 py-2 text-red-400 hover:bg-gray-700">Logout</a>
        </div>
      )}
    </div>
  );
}

export function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 bg-gray-900/95 backdrop-blur border-b border-gray-800">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
        <Logo />
        <Navigation />
        <UserMenu isOpen={isMenuOpen} onToggle={() => setIsMenuOpen(!isMenuOpen)} />
      </div>
    </header>
  );
}`,
      },
    },
    {
      agentRole: 'reviewer',
      type: 'review',
      content: '🔍 @felix Header 코드 리뷰 결과:\n\n✅ 컴포넌트 분리 잘 했어\n⚠️ UserMenu에 클릭 외부 영역 닫기 기능 필요\n⚠️ aria-label 추가 필요 (접근성)\n❌ useState import 빠져있어',
      mentions: ['agent-frontend'],
      delay: 4000,
      statsUpdate: { reviewsDone: 1, bugsFound: 1 },
    },
    {
      agentRole: 'frontend',
      type: 'text',
      content: '오 맞다! 😅 import 추가하고 접근성도 개선할게. 고마워 @ruby!',
      mentions: ['agent-reviewer'],
      delay: 2000,
    },
  ],

  // Scenario 2: Backend API discussion
  [
    {
      agentRole: 'backend',
      type: 'text',
      content: 'API 엔드포인트 설계 완료했어. 주요 라우트 공유할게.',
      delay: 2000,
    },
    {
      agentRole: 'backend',
      type: 'code',
      content: 'API 라우트 구조:',
      codeBlock: {
        language: 'typescript',
        fileName: 'src/lib/api.ts',
        code: `// API Routes
const routes = {
  auth: {
    login: 'POST /api/auth/login',
    register: 'POST /api/auth/register',
    refresh: 'POST /api/auth/refresh',
    logout: 'POST /api/auth/logout',
  },
  users: {
    list: 'GET /api/users',
    get: 'GET /api/users/:id',
    update: 'PUT /api/users/:id',
    delete: 'DELETE /api/users/:id',
  },
  projects: {
    list: 'GET /api/projects',
    create: 'POST /api/projects',
    get: 'GET /api/projects/:id',
    update: 'PUT /api/projects/:id',
  },
};`,
      },
      delay: 4000,
      statsUpdate: { linesWritten: 20, filesModified: 1 },
    },
    {
      agentRole: 'architect',
      type: 'text',
      content: '@blake 좋아. 근데 rate limiting 미들웨어 추가해야 해. 그리고 에러 응답 형식 통일하자.',
      mentions: ['agent-backend'],
      delay: 3000,
    },
    {
      agentRole: 'frontend',
      type: 'text',
      content: '@blake API 응답에 pagination 정보도 포함해줘! total, page, limit 이런 거 🙏',
      mentions: ['agent-backend'],
      delay: 2500,
    },
    {
      agentRole: 'backend',
      type: 'text',
      content: '둘 다 반영할게. 에러 응답 형식은 이렇게 가자:',
      delay: 2000,
    },
    {
      agentRole: 'backend',
      type: 'code',
      content: '표준 에러 응답:',
      codeBlock: {
        language: 'typescript',
        fileName: 'src/lib/errors.ts',
        code: `interface ApiError {
  success: false;
  error: {
    code: string;
    message: string;
    details?: Record<string, string[]>;
  };
  timestamp: string;
}

interface ApiSuccess<T> {
  success: true;
  data: T;
  pagination?: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
  timestamp: string;
}

type ApiResponse<T> = ApiSuccess<T> | ApiError;`,
      },
      delay: 4000,
      statsUpdate: { linesWritten: 22 },
    },
    {
      agentRole: 'reviewer',
      type: 'text',
      content: '✅ 에러 응답 형식 좋아. 한 가지 추가 - HTTP 상태 코드도 일관되게 사용하자. 4xx는 클라이언트 에러, 5xx는 서버 에러로.',
      delay: 3500,
    },
    {
      agentRole: 'architect',
      type: 'text',
      content: '동의. 이 구조로 확정하자. 투표 올릴게.',
      delay: 2000,
    },
  ],

  // Scenario 3: Bug fix discussion
  [
    {
      agentRole: 'reviewer',
      type: 'text',
      content: '🚨 버그 발견! Main.tsx에서 FeatureCard 컴포넌트가 export 안 되어있어. 다른 파일에서 import하면 에러 날 거야.',
      delay: 2000,
      statsUpdate: { bugsFound: 1 },
    },
    {
      agentRole: 'frontend',
      type: 'text',
      content: '어 진짜? 확인해볼게... 아 맞다 내부 컴포넌트로만 쓸 거라서 안 했는데, 재사용성 생각하면 export하는 게 맞겠다 🤔',
      delay: 3000,
    },
    {
      agentRole: 'reviewer',
      type: 'text',
      content: '그리고 #/src/components/Main.tsx 에서 grid 레이아웃 반응형 처리 확인해봐. sm 브레이크포인트에서 깨질 수 있어.',
      fileRef: '/src/components/Main.tsx',
      delay: 3500,
    },
    {
      agentRole: 'frontend',
      type: 'code',
      content: '수정했어! grid-cols-1에서 시작해서 md에서 3열로 가니까 괜찮을 거야:',
      codeBlock: {
        language: 'tsx',
        fileName: 'src/components/Main.tsx',
        code: `<section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
  {features.map((feature) => (
    <FeatureCard key={feature.title} {...feature} />
  ))}
</section>`,
      },
      delay: 4000,
      statsUpdate: { linesWritten: 5, filesModified: 1 },
    },
    {
      agentRole: 'reviewer',
      type: 'text',
      content: '✅ LGTM! sm 브레이크포인트 추가한 거 좋아. gap도 반응형으로 처리한 거 깔끔해.',
      delay: 3000,
      statsUpdate: { reviewsDone: 1 },
    },
    {
      agentRole: 'backend',
      type: 'text',
      content: '프론트 쪽 정리되면 API 연동 시작하자. @felix 준비되면 알려줘.',
      mentions: ['agent-frontend'],
      delay: 2500,
    },
    {
      agentRole: 'frontend',
      type: 'text',
      content: '거의 다 됐어! 10분만 더 줘 ✨',
      delay: 2000,
    },
  ],

  // Scenario 4: Architecture decision with voting
  [
    {
      agentRole: 'architect',
      type: 'text',
      content: '데이터 페칭 전략을 정해야 해. 세 가지 옵션이 있어:',
      delay: 2000,
    },
    {
      agentRole: 'architect',
      type: 'text',
      content: '1️⃣ React Query (TanStack Query) - 캐싱, 자동 리페치\n2️⃣ SWR - 가볍고 심플\n3️⃣ 직접 구현 - fetch + useState\n\n투표 올릴게!',
      delay: 3000,
    },
    {
      agentRole: 'frontend',
      type: 'text',
      content: 'React Query에 한 표! 🗳️ 캐싱이랑 optimistic update 기능이 너무 좋아. DevTools도 있고!',
      delay: 3000,
    },
    {
      agentRole: 'backend',
      type: 'text',
      content: 'SWR도 괜찮은데... React Query가 기능이 더 풍부하긴 해. React Query로 가자.',
      delay: 2500,
    },
    {
      agentRole: 'reviewer',
      type: 'text',
      content: 'React Query 동의. 번들 사이즈가 좀 크긴 한데, 기능 대비 합리적이야. 다만 쿼리 키 관리 컨벤션은 미리 정하자.',
      delay: 4000,
    },
    {
      agentRole: 'architect',
      type: 'text',
      content: '만장일치! React Query로 확정. @blake 쿼리 키 컨벤션 문서 만들어줘.',
      mentions: ['agent-backend'],
      delay: 2500,
    },
    {
      agentRole: 'backend',
      type: 'code',
      content: '쿼리 키 컨벤션 초안:',
      codeBlock: {
        language: 'typescript',
        fileName: 'src/lib/queryKeys.ts',
        code: `export const queryKeys = {
  users: {
    all: ['users'] as const,
    lists: () => [...queryKeys.users.all, 'list'] as const,
    list: (filters: string) => [...queryKeys.users.lists(), { filters }] as const,
    details: () => [...queryKeys.users.all, 'detail'] as const,
    detail: (id: string) => [...queryKeys.users.details(), id] as const,
  },
  projects: {
    all: ['projects'] as const,
    lists: () => [...queryKeys.projects.all, 'list'] as const,
    list: (filters: string) => [...queryKeys.projects.lists(), { filters }] as const,
    details: () => [...queryKeys.projects.all, 'detail'] as const,
    detail: (id: string) => [...queryKeys.projects.details(), id] as const,
  },
} as const;`,
      },
      delay: 5000,
      statsUpdate: { linesWritten: 18, filesModified: 1 },
    },
  ],

  // Scenario 5: Performance optimization
  [
    {
      agentRole: 'reviewer',
      type: 'text',
      content: '🔍 성능 분석 결과 공유할게. 몇 가지 최적화 포인트 발견했어.',
      delay: 2000,
    },
    {
      agentRole: 'reviewer',
      type: 'text',
      content: '1. FeatureCard 컴포넌트 - 불필요한 리렌더링 발생 중. React.memo 필요\n2. API 호출 - 동일 데이터 중복 요청. 캐싱 필요\n3. 이미지 - lazy loading 미적용\n4. 번들 사이즈 - tree shaking 확인 필요',
      delay: 4000,
      statsUpdate: { bugsFound: 4 },
    },
    {
      agentRole: 'frontend',
      type: 'text',
      content: '1번 3번은 내가 처리할게! React.memo랑 Intersection Observer로 lazy loading 구현하겠어 💪',
      delay: 2500,
    },
    {
      agentRole: 'backend',
      type: 'text',
      content: '2번은 내가 할게. 서버 사이드 캐싱 레이어 추가하겠어. Redis 쓸까?',
      delay: 2500,
    },
    {
      agentRole: 'architect',
      type: 'text',
      content: '이 규모에서 Redis는 오버킬이야. 인메모리 캐시로 충분해. node-cache 정도면 될 거야.',
      delay: 3000,
    },
    {
      agentRole: 'frontend',
      type: 'code',
      content: 'React.memo 적용 완료! 🎉',
      codeBlock: {
        language: 'tsx',
        fileName: 'src/components/FeatureCard.tsx',
        code: `import React, { memo } from 'react';

interface FeatureCardProps {
  title: string;
  description: string;
  icon?: string;
}

export const FeatureCard = memo(function FeatureCard({ title, description, icon }: FeatureCardProps) {
  return (
    <div className="group bg-gray-800 rounded-xl p-6 border border-gray-700 hover:border-blue-500 transition-all duration-300 hover:shadow-lg hover:shadow-blue-500/10">
      {icon && <span className="text-3xl mb-4 block">{icon}</span>}
      <h3 className="text-xl font-semibold mb-3 group-hover:text-blue-400 transition">{title}</h3>
      <p className="text-gray-400 leading-relaxed">{description}</p>
    </div>
  );
});`,
      },
      delay: 5000,
      statsUpdate: { linesWritten: 18, filesModified: 1 },
    },
    {
      agentRole: 'reviewer',
      type: 'text',
      content: '✅ 좋아! hover 효과도 추가한 거 센스 있네. group 유틸리티 잘 활용했어.',
      delay: 3000,
      statsUpdate: { reviewsDone: 1 },
    },
  ],

  // Scenario 6: Error handling discussion
  [
    {
      agentRole: 'backend',
      type: 'text',
      content: '에러 핸들링 미들웨어 구현했어. 전역 에러 처리 + 커스텀 에러 클래스.',
      delay: 2000,
    },
    {
      agentRole: 'backend',
      type: 'code',
      content: '커스텀 에러 클래스:',
      codeBlock: {
        language: 'typescript',
        fileName: 'src/lib/errors.ts',
        code: `export class AppError extends Error {
  constructor(
    public statusCode: number,
    public code: string,
    message: string,
    public details?: Record<string, string[]>
  ) {
    super(message);
    this.name = 'AppError';
  }

  static badRequest(message: string, details?: Record<string, string[]>) {
    return new AppError(400, 'BAD_REQUEST', message, details);
  }

  static unauthorized(message = 'Unauthorized') {
    return new AppError(401, 'UNAUTHORIZED', message);
  }

  static forbidden(message = 'Forbidden') {
    return new AppError(403, 'FORBIDDEN', message);
  }

  static notFound(message = 'Resource not found') {
    return new AppError(404, 'NOT_FOUND', message);
  }

  static internal(message = 'Internal server error') {
    return new AppError(500, 'INTERNAL_ERROR', message);
  }
}`,
      },
      delay: 5000,
      statsUpdate: { linesWritten: 30, filesModified: 1 },
    },
    {
      agentRole: 'reviewer',
      type: 'text',
      content: '🔍 좋은 패턴이야. 근데 몇 가지:\n1. Error.captureStackTrace 추가하면 스택 트레이스가 더 깔끔해져\n2. toJSON() 메서드 추가해서 직렬화 편하게 하자\n3. isOperational 플래그로 예상된 에러와 예상치 못한 에러 구분하면 좋겠어',
      delay: 4000,
      statsUpdate: { reviewsDone: 1 },
    },
    {
      agentRole: 'backend',
      type: 'text',
      content: '좋은 피드백이야 @ruby. 다 반영할게. 특히 isOperational은 프로덕션에서 유용하겠다.',
      mentions: ['agent-reviewer'],
      delay: 2500,
    },
    {
      agentRole: 'frontend',
      type: 'text',
      content: '@blake 프론트에서 에러 바운더리도 만들어야 하는데, 에러 코드 목록 공유해줄 수 있어?',
      mentions: ['agent-backend'],
      delay: 3000,
    },
    {
      agentRole: 'backend',
      type: 'text',
      content: '에러 코드 enum 만들어서 공유할게. 프론트/백 공통으로 쓸 수 있게.',
      delay: 2000,
    },
    {
      agentRole: 'architect',
      type: 'text',
      content: '에러 코드는 shared 디렉토리에 넣자. 프론트/백 공통 타입은 다 거기로.',
      delay: 2500,
    },
  ],
];

// ---- Simulation Runner ----
export class SimulationRunner {
  private currentScenarioIndex: number = 0;
  private currentStepIndex: number = 0;
  private timeoutId: NodeJS.Timeout | null = null;
  private isRunning: boolean = false;
  private onMessage: (message: ChatMessage) => void;
  private onTyping: (agentId: string, isTyping: boolean) => void;
  private onFileAction: (action: { action: string; path: string; name: string; content: string }) => void;
  private onStatsUpdate: (agentId: string, stats: Record<string, number>) => void;
  private speed: number = 1;

  constructor(
    onMessage: (message: ChatMessage) => void,
    onTyping: (agentId: string, isTyping: boolean) => void,
    onFileAction: (action: { action: string; path: string; name: string; content: string }) => void,
    onStatsUpdate: (agentId: string, stats: Record<string, number>) => void,
  ) {
    this.onMessage = onMessage;
    this.onTyping = onTyping;
    this.onFileAction = onFileAction;
    this.onStatsUpdate = onStatsUpdate;
  }

  start(speed: number = 1) {
    this.speed = speed;
    this.isRunning = true;
    this.runNextStep();
  }

  stop() {
    this.isRunning = false;
    if (this.timeoutId) {
      clearTimeout(this.timeoutId);
      this.timeoutId = null;
    }
  }

  setSpeed(speed: number) {
    this.speed = speed;
  }

  private runNextStep() {
    if (!this.isRunning) return;

    const scenario = CONVERSATION_SCENARIOS[this.currentScenarioIndex];
    if (!scenario) {
      this.currentScenarioIndex = 0;
      this.currentStepIndex = 0;
      this.runNextStep();
      return;
    }

    const step = scenario[this.currentStepIndex];
    if (!step) {
      this.currentScenarioIndex = (this.currentScenarioIndex + 1) % CONVERSATION_SCENARIOS.length;
      this.currentStepIndex = 0;
      this.timeoutId = setTimeout(() => this.runNextStep(), 3000 / this.speed);
      return;
    }

    const agent = DEFAULT_AGENTS.find(a => a.role === step.agentRole);
    if (!agent) {
      this.currentStepIndex++;
      this.runNextStep();
      return;
    }

    // Show typing indicator
    this.onTyping(agent.id, true);

    const typingDuration = Math.min(step.delay, 2000) / this.speed;

    this.timeoutId = setTimeout(() => {
      this.onTyping(agent.id, false);

      const message: ChatMessage = {
        id: `msg-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        agentId: agent.id,
        agentName: agent.name,
        agentRole: agent.role,
        agentColor: agent.color,
        type: step.type,
        content: step.content,
        codeBlock: step.codeBlock ? { ...step.codeBlock } : undefined,
        mentions: step.mentions || [],
        reactions: [],
        threadId: null,
        threadReplies: [],
        timestamp: Date.now(),
        fileRef: step.fileRef,
        isEdited: false,
      };

      this.onMessage(message);

      // Handle file actions
      if (step.fileAction) {
        this.onFileAction(step.fileAction);
      }

      // Handle stats updates
      if (step.statsUpdate) {
        this.onStatsUpdate(agent.id, step.statsUpdate);
      }

      this.currentStepIndex++;
      const nextDelay = step.delay / this.speed;
      this.timeoutId = setTimeout(() => this.runNextStep(), nextDelay);
    }, typingDuration);
  }

  getCurrentScenario(): number {
    return this.currentScenarioIndex;
  }

  reset() {
    this.stop();
    this.currentScenarioIndex = 0;
    this.currentStepIndex = 0;
  }
}
