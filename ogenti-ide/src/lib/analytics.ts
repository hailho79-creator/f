// ============================================================
// OGENTI IDE - Analytics & Metrics Engine
// ============================================================

import { Agent, ChatMessage, TodoItem, VoteData, ContributionData, AgentRole } from '@/types';
import { DEFAULT_AGENTS } from './agents';

// ---- Analytics Types ----
export interface TeamAnalytics {
  overallProductivity: number;
  communicationScore: number;
  codeQualityScore: number;
  collaborationIndex: number;
  velocityTrend: 'increasing' | 'stable' | 'decreasing';
  topContributor: string | null;
  bottlenecks: string[];
  recommendations: string[];
}

export interface AgentAnalytics {
  agentId: string;
  productivityScore: number;
  communicationFrequency: number;
  codeOutputRate: number;
  reviewThoroughness: number;
  responseTime: number;
  collaborationScore: number;
  strengths: string[];
  improvements: string[];
}

export interface ProjectMetrics {
  totalFiles: number;
  totalLines: number;
  totalMessages: number;
  totalTodos: number;
  completedTodos: number;
  activeVotes: number;
  avgResponseTime: number;
  codeChurn: number;
  bugRate: number;
  testCoverage: number;
}

// ---- Calculate Team Analytics ----
export function calculateTeamAnalytics(
  agents: Agent[],
  messages: ChatMessage[],
  todos: TodoItem[],
  votes: VoteData[],
): TeamAnalytics {
  const totalMessages = messages.length;
  const totalTodos = todos.length;
  const completedTodos = todos.filter(t => t.status === 'done').length;

  // Communication score based on message frequency and mentions
  const mentionCount = messages.reduce((sum, m) => sum + m.mentions.length, 0);
  const communicationScore = Math.min(100, Math.round(
    (totalMessages * 2 + mentionCount * 5) / Math.max(agents.length, 1)
  ));

  // Code quality based on reviews and bug findings
  const totalReviews = agents.reduce((sum, a) => sum + a.stats.reviewsDone, 0);
  const totalBugs = agents.reduce((sum, a) => sum + a.stats.bugsFound, 0);
  const codeQualityScore = Math.min(100, Math.round(
    80 + totalReviews * 3 - totalBugs * 2
  ));

  // Collaboration index based on cross-agent interactions
  const crossInteractions = messages.filter(m => m.mentions.length > 0).length;
  const collaborationIndex = Math.min(100, Math.round(
    (crossInteractions / Math.max(totalMessages, 1)) * 200
  ));

  // Overall productivity
  const totalLines = agents.reduce((sum, a) => sum + a.stats.linesWritten, 0);
  const overallProductivity = Math.min(100, Math.round(
    (totalLines * 0.1 + completedTodos * 10 + totalReviews * 5) / Math.max(agents.length, 1)
  ));

  // Velocity trend
  const recentMessages = messages.filter(m => Date.now() - m.timestamp < 1800000);
  const olderMessages = messages.filter(m =>
    Date.now() - m.timestamp >= 1800000 && Date.now() - m.timestamp < 3600000
  );
  const velocityTrend = recentMessages.length > olderMessages.length * 1.2
    ? 'increasing'
    : recentMessages.length < olderMessages.length * 0.8
    ? 'decreasing'
    : 'stable';

  // Top contributor
  const sortedAgents = [...agents].sort((a, b) => {
    const scoreA = a.stats.linesWritten + a.stats.filesModified * 5 + a.stats.reviewsDone * 10;
    const scoreB = b.stats.linesWritten + b.stats.filesModified * 5 + b.stats.reviewsDone * 10;
    return scoreB - scoreA;
  });
  const topContributor = sortedAgents[0]?.name || null;

  // Bottlenecks
  const bottlenecks: string[] = [];
  const blockedTodos = todos.filter(t => t.status === 'blocked');
  if (blockedTodos.length > 0) {
    bottlenecks.push(`${blockedTodos.length} blocked tasks need attention`);
  }
  const pendingTodos = todos.filter(t => t.status === 'pending');
  if (pendingTodos.length > completedTodos) {
    bottlenecks.push('More pending tasks than completed - consider prioritizing');
  }
  const activeVotes = votes.filter(v => v.status === 'active');
  if (activeVotes.length > 2) {
    bottlenecks.push('Multiple open votes - decisions needed');
  }

  // Recommendations
  const recommendations: string[] = [];
  if (communicationScore < 50) {
    recommendations.push('Increase cross-agent communication for better collaboration');
  }
  if (totalReviews === 0) {
    recommendations.push('Start code reviews to improve code quality');
  }
  if (completedTodos === 0 && totalTodos > 0) {
    recommendations.push('Focus on completing existing tasks before adding new ones');
  }
  if (collaborationIndex < 30) {
    recommendations.push('Encourage agents to mention each other more for better teamwork');
  }

  return {
    overallProductivity,
    communicationScore,
    codeQualityScore,
    collaborationIndex,
    velocityTrend,
    topContributor,
    bottlenecks,
    recommendations,
  };
}

