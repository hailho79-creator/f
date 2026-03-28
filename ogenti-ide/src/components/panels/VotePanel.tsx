'use client';
// ============================================================
// OGENTI IDE - Voting System Panel
// ============================================================

import React, { useState } from 'react';
import { useIDEStore } from '@/store/useIDEStore';
import { VoteData } from '@/types';
import { DEFAULT_AGENTS } from '@/lib/agents';

// ---- Vote Card ----
function VoteCard({ vote }: { vote: VoteData }) {
  const { castVote, closeVote } = useIDEStore();
  const creator = [...DEFAULT_AGENTS, { id: 'human', name: 'You', avatar: '👤', color: '#8b5cf6' }]
    .find(a => a.id === vote.createdBy);

  const totalVotes = vote.options.reduce((sum, opt) => sum + opt.votes.length, 0);
  const isActive = vote.status === 'active';

  const timeAgo = getTimeAgo(vote.createdAt);

  return (
    <div className={`border rounded-lg overflow-hidden transition-all ${
      isActive ? 'border-gray-700/50 bg-gray-800/20' : 'border-gray-800/30 bg-gray-900/20 opacity-70'
    }`}>
      {/* Header */}
      <div className="px-4 py-3 border-b border-gray-800/50">
        <div className="flex items-center justify-between mb-1">
          <div className="flex items-center gap-2">
            <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-medium ${
              isActive ? 'bg-green-900/50 text-green-400' : 'bg-gray-800 text-gray-500'
            }`}>
              {isActive ? 'Active' : 'Closed'}
            </span>
            <span className="text-[10px] text-gray-600">{timeAgo}</span>
          </div>
          {isActive && (
            <button
              onClick={() => closeVote(vote.id)}
              className="text-[10px] text-gray-500 hover:text-red-400 transition-colors"
            >
              Close Vote
            </button>
          )}
        </div>
        <h3 className="text-sm font-semibold text-gray-200">{vote.question}</h3>
        {creator && (
          <div className="text-[10px] text-gray-500 mt-1">
            Created by <span style={{ color: creator.color }}>{creator.name}</span>
          </div>
        )}
      </div>

      {/* Options */}
      <div className="p-3 space-y-2">
        {vote.options.map(option => {
          const percentage = totalVotes > 0 ? (option.votes.length / totalVotes) * 100 : 0;
          const isSelected = option.votes.includes('human');
          const isWinner = !isActive && option.votes.length === Math.max(...vote.options.map(o => o.votes.length));

          return (
            <div key={option.id}>
              <button
                onClick={() => isActive && castVote(vote.id, option.id, 'human')}
                disabled={!isActive}
                className={`w-full text-left rounded-lg p-2.5 transition-all relative overflow-hidden ${
                  isSelected
                    ? 'border-2 border-blue-500/50 bg-blue-500/10'
                    : isActive
                    ? 'border border-gray-700/50 hover:border-gray-600/50 bg-gray-800/20'
                    : 'border border-gray-800/30'
                }`}
              >
                {/* Progress Bar Background */}
                <div
                  className={`absolute inset-0 transition-all duration-500 ${
                    isWinner ? 'bg-green-500/10' : 'bg-gray-700/10'
                  }`}
                  style={{ width: `${percentage}%` }}
                />

                <div className="relative flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                      isSelected ? 'border-blue-500 bg-blue-500' : 'border-gray-600'
                    }`}>
                      {isSelected && <span className="text-[8px] text-white">✓</span>}
                    </span>
                    <span className={`text-sm ${isSelected ? 'text-blue-300 font-medium' : 'text-gray-300'}`}>
                      {option.text}
                    </span>
                    {isWinner && !isActive && (
                      <span className="text-[10px] text-green-400">Winner</span>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-gray-500">{option.votes.length} votes</span>
                    <span className="text-xs text-gray-600 font-mono">{percentage.toFixed(0)}%</span>
                  </div>
                </div>

                {/* Voter Avatars */}
                {option.votes.length > 0 && (
                  <div className="relative mt-1.5 flex items-center gap-1 ml-6">
                    {option.votes.slice(0, 5).map((voterId, i) => {
                      const voter = DEFAULT_AGENTS.find(a => a.id === voterId);
                      return (
                        <span
                          key={i}
                          className="text-[10px]"
                          title={voter?.name || 'You'}
                        >
                          {voter?.avatar || '👤'}
                        </span>
                      );
                    })}
                    {option.votes.length > 5 && (
                      <span className="text-[10px] text-gray-500">+{option.votes.length - 5}</span>
                    )}
                  </div>
                )}
              </button>
            </div>
          );
        })}
      </div>

      {/* Footer */}
      <div className="px-4 py-2 border-t border-gray-800/50 text-[10px] text-gray-600">
        {totalVotes} total votes
      </div>
    </div>
  );
}

