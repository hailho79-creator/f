'use client';
// ============================================================
// OGENTI IDE - AI Collaboration Chat Panel
// ============================================================

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useIDEStore } from '@/store/useIDEStore';
import { ChatMessage, AgentRole } from '@/types';
import { DEFAULT_AGENTS } from '@/lib/agents';

// ---- Agent Status Badge ----
function AgentBadge({ agentId, agentName, agentRole, agentColor, size = 'sm' }: {
  agentId: string;
  agentName: string;
  agentRole: AgentRole;
  agentColor: string;
  size?: 'sm' | 'md';
}) {
  const agent = DEFAULT_AGENTS.find(a => a.id === agentId);
  const avatar = agent?.avatar || '👤';
  const sizeClasses = size === 'sm' ? 'w-7 h-7 text-sm' : 'w-9 h-9 text-lg';

  return (
    <div className="flex items-center gap-2 flex-shrink-0">
      <div
        className={`${sizeClasses} rounded-lg flex items-center justify-center flex-shrink-0`}
        style={{ backgroundColor: `${agentColor}20`, border: `1px solid ${agentColor}40` }}
      >
        {avatar}
      </div>
    </div>
  );
}

// ---- Code Block Renderer ----
function CodeBlockRenderer({ language, code, fileName }: { language: string; code: string; fileName?: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="mt-2 rounded-lg overflow-hidden border border-gray-700/50 bg-[#0d1117]">
      <div className="flex items-center justify-between px-3 py-1.5 bg-gray-800/50 border-b border-gray-700/50">
        <div className="flex items-center gap-2">
          {fileName && <span className="text-xs text-blue-400 font-mono">{fileName}</span>}
          <span className="text-[10px] text-gray-500 uppercase">{language}</span>
        </div>
        <button
          onClick={handleCopy}
          className="text-[10px] text-gray-500 hover:text-gray-300 transition-colors px-2 py-0.5 rounded hover:bg-gray-700/50"
        >
          {copied ? '✓ Copied' : 'Copy'}
        </button>
      </div>
      <pre className="p-3 overflow-x-auto text-[12px] leading-[18px] font-mono">
        <code className="text-gray-300">{code}</code>
      </pre>
    </div>
  );
}

