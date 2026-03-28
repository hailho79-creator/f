'use client';
// ============================================================
// OGENTI IDE - AI Prompt Builder
// Allows users to craft detailed prompts for the AI team
// ============================================================

import React, { useState, useCallback, useMemo } from 'react';
import { useIDEStore } from '@/store/useIDEStore';
import { DEFAULT_AGENTS } from '@/lib/agents';
import { getAllFiles } from '@/lib/virtualFS';
import { ChatMessage, AgentRole } from '@/types';

// ---- Prompt Templates ----
interface PromptTemplate {
  id: string;
  name: string;
  description: string;
  category: string;
  template: string;
  targetAgents: AgentRole[];
}

const PROMPT_TEMPLATES: PromptTemplate[] = [
  {
    id: 'feature-request',
    name: 'Feature Request',
    description: 'Request a new feature implementation',
    category: 'Development',
    template: '새로운 기능을 구현해주세요:\n\n기능명: {feature_name}\n설명: {description}\n\n요구사항:\n- {requirement_1}\n- {requirement_2}\n\n참고 파일: {file_reference}',
    targetAgents: ['architect', 'frontend', 'backend'],
  },
  {
    id: 'bug-report',
    name: 'Bug Report',
    description: 'Report a bug for the team to fix',
    category: 'Development',
    template: '버그를 발견했습니다:\n\n파일: {file_path}\n라인: {line_number}\n\n현상: {bug_description}\n예상 동작: {expected_behavior}\n실제 동작: {actual_behavior}\n\n재현 방법:\n1. {step_1}\n2. {step_2}',
    targetAgents: ['frontend', 'backend', 'reviewer'],
  },
  {
    id: 'code-review',
    name: 'Code Review Request',
    description: 'Request a code review from the reviewer',
    category: 'Review',
    template: '@ruby 코드 리뷰 부탁해:\n\n파일: {file_path}\n변경 내용: {change_description}\n\n특히 봐줬으면 하는 부분:\n- {focus_area_1}\n- {focus_area_2}',
    targetAgents: ['reviewer'],
  },
  {
    id: 'architecture-decision',
    name: 'Architecture Decision',
    description: 'Propose an architecture decision for discussion',
    category: 'Architecture',
    template: '@aria 아키텍처 결정이 필요해:\n\n주제: {topic}\n\n옵션 A: {option_a}\n장점: {pros_a}\n단점: {cons_a}\n\n옵션 B: {option_b}\n장점: {pros_b}\n단점: {cons_b}\n\n의견 부탁해.',
    targetAgents: ['architect'],
  },
  {
    id: 'refactor-request',
    name: 'Refactoring Request',
    description: 'Request code refactoring',
    category: 'Development',
    template: '리팩토링이 필요한 부분이 있어:\n\n파일: {file_path}\n현재 문제: {current_issue}\n\n개선 방향:\n- {improvement_1}\n- {improvement_2}\n\n@architect 구조적으로 어떻게 생각해?',
    targetAgents: ['architect', 'frontend', 'backend'],
  },
  {
    id: 'performance-check',
    name: 'Performance Check',
    description: 'Request performance analysis',
    category: 'Review',
    template: '@ruby 성능 분석 부탁해:\n\n대상: {target}\n현재 성능: {current_performance}\n목표 성능: {target_performance}\n\n의심되는 병목:\n- {bottleneck_1}\n- {bottleneck_2}',
    targetAgents: ['reviewer', 'backend'],
  },
  {
    id: 'ui-feedback',
    name: 'UI/UX Feedback',
    description: 'Provide UI/UX feedback',
    category: 'Design',
    template: '@felix UI 피드백:\n\n컴포넌트: {component_name}\n\n좋은 점:\n- {positive_1}\n\n개선 필요:\n- {improvement_1}\n- {improvement_2}\n\n참고: {reference}',
    targetAgents: ['frontend'],
  },
  {
    id: 'api-design',
    name: 'API Design',
    description: 'Design a new API endpoint',
    category: 'Architecture',
    template: '@blake 새 API 엔드포인트 설계 부탁해:\n\n엔드포인트: {method} {path}\n설명: {description}\n\n요청 바디:\n{request_body}\n\n응답:\n{response_body}\n\n인증: {auth_required}',
    targetAgents: ['backend', 'architect'],
  },
];