// ---- Calculate Agent Analytics ----
export function calculateAgentAnalytics(
  agent: Agent,
  messages: ChatMessage[],
  allAgents: Agent[],
): AgentAnalytics {
  const agentMessages = messages.filter(m => m.agentId === agent.id);
  const mentionedIn = messages.filter(m => m.mentions.includes(agent.id));

  const productivityScore = Math.min(100, Math.round(
    agent.stats.linesWritten * 0.3 +
    agent.stats.filesModified * 5 +
    agent.stats.reviewsDone * 10 +
    agent.stats.bugsFound * 15 +
    agent.stats.suggestionsAccepted * 8
  ) / 10);

  const communicationFrequency = agentMessages.length;

  const codeOutputRate = agent.stats.linesWritten / Math.max(1, agentMessages.length);

  const reviewThoroughness = agent.stats.bugsFound > 0
    ? Math.min(100, agent.stats.bugsFound * 20)
    : 0;

  const responseTime = agent.stats.avgResponseTime;

  // Collaboration score based on mentions given and received
  const mentionsGiven = agentMessages.reduce((sum, m) => sum + m.mentions.length, 0);
  const mentionsReceived = mentionedIn.length;
  const collaborationScore = Math.min(100, (mentionsGiven + mentionsReceived) * 10);

  // Strengths
  const strengths: string[] = [];
  if (agent.stats.linesWritten > 50) strengths.push('High code output');
  if (agent.stats.reviewsDone > 3) strengths.push('Active reviewer');
  if (agent.stats.bugsFound > 2) strengths.push('Good at finding bugs');
  if (communicationFrequency > 10) strengths.push('Active communicator');
  if (collaborationScore > 50) strengths.push('Strong collaborator');

  // Improvements
  const improvements: string[] = [];
  if (agent.stats.linesWritten === 0) improvements.push('Start writing code');
  if (agent.stats.reviewsDone === 0) improvements.push('Participate in code reviews');
  if (communicationFrequency < 3) improvements.push('Communicate more with the team');
  if (collaborationScore < 20) improvements.push('Collaborate more with other agents');

  return {
    agentId: agent.id,
    productivityScore,
    communicationFrequency,
    codeOutputRate,
    reviewThoroughness,
    responseTime,
    collaborationScore,
    strengths,
    improvements,
  };
}

// ---- Calculate Project Metrics ----
export function calculateProjectMetrics(
  agents: Agent[],
  messages: ChatMessage[],
  todos: TodoItem[],
  votes: VoteData[],
  fileCount: number,
  totalLines: number,
): ProjectMetrics {
  return {
    totalFiles: fileCount,
    totalLines,
    totalMessages: messages.length,
    totalTodos: todos.length,
    completedTodos: todos.filter(t => t.status === 'done').length,
    activeVotes: votes.filter(v => v.status === 'active').length,
    avgResponseTime: agents.reduce((sum, a) => sum + a.stats.avgResponseTime, 0) / Math.max(agents.length, 1),
    codeChurn: agents.reduce((sum, a) => sum + a.stats.linesWritten, 0) * 0.1,
    bugRate: agents.reduce((sum, a) => sum + a.stats.bugsFound, 0) / Math.max(totalLines / 100, 1),
    testCoverage: 87.3, // Simulated
  };
}

// ---- Generate Daily Report ----
export function generateDailyReport(
  agents: Agent[],
  messages: ChatMessage[],
  todos: TodoItem[],
): string {
  const totalLines = agents.reduce((sum, a) => sum + a.stats.linesWritten, 0);
  const totalReviews = agents.reduce((sum, a) => sum + a.stats.reviewsDone, 0);
  const totalBugs = agents.reduce((sum, a) => sum + a.stats.bugsFound, 0);
  const completedTodos = todos.filter(t => t.status === 'done').length;

  const report = `
📊 **Daily Report - ${new Date().toLocaleDateString('ko-KR')}**

**Team Summary:**
- Total Lines Written: ${totalLines}
- Code Reviews: ${totalReviews}
- Bugs Found & Fixed: ${totalBugs}
- Tasks Completed: ${completedTodos}/${todos.length}
- Messages Exchanged: ${messages.length}

**Agent Performance:**
${agents.map(a => `- ${a.avatar} ${a.name}: ${a.stats.linesWritten} lines, ${a.stats.reviewsDone} reviews`).join('\n')}

**Top Performer:** ${agents.sort((a, b) =>
    (b.stats.linesWritten + b.stats.reviewsDone * 10) -
    (a.stats.linesWritten + a.stats.reviewsDone * 10)
  )[0]?.name || 'N/A'}
  `.trim();

  return report;
}

// ---- Trend Analysis ----
export function analyzeTrend(dataPoints: number[]): {
  direction: 'up' | 'down' | 'stable';
  percentage: number;
  average: number;
} {
  if (dataPoints.length < 2) {
    return { direction: 'stable', percentage: 0, average: dataPoints[0] || 0 };
  }

  const average = dataPoints.reduce((sum, v) => sum + v, 0) / dataPoints.length;
  const firstHalf = dataPoints.slice(0, Math.floor(dataPoints.length / 2));
  const secondHalf = dataPoints.slice(Math.floor(dataPoints.length / 2));

  const firstAvg = firstHalf.reduce((sum, v) => sum + v, 0) / firstHalf.length;
  const secondAvg = secondHalf.reduce((sum, v) => sum + v, 0) / secondHalf.length;

  const change = firstAvg > 0 ? ((secondAvg - firstAvg) / firstAvg) * 100 : 0;

  return {
    direction: change > 5 ? 'up' : change < -5 ? 'down' : 'stable',
    percentage: Math.abs(Math.round(change)),
    average: Math.round(average),
  };
}

// ---- Anomaly Detection ----
export function detectAnomalies(dataPoints: number[]): number[] {
  if (dataPoints.length < 3) return [];

  const mean = dataPoints.reduce((sum, v) => sum + v, 0) / dataPoints.length;
  const stdDev = Math.sqrt(
    dataPoints.reduce((sum, v) => sum + Math.pow(v - mean, 2), 0) / dataPoints.length
  );

  const threshold = 2; // 2 standard deviations
  return dataPoints
    .map((v, i) => ({ value: v, index: i }))
    .filter(({ value }) => Math.abs(value - mean) > threshold * stdDev)
    .map(({ index }) => index);
}
