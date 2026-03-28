// ============================================================
// OGENTI IDE - Agents API Route
// ============================================================

import { NextResponse } from 'next/server';

const agents = [
  {
    id: 'agent-architect',
    name: 'Aria',
    role: 'architect',
    avatar: '🏛️',
    color: '#f97316',
    status: 'online',
    personality: 'Strategic thinker, big-picture focused, loves clean architecture.',
    expertise: ['system design', 'architecture patterns', 'tech stack decisions', 'scalability'],
  },
  {
    id: 'agent-frontend',
    name: 'Felix',
    role: 'frontend',
    avatar: '🎨',
    color: '#3b82f6',
    status: 'online',
    personality: 'Creative, detail-oriented, passionate about UX.',
    expertise: ['React', 'CSS', 'TypeScript', 'animations', 'responsive design'],
  },
  {
    id: 'agent-backend',
    name: 'Blake',
    role: 'backend',
    avatar: '⚙️',
    color: '#10b981',
    status: 'online',
    personality: 'Pragmatic, efficiency-focused, loves optimization.',
    expertise: ['Node.js', 'APIs', 'databases', 'authentication', 'server optimization'],
  },
  {
    id: 'agent-reviewer',
    name: 'Ruby',
    role: 'reviewer',
    avatar: '🔍',
    color: '#ef4444',
    status: 'online',
    personality: 'Meticulous, quality-obsessed, finds bugs others miss.',
    expertise: ['code review', 'testing', 'security', 'performance', 'best practices'],
  },
];

export async function GET() {
  return NextResponse.json({
    success: true,
    data: agents,
    timestamp: Date.now(),
  });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { agentId, action, data } = body;

    const agent = agents.find(a => a.id === agentId);
    if (!agent) {
      return NextResponse.json(
        { success: false, error: 'Agent not found' },
        { status: 404 }
      );
    }

    switch (action) {
      case 'updateStatus':
        agent.status = data.status;
        break;
      case 'assignTask':
        // Handle task assignment
        break;
      default:
        return NextResponse.json(
          { success: false, error: 'Unknown action' },
          { status: 400 }
        );
    }

    return NextResponse.json({
      success: true,
      data: agent,
      timestamp: Date.now(),
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: 'Invalid request body' },
      { status: 400 }
    );
  }
}
