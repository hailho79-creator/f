// ============================================================
// OGENTI IDE - Contributions API Route
// ============================================================

import { NextResponse } from 'next/server';

interface ContributionStats {
  agentId: string;
  agentName: string;
  agentRole: string;
  linesWritten: number;
  filesModified: number;
  reviewsDone: number;
  bugsFound: number;
  suggestionsAccepted: number;
  messagesCount: number;
  productivityScore: number;
  recentActivity: {
    type: string;
    description: string;
    timestamp: number;
  }[];
}

const contributionStore: Map<string, ContributionStats> = new Map();

// Initialize with default data
const defaultContributions: ContributionStats[] = [
  {
    agentId: 'agent-architect',
    agentName: 'Aria',
    agentRole: 'architect',
    linesWritten: 0,
    filesModified: 0,
    reviewsDone: 0,
    bugsFound: 0,
    suggestionsAccepted: 0,
    messagesCount: 0,
    productivityScore: 0,
    recentActivity: [],
  },
  {
    agentId: 'agent-frontend',
    agentName: 'Felix',
    agentRole: 'frontend',
    linesWritten: 0,
    filesModified: 0,
    reviewsDone: 0,
    bugsFound: 0,
    suggestionsAccepted: 0,
    messagesCount: 0,
    productivityScore: 0,
    recentActivity: [],
  },
  {
    agentId: 'agent-backend',
    agentName: 'Blake',
    agentRole: 'backend',
    linesWritten: 0,
    filesModified: 0,
    reviewsDone: 0,
    bugsFound: 0,
    suggestionsAccepted: 0,
    messagesCount: 0,
    productivityScore: 0,
    recentActivity: [],
  },
  {
    agentId: 'agent-reviewer',
    agentName: 'Ruby',
    agentRole: 'reviewer',
    linesWritten: 0,
    filesModified: 0,
    reviewsDone: 0,
    bugsFound: 0,
    suggestionsAccepted: 0,
    messagesCount: 0,
    productivityScore: 0,
    recentActivity: [],
  },
];

defaultContributions.forEach(c => contributionStore.set(c.agentId, c));

export async function GET() {
  const contributions = Array.from(contributionStore.values());

  // Calculate rankings
  const ranked = contributions
    .map(c => ({
      ...c,
      productivityScore: Math.round(
        c.linesWritten * 0.3 +
        c.filesModified * 5 +
        c.reviewsDone * 10 +
        c.bugsFound * 15 +
        c.suggestionsAccepted * 8
      ),
    }))
    .sort((a, b) => b.productivityScore - a.productivityScore);

  const totalStats = {
    totalLines: contributions.reduce((sum, c) => sum + c.linesWritten, 0),
    totalFiles: contributions.reduce((sum, c) => sum + c.filesModified, 0),
    totalReviews: contributions.reduce((sum, c) => sum + c.reviewsDone, 0),
    totalBugs: contributions.reduce((sum, c) => sum + c.bugsFound, 0),
    totalMessages: contributions.reduce((sum, c) => sum + c.messagesCount, 0),
  };

  return NextResponse.json({
    success: true,
    data: {
      rankings: ranked,
      totalStats,
      topContributor: ranked[0] || null,
    },
    timestamp: Date.now(),
  });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { agentId, updates, activity } = body;

    const contribution = contributionStore.get(agentId);
    if (!contribution) {
      return NextResponse.json(
        { success: false, error: 'Agent not found' },
        { status: 404 }
      );
    }

    // Update stats
    if (updates) {
      Object.keys(updates).forEach(key => {
        if (key in contribution) {
          (contribution as any)[key] += updates[key];
        }
      });
    }

    // Add activity
    if (activity) {
      contribution.recentActivity.unshift({
        type: activity.type,
        description: activity.description,
        timestamp: Date.now(),
      });
      // Keep only last 50 activities
      contribution.recentActivity = contribution.recentActivity.slice(0, 50);
    }

    // Recalculate productivity score
    contribution.productivityScore = Math.round(
      contribution.linesWritten * 0.3 +
      contribution.filesModified * 5 +
      contribution.reviewsDone * 10 +
      contribution.bugsFound * 15 +
      contribution.suggestionsAccepted * 8
    );

    return NextResponse.json({
      success: true,
      data: contribution,
      timestamp: Date.now(),
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: 'Invalid request body' },
      { status: 400 }
    );
  }
}