// ---- Reaction Bar ----
function ReactionBar({ messageId, reactions }: { messageId: string; reactions: ChatMessage['reactions'] }) {
  const { addReaction } = useIDEStore();
  const [showPicker, setShowPicker] = useState(false);
  const emojis = ['👍', '👎', '❤️', '🔥', '👀', '🎉', '🤔', '✅', '❌', '🐛'];

  return (
    <div className="flex items-center gap-1 mt-1.5 flex-wrap">
      {reactions.map((reaction, i) => (
        <button
          key={i}
          onClick={() => addReaction(messageId, reaction.emoji, 'human')}
          className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-xs border transition-colors
            ${reaction.agentIds.includes('human')
              ? 'bg-blue-500/20 border-blue-500/40 text-blue-300'
              : 'bg-gray-800/50 border-gray-700/50 text-gray-400 hover:border-gray-600'
            }`}
        >
          <span>{reaction.emoji}</span>
          <span className="text-[10px]">{reaction.count}</span>
        </button>
      ))}
      <div className="relative">
        <button
          onClick={() => setShowPicker(!showPicker)}
          className="w-6 h-6 rounded-full bg-gray-800/30 border border-gray-700/30 text-gray-600 hover:text-gray-400 hover:border-gray-600 text-xs flex items-center justify-center transition-colors"
        >
          +
        </button>
        {showPicker && (
          <div className="absolute bottom-full left-0 mb-1 bg-gray-800 border border-gray-700 rounded-lg p-2 flex gap-1 flex-wrap w-[200px] z-50 shadow-xl">
            {emojis.map(emoji => (
              <button
                key={emoji}
                onClick={() => { addReaction(messageId, emoji, 'human'); setShowPicker(false); }}
                className="w-8 h-8 flex items-center justify-center hover:bg-gray-700 rounded transition-colors text-base"
              >
                {emoji}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ---- Message Content Parser ----
function MessageContent({ content, mentions }: { content: string; mentions: string[] }) {
  const parts = content.split(/(@\w+|#[^\s]+)/g);

  return (
    <div className="text-sm text-gray-200 leading-relaxed whitespace-pre-wrap">
      {parts.map((part, i) => {
        if (part.startsWith('@')) {
          return (
            <span key={i} className="text-blue-400 bg-blue-400/10 px-1 rounded font-medium cursor-pointer hover:bg-blue-400/20">
              {part}
            </span>
          );
        }
        if (part.startsWith('#')) {
          return (
            <span key={i} className="text-emerald-400 bg-emerald-400/10 px-1 rounded font-mono text-xs cursor-pointer hover:bg-emerald-400/20">
              {part}
            </span>
          );
        }
        // Bold
        const boldParts = part.split(/(\*\*[^*]+\*\*)/g);
        return boldParts.map((bp, j) => {
          if (bp.startsWith('**') && bp.endsWith('**')) {
            return <strong key={`${i}-${j}`} className="font-semibold text-white">{bp.slice(2, -2)}</strong>;
          }
          // Inline code
          const codeParts = bp.split(/(`[^`]+`)/g);
          return codeParts.map((cp, k) => {
            if (cp.startsWith('`') && cp.endsWith('`')) {
              return (
                <code key={`${i}-${j}-${k}`} className="bg-gray-800 text-amber-300 px-1.5 py-0.5 rounded text-xs font-mono">
                  {cp.slice(1, -1)}
                </code>
              );
            }
            return <span key={`${i}-${j}-${k}`}>{cp}</span>;
          });
        });
      })}
    </div>
  );
}

// ---- Single Message Component ----
function ChatMessageItem({ message }: { message: ChatMessage }) {
  const timeStr = new Date(message.timestamp).toLocaleTimeString('ko-KR', {
    hour: '2-digit',
    minute: '2-digit',
  });

  const roleLabels: Record<AgentRole, string> = {
    architect: 'Architect',
    frontend: 'Frontend',
    backend: 'Backend',
    reviewer: 'Reviewer',
    human: 'You',
  };

  const isSystem = message.type === 'system';
  if (isSystem) {
    return (
      <div className="flex items-center gap-3 py-2 px-4">
        <div className="flex-1 h-px bg-gray-800" />
        <span className="text-[11px] text-gray-600 flex-shrink-0">{message.content}</span>
        <div className="flex-1 h-px bg-gray-800" />
      </div>
    );
  }

  return (
    <div className="group px-4 py-2.5 hover:bg-gray-800/20 transition-colors">
      <div className="flex gap-3">
        <AgentBadge
          agentId={message.agentId}
          agentName={message.agentName}
          agentRole={message.agentRole}
          agentColor={message.agentColor}
        />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-0.5">
            <span className="font-semibold text-sm" style={{ color: message.agentColor }}>
              {message.agentName}
            </span>
            <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-gray-800/80 text-gray-500 font-medium">
              {roleLabels[message.agentRole]}
            </span>
            <span className="text-[11px] text-gray-600">{timeStr}</span>
            {message.isEdited && <span className="text-[10px] text-gray-600">(edited)</span>}
          </div>

          <MessageContent content={message.content} mentions={message.mentions} />

          {message.codeBlock && (
            <CodeBlockRenderer
              language={message.codeBlock.language}
              code={message.codeBlock.code}
              fileName={message.codeBlock.fileName}
            />
          )}

          {message.fileRef && (
            <div className="mt-2 flex items-center gap-2 text-xs text-emerald-400 bg-emerald-400/5 border border-emerald-400/20 rounded-lg px-3 py-1.5">
              <span>📎</span>
              <span className="font-mono">{message.fileRef}</span>
            </div>
          )}

          <ReactionBar messageId={message.id} reactions={message.reactions} />
        </div>
      </div>
    </div>
  );
}

