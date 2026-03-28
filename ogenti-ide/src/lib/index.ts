// ============================================================
// OGENTI IDE - Library Exports
// ============================================================

export { DEFAULT_AGENTS, AgentSimulator, agentSimulator } from './agents';
export { SimulationRunner } from './simulation';
export {
  createDefaultProject,
  findFileByPath,
  findFileById,
  getAllFiles,
  updateFileContent,
  addFileToDirectory,
  deleteFile,
  getFileIcon,
} from './virtualFS';
export {
  parseMessage,
  extractMentions,
  extractFileRefs,
  processTodoCommand,
  processVoteCommand,
  getHelpMessage,
  createSystemMessage,
  extractCodeBlocks,
  detectSentiment,
  calculateImportance,
  formatTimestamp,
  truncateText,
  getAgentGradient,
  ROLE_DISPLAY_NAMES,
  ROLE_DESCRIPTIONS,
} from './messageParser';
export {
  calculateTeamAnalytics,
  calculateAgentAnalytics,
  calculateProjectMetrics,
  generateDailyReport,
  analyzeTrend,
  detectAnomalies,
} from './analytics';