// ---- Template Card ----
function TemplateCard({ template, onSelect }: { template: PromptTemplate; onSelect: (template: PromptTemplate) => void }) {
  const targetAgents = DEFAULT_AGENTS.filter(a => template.targetAgents.includes(a.role));

  return (
    <button
      onClick={() => onSelect(template)}
      className="w-full text-left p-3 rounded-lg border border-gray-700/30 bg-gray-800/10 hover:bg-gray-800/30 hover:border-gray-600/50 transition-all"
    >
      <div className="flex items-center justify-between mb-1">
        <span className="text-xs font-medium text-gray-200">{template.name}</span>
        <span className="text-[9px] text-gray-600 bg-gray-800 px-1.5 py-0.5 rounded">{template.category}</span>
      </div>
      <p className="text-[11px] text-gray-500 mb-2">{template.description}</p>
      <div className="flex items-center gap-1">
        {targetAgents.map(agent => (
          <span
            key={agent.id}
            className="text-[10px] px-1.5 py-0.5 rounded-full"
            style={{ backgroundColor: `${agent.color}15`, color: agent.color, border: `1px solid ${agent.color}30` }}
          >
            {agent.avatar} {agent.name}
          </span>
        ))}
      </div>
    </button>
  );
}

// ---- File Selector ----
function FileSelector({ onSelect }: { onSelect: (path: string) => void }) {
  const { files } = useIDEStore();
  const allFiles = useMemo(() => getAllFiles(files).filter(f => f.type === 'file'), [files]);
  const [search, setSearch] = useState('');

  const filtered = allFiles.filter(f =>
    f.name.toLowerCase().includes(search.toLowerCase()) ||
    f.path.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="border border-gray-700/50 rounded-lg overflow-hidden bg-gray-800/20 max-h-[200px]">
      <input
        type="text"
        value={search}
        onChange={e => setSearch(e.target.value)}
        placeholder="Search files..."
        className="w-full bg-transparent border-b border-gray-700/50 px-3 py-1.5 text-xs text-gray-300 placeholder-gray-600 focus:outline-none"
      />
      <div className="overflow-y-auto max-h-[160px]">
        {filtered.map(file => (
          <button
            key={file.id}
            onClick={() => onSelect(file.path)}
            className="w-full text-left px-3 py-1.5 text-xs text-gray-400 hover:bg-gray-700/30 hover:text-gray-200 transition-colors font-mono"
          >
            {file.path}
          </button>
        ))}
      </div>
    </div>
  );
}