// ---- Typing Indicator ----
function TypingIndicator() {
  const { typingAgents, agents } = useIDEStore();

  if (typingAgents.length === 0) return null;

  const typingNames = typingAgents
    .map(id => agents.find(a => a.id === id))
    .filter(Boolean)
    .map(a => a!.name);

  return (
    <div className="px-4 py-2 text-xs text-gray-500 flex items-center gap-2">
      <div className="flex gap-1">
        <span className="w-1.5 h-1.5 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
        <span className="w-1.5 h-1.5 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
        <span className="w-1.5 h-1.5 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
      </div>
      <span>{typingNames.join(', ')} typing...</span>
    </div>
  );
}

// ---- Agent List Sidebar ----
function AgentList() {
  const { agents } = useIDEStore();

  return (
    <div className="border-b border-gray-800/80 px-3 py-2">
      <div className="text-[10px] font-semibold text-gray-500 uppercase tracking-wider mb-2">Team Members</div>
      <div className="flex gap-1.5 flex-wrap">
        {agents.map(agent => (
          <div
            key={agent.id}
            className="flex items-center gap-1.5 px-2 py-1 rounded-md bg-gray-800/30 border border-gray-800/50 hover:border-gray-700 transition-colors cursor-pointer"
            title={`${agent.name} (${agent.role}) - ${agent.status}`}
          >
            <span className="text-xs">{agent.avatar}</span>
            <span className="text-[11px] text-gray-400">{agent.name}</span>
            <span className={`w-1.5 h-1.5 rounded-full ${
              agent.status === 'online' ? 'bg-green-500' :
              agent.status === 'busy' ? 'bg-amber-500' :
              agent.status === 'idle' ? 'bg-gray-500' : 'bg-red-500'
            }`} />
          </div>
        ))}
        <div className="flex items-center gap-1.5 px-2 py-1 rounded-md bg-blue-500/10 border border-blue-500/30">
          <span className="text-xs">👤</span>
          <span className="text-[11px] text-blue-400">You</span>
          <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
        </div>
      </div>
    </div>
  );
}