// ---- New Vote Form ----
function NewVoteForm({ onClose }: { onClose: () => void }) {
  const { addVote } = useIDEStore();
  const [question, setQuestion] = useState('');
  const [options, setOptions] = useState(['', '']);

  const handleAddOption = () => {
    if (options.length < 6) {
      setOptions([...options, '']);
    }
  };

  const handleRemoveOption = (index: number) => {
    if (options.length > 2) {
      setOptions(options.filter((_, i) => i !== index));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validOptions = options.filter(o => o.trim());
    if (!question.trim() || validOptions.length < 2) return;

    const vote: VoteData = {
      id: `vote-${Date.now()}`,
      question: question.trim(),
      options: validOptions.map((text, i) => ({
        id: `opt-${Date.now()}-${i}`,
        text: text.trim(),
        votes: [],
      })),
      createdBy: 'human',
      status: 'active',
      createdAt: Date.now(),
      expiresAt: null,
    };

    addVote(vote);
    onClose();
  };

  return (
    <form onSubmit={handleSubmit} className="border border-gray-700/50 rounded-lg p-3 bg-gray-800/20 space-y-3">
      <input
        type="text"
        value={question}
        onChange={e => setQuestion(e.target.value)}
        placeholder="What should we vote on?"
        className="w-full bg-gray-800/50 border border-gray-700/50 rounded px-3 py-2 text-sm text-gray-200 placeholder-gray-600 focus:outline-none focus:border-blue-500/50"
        autoFocus
      />
      <div className="space-y-2">
        {options.map((opt, i) => (
          <div key={i} className="flex gap-2">
            <input
              type="text"
              value={opt}
              onChange={e => {
                const newOpts = [...options];
                newOpts[i] = e.target.value;
                setOptions(newOpts);
              }}
              placeholder={`Option ${i + 1}`}
              className="flex-1 bg-gray-800/50 border border-gray-700/50 rounded px-3 py-1.5 text-sm text-gray-200 placeholder-gray-600 focus:outline-none focus:border-blue-500/50"
            />
            {options.length > 2 && (
              <button
                type="button"
                onClick={() => handleRemoveOption(i)}
                className="text-gray-600 hover:text-red-400 text-xs"
              >
                ✕
              </button>
            )}
          </div>
        ))}
      </div>
      {options.length < 6 && (
        <button
          type="button"
          onClick={handleAddOption}
          className="text-xs text-blue-400 hover:text-blue-300"
        >
          + Add Option
        </button>
      )}
      <div className="flex gap-2 justify-end">
        <button type="button" onClick={onClose} className="px-3 py-1.5 text-xs text-gray-400 hover:text-gray-200">
          Cancel
        </button>
        <button type="submit" className="px-3 py-1.5 text-xs bg-blue-600 hover:bg-blue-700 text-white rounded">
          Create Vote
        </button>
      </div>
    </form>
  );
}

// ---- Main Vote Panel ----
export function VotePanel() {
  const { votes, activeView } = useIDEStore();
  const [showNewForm, setShowNewForm] = useState(false);

  if (activeView !== 'votes') return null;

  const activeVotes = votes.filter(v => v.status === 'active');
  const closedVotes = votes.filter(v => v.status === 'closed');

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="px-4 py-3 border-b border-gray-800/80">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold text-gray-200">Votes</span>
            <span className="text-[10px] bg-gray-800 text-gray-400 px-1.5 py-0.5 rounded-full">
              {activeVotes.length} active
            </span>
          </div>
          <button
            onClick={() => setShowNewForm(!showNewForm)}
            className="text-xs text-blue-400 hover:text-blue-300 transition-colors"
          >
            + New Vote
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
        {showNewForm && (
          <NewVoteForm onClose={() => setShowNewForm(false)} />
        )}

        {activeVotes.length > 0 && (
          <div>
            <div className="text-[10px] font-semibold text-gray-500 uppercase tracking-wider mb-2">Active</div>
            <div className="space-y-3">
              {activeVotes.map(vote => (
                <VoteCard key={vote.id} vote={vote} />
              ))}
            </div>
          </div>
        )}

        {closedVotes.length > 0 && (
          <div>
            <div className="text-[10px] font-semibold text-gray-500 uppercase tracking-wider mb-2 mt-4">Closed</div>
            <div className="space-y-3">
              {closedVotes.map(vote => (
                <VoteCard key={vote.id} vote={vote} />
              ))}
            </div>
          </div>
        )}

        {votes.length === 0 && (
          <div className="text-center py-8 text-gray-600 text-sm">
            No votes yet. Create one to make team decisions!
          </div>
        )}
      </div>
    </div>
  );
}

function getTimeAgo(timestamp: number): string {
  const diff = Date.now() - timestamp;
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}
