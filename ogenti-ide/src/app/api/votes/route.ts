// ============================================================
// OGENTI IDE - Votes API Route
// ============================================================

import { NextResponse } from 'next/server';

interface VoteOptionData {
  id: string;
  text: string;
  votes: string[];
}

interface VoteDataStore {
  id: string;
  question: string;
  options: VoteOptionData[];
  createdBy: string;
  status: 'active' | 'closed';
  createdAt: number;
  expiresAt: number | null;
}

const voteStore: Map<string, VoteDataStore> = new Map();

// Initialize with default votes
const defaultVotes: VoteDataStore[] = [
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
];

defaultVotes.forEach(vote => voteStore.set(vote.id, vote));

export async function GET() {
  const votes = Array.from(voteStore.values());
  return NextResponse.json({
    success: true,
    data: votes,
    count: votes.length,
    activeCount: votes.filter(v => v.status === 'active').length,
    timestamp: Date.now(),
  });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { action, voteId, data } = body;

    switch (action) {
      case 'create': {
        const newVote: VoteDataStore = {
          id: `vote-${Date.now()}`,
          question: data.question,
          options: data.options.map((text: string, i: number) => ({
            id: `opt-${Date.now()}-${i}`,
            text,
            votes: [],
          })),
          createdBy: data.createdBy || 'human',
          status: 'active',
          createdAt: Date.now(),
          expiresAt: data.expiresAt || null,
        };
        voteStore.set(newVote.id, newVote);
        return NextResponse.json({ success: true, data: newVote }, { status: 201 });
      }

      case 'cast': {
        const vote = voteStore.get(voteId);
        if (!vote) {
          return NextResponse.json(
            { success: false, error: 'Vote not found' },
            { status: 404 }
          );
        }
        if (vote.status !== 'active') {
          return NextResponse.json(
            { success: false, error: 'Vote is closed' },
            { status: 400 }
          );
        }

        const { optionId, agentId } = data;
        // Remove previous vote from this agent
        vote.options.forEach(opt => {
          opt.votes = opt.votes.filter(id => id !== agentId);
        });
        // Add new vote
        const option = vote.options.find(opt => opt.id === optionId);
        if (option) {
          option.votes.push(agentId);
        }

        return NextResponse.json({ success: true, data: vote });
      }

      case 'close': {
        const vote = voteStore.get(voteId);
        if (!vote) {
          return NextResponse.json(
            { success: false, error: 'Vote not found' },
            { status: 404 }
          );
        }
        vote.status = 'closed';
        return NextResponse.json({ success: true, data: vote });
      }

      default:
        return NextResponse.json(
          { success: false, error: 'Unknown action' },
          { status: 400 }
        );
    }
  } catch (error) {
    return NextResponse.json(
      { success: false, error: 'Invalid request body' },
      { status: 400 }
    );
  }
}