// ---- Chat Input ----
function ChatInput() {
  const { addMessage, agents } = useIDEStore();
  const [input, setInput] = useState('');
  const [showMentions, setShowMentions] = useState(false);
  const [mentionFilter, setMentionFilter] = useState('');
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const handleSend = useCallback(() => {
    if (!input.trim()) return;

    const mentions = input.match(/@(\w+)/g)?.map(m => {
      const name = m.substring(1).toLowerCase();
      const agent = agents.find(a => a.name.toLowerCase() === name);
      return agent?.id || '';
    }).filter(Boolean) || [];

    const message: ChatMessage = {
      id: `msg-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      agentId: 'human',
      agentName: 'You',
      agentRole: 'human',
      agentColor: '#8b5cf6',
      type: 'text',
      content: input,
      mentions,
      reactions: [],
      threadId: null,
      threadReplies: [],
      timestamp: Date.now(),
      isEdited: false,
    };

    addMessage(message);
    setInput('');
    setShowMentions(false);
  }, [input, addMessage, agents]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
    if (e.key === '@') {
      setShowMentions(true);
      setMentionFilter('');
    }
    if (e.key === 'Escape') {
      setShowMentions(false);
    }
  }, [handleSend]);

  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    setInput(value);

    const lastAt = value.lastIndexOf('@');
    if (lastAt !== -1 && lastAt === value.length - 1) {
      setShowMentions(true);
      setMentionFilter('');
    } else if (lastAt !== -1) {
      const afterAt = value.substring(lastAt + 1);
      if (!afterAt.includes(' ')) {
        setShowMentions(true);
        setMentionFilter(afterAt.toLowerCase());
      } else {
        setShowMentions(false);
      }
    }
  }, []);

  const insertMention = useCallback((agentName: string) => {
    const lastAt = input.lastIndexOf('@');
    const newInput = input.substring(0, lastAt) + `@${agentName} `;
    setInput(newInput);
    setShowMentions(false);
    inputRef.current?.focus();
  }, [input]);

  const filteredAgents = agents.filter(a =>
    a.name.toLowerCase().includes(mentionFilter)
  );

  return (
    <div className="border-t border-gray-800/80 p-3">
      {/* Mention Autocomplete */}
      {showMentions && filteredAgents.length > 0 && (
        <div className="mb-2 bg-gray-800 border border-gray-700 rounded-lg overflow-hidden shadow-xl">
          {filteredAgents.map(agent => (
            <button
              key={agent.id}
              onClick={() => insertMention(agent.name)}
              className="w-full flex items-center gap-2 px-3 py-2 hover:bg-gray-700 transition-colors text-left"
            >
              <span>{agent.avatar}</span>
              <span className="text-sm text-gray-200">{agent.name}</span>
              <span className="text-[10px] text-gray-500">{agent.role}</span>
            </button>
          ))}
        </div>
      )}

      {/* Input Area */}
      <div className="flex gap-2">
        <div className="flex-1 relative">
          <textarea
            ref={inputRef}
            value={input}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
            placeholder="Message the team... (@ to mention, Shift+Enter for new line)"
            className="w-full bg-gray-800/50 border border-gray-700/50 rounded-lg px-3 py-2.5 text-sm text-gray-200 placeholder-gray-600 focus:outline-none focus:border-blue-500/50 resize-none min-h-[40px] max-h-[120px]"
            rows={1}
          />
        </div>
        <button
          onClick={handleSend}
          disabled={!input.trim()}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-700 disabled:text-gray-500 text-white rounded-lg text-sm font-medium transition-colors flex-shrink-0 self-end"
        >
          Send
        </button>
      </div>

      {/* Quick Actions */}
      <div className="flex gap-2 mt-2">
        <button
          onClick={() => setInput(input + '/todo ')}
          className="text-[10px] text-gray-500 hover:text-gray-300 bg-gray-800/30 px-2 py-1 rounded transition-colors"
        >
          /todo
        </button>
        <button
          onClick={() => setInput(input + '/vote ')}
          className="text-[10px] text-gray-500 hover:text-gray-300 bg-gray-800/30 px-2 py-1 rounded transition-colors"
        >
          /vote
        </button>
        <button
          onClick={() => setInput(input + '```\n\n```')}
          className="text-[10px] text-gray-500 hover:text-gray-300 bg-gray-800/30 px-2 py-1 rounded transition-colors"
        >
          Code
        </button>
      </div>
    </div>
  );
}

// ---- Main Chat Panel ----
export function ChatPanel() {
  const { messages, activeView } = useIDEStore();
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  if (activeView !== 'chat') return null;

  return (
    <div className="h-full flex flex-col">
      <AgentList />

      {/* Messages */}
      <div className="flex-1 overflow-y-auto">
        {messages.length === 0 ? (
          <div className="flex items-center justify-center h-full text-center px-6">
            <div>
              <div className="text-4xl mb-4 opacity-30">💬</div>
              <div className="text-gray-500 text-sm mb-2">No messages yet</div>
              <div className="text-gray-600 text-xs">
                Start the simulation or send a message to begin the AI collaboration!
              </div>
            </div>
          </div>
        ) : (
          <>
            {messages.map(msg => (
              <ChatMessageItem key={msg.id} message={msg} />
            ))}
            <TypingIndicator />
            <div ref={messagesEndRef} />
          </>
        )}
      </div>

      <ChatInput />
    </div>
  );
}