// ---- Agent Selector ----
function AgentSelector({ selected, onChange }: {
  selected: string[];
  onChange: (selected: string[]) => void;
}) {
  const toggleAgent = (agentId: string) => {
    if (selected.includes(agentId)) {
      onChange(selected.filter(id => id !== agentId));
    } else {
      onChange([...selected, agentId]);
    }
  };

  return (
    <div className="flex gap-2 flex-wrap">
      {DEFAULT_AGENTS.map(agent => {
        const isSelected = selected.includes(agent.id);
        return (
          <button
            key={agent.id}
            onClick={() => toggleAgent(agent.id)}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs transition-all ${
              isSelected
                ? 'border-2'
                : 'border border-gray-700/50 text-gray-500 hover:text-gray-300'
            }`}
            style={isSelected ? {
              borderColor: `${agent.color}60`,
              backgroundColor: `${agent.color}10`,
              color: agent.color,
            } : {}}
          >
            <span>{agent.avatar}</span>
            <span>{agent.name}</span>
          </button>
        );
      })}
    </div>
  );
}

// ---- Priority Selector ----
function PrioritySelector({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const priorities = [
    { id: 'low', label: 'Low', color: 'text-gray-400 border-gray-600' },
    { id: 'medium', label: 'Medium', color: 'text-blue-400 border-blue-500/30' },
    { id: 'high', label: 'High', color: 'text-amber-400 border-amber-500/30' },
    { id: 'urgent', label: 'Urgent', color: 'text-red-400 border-red-500/30' },
  ];

  return (
    <div className="flex gap-2">
      {priorities.map(p => (
        <button
          key={p.id}
          onClick={() => onChange(p.id)}
          className={`px-3 py-1 rounded-lg text-xs border transition-all ${
            value === p.id
              ? `${p.color} bg-gray-800/50`
              : 'text-gray-600 border-gray-800 hover:border-gray-700'
          }`}
        >
          {p.label}
        </button>
      ))}
    </div>
  );
}

// ---- Main AI Prompt Builder ----
export function AIPromptBuilder({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const { addMessage } = useIDEStore();
  const [step, setStep] = useState<'templates' | 'compose'>('templates');
  const [selectedTemplate, setSelectedTemplate] = useState<PromptTemplate | null>(null);
  const [prompt, setPrompt] = useState('');
  const [targetAgents, setTargetAgents] = useState<string[]>([]);
  const [priority, setPriority] = useState('medium');
  const [showFileSelector, setShowFileSelector] = useState(false);
  const [category, setCategory] = useState<string>('all');

  const categories = useMemo(() => {
    const cats = new Set(PROMPT_TEMPLATES.map(t => t.category));
    return ['all', ...Array.from(cats)];
  }, []);

  const filteredTemplates = useMemo(() => {
    if (category === 'all') return PROMPT_TEMPLATES;
    return PROMPT_TEMPLATES.filter(t => t.category === category);
  }, [category]);

  const handleSelectTemplate = useCallback((template: PromptTemplate) => {
    setSelectedTemplate(template);
    setPrompt(template.template);
    setTargetAgents(
      DEFAULT_AGENTS
        .filter(a => template.targetAgents.includes(a.role))
        .map(a => a.id)
    );
    setStep('compose');
  }, []);

  const handleInsertFile = useCallback((path: string) => {
    setPrompt(prev => prev + `\n#${path}`);
    setShowFileSelector(false);
  }, []);

  const handleSend = useCallback(() => {
    if (!prompt.trim()) return;

    const mentions = targetAgents;
    const mentionStr = targetAgents
      .map(id => {
        const agent = DEFAULT_AGENTS.find(a => a.id === id);
        return agent ? `@${agent.name.toLowerCase()}` : '';
      })
      .filter(Boolean)
      .join(' ');

    const fullContent = mentionStr ? `${mentionStr} ${prompt}` : prompt;

    const message: ChatMessage = {
      id: `msg-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      agentId: 'human',
      agentName: 'You',
      agentRole: 'human',
      agentColor: '#8b5cf6',
      type: 'text',
      content: fullContent,
      mentions,
      reactions: [],
      threadId: null,
      threadReplies: [],
      timestamp: Date.now(),
      isEdited: false,
    };

    addMessage(message);
    setPrompt('');
    setTargetAgents([]);
    setStep('templates');
    onClose();
  }, [prompt, targetAgents, addMessage, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50" onClick={onClose}>
      <div
        className="bg-[#161b22] border border-gray-700 rounded-xl shadow-2xl w-[600px] max-h-[80vh] overflow-hidden flex flex-col"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-800">
          <div>
            <h2 className="text-lg font-bold text-gray-200">AI Prompt Builder</h2>
            <p className="text-xs text-gray-500">Craft detailed instructions for your AI team</p>
          </div>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-200">✕</button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {step === 'templates' && (
            <div>
              {/* Category Filter */}
              <div className="flex gap-1 mb-4 flex-wrap">
                {categories.map(cat => (
                  <button
                    key={cat}
                    onClick={() => setCategory(cat)}
                    className={`text-[10px] px-2.5 py-1 rounded-full transition-colors ${
                      category === cat
                        ? 'bg-blue-600/20 text-blue-400 border border-blue-500/30'
                        : 'text-gray-500 hover:text-gray-300 border border-gray-700/30'
                    }`}
                  >
                    {cat === 'all' ? 'All' : cat}
                  </button>
                ))}
              </div>

              {/* Templates Grid */}
              <div className="grid grid-cols-2 gap-3">
                {filteredTemplates.map(template => (
                  <TemplateCard
                    key={template.id}
                    template={template}
                    onSelect={handleSelectTemplate}
                  />
                ))}
              </div>

              {/* Custom Prompt */}
              <div className="mt-4 text-center">
                <button
                  onClick={() => setStep('compose')}
                  className="text-xs text-blue-400 hover:text-blue-300 transition-colors"
                >
                  Or write a custom prompt →
                </button>
              </div>
            </div>
          )}

          {step === 'compose' && (
            <div className="space-y-4">
              {/* Back Button */}
              <button
                onClick={() => setStep('templates')}
                className="text-xs text-gray-500 hover:text-gray-300 transition-colors"
              >
                ← Back to templates
              </button>

              {/* Template Name */}
              {selectedTemplate && (
                <div className="flex items-center gap-2 text-xs">
                  <span className="text-gray-500">Template:</span>
                  <span className="text-blue-400">{selectedTemplate.name}</span>
                </div>
              )}

              {/* Target Agents */}
              <div>
                <label className="text-xs text-gray-400 mb-2 block">Target Agents</label>
                <AgentSelector selected={targetAgents} onChange={setTargetAgents} />
              </div>

              {/* Priority */}
              <div>
                <label className="text-xs text-gray-400 mb-2 block">Priority</label>
                <PrioritySelector value={priority} onChange={setPriority} />
              </div>

              {/* Prompt Text */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs text-gray-400">Message</label>
                  <button
                    onClick={() => setShowFileSelector(!showFileSelector)}
                    className="text-[10px] text-blue-400 hover:text-blue-300"
                  >
                    + Attach File
                  </button>
                </div>
                <textarea
                  value={prompt}
                  onChange={e => setPrompt(e.target.value)}
                  placeholder="Write your message to the AI team..."
                  className="w-full bg-gray-800/50 border border-gray-700/50 rounded-lg px-4 py-3 text-sm text-gray-200 placeholder-gray-600 focus:outline-none focus:border-blue-500/50 resize-none min-h-[200px] font-mono"
                />
              </div>

              {/* File Selector */}
              {showFileSelector && (
                <FileSelector onSelect={handleInsertFile} />
              )}

              {/* Preview */}
              <div>
                <label className="text-xs text-gray-400 mb-2 block">Preview</label>
                <div className="bg-gray-800/30 border border-gray-700/30 rounded-lg p-3 text-xs text-gray-400 whitespace-pre-wrap max-h-[100px] overflow-y-auto">
                  {targetAgents.map(id => {
                    const agent = DEFAULT_AGENTS.find(a => a.id === id);
                    return agent ? `@${agent.name.toLowerCase()} ` : '';
                  }).join('')}
                  {prompt || '(empty)'}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        {step === 'compose' && (
          <div className="flex items-center justify-between px-6 py-4 border-t border-gray-800">
            <div className="text-[10px] text-gray-600">
              {prompt.length} characters | {targetAgents.length} agents targeted
            </div>
            <div className="flex gap-2">
              <button
                onClick={onClose}
                className="px-4 py-2 text-xs text-gray-400 hover:text-gray-200 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSend}
                disabled={!prompt.trim()}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-700 disabled:text-gray-500 text-white rounded-lg text-xs font-medium transition-colors"
              >
                Send to Team
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
