'use client';
// ============================================================
// OGENTI IDE - Welcome / Onboarding Screen
// ============================================================

import React, { useState, useEffect } from 'react';
import { DEFAULT_AGENTS } from '@/lib/agents';

interface WelcomeScreenProps {
  onDismiss: () => void;
}

// ---- Agent Introduction Card ----
function AgentIntroCard({ agent, delay }: { agent: typeof DEFAULT_AGENTS[0]; delay: number }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setVisible(true), delay);
    return () => clearTimeout(timer);
  }, [delay]);

  return (
    <div
      className={`transform transition-all duration-500 ${
        visible ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
      }`}
    >
      <div className="bg-gray-800/30 border border-gray-700/50 rounded-xl p-4 hover:border-gray-600/50 transition-colors group">
        <div className="flex items-center gap-3 mb-3">
          <div
            className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl transition-transform group-hover:scale-110"
            style={{ backgroundColor: `${agent.color}15`, border: `2px solid ${agent.color}30` }}
          >
            {agent.avatar}
          </div>
          <div>
            <div className="text-base font-bold" style={{ color: agent.color }}>{agent.name}</div>
            <div className="text-xs text-gray-500 capitalize">{agent.role}</div>
          </div>
        </div>
        <p className="text-xs text-gray-400 leading-relaxed mb-3">{agent.personality}</p>
        <div className="flex flex-wrap gap-1">
          {agent.expertise.slice(0, 4).map(skill => (
            <span
              key={skill}
              className="text-[10px] px-2 py-0.5 rounded-full border"
              style={{ borderColor: `${agent.color}30`, color: agent.color, backgroundColor: `${agent.color}08` }}
            >
              {skill}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

// ---- Feature Highlight ----
function FeatureHighlight({ title, description, icon, delay }: {
  title: string;
  description: string;
  icon: string;
  delay: number;
}) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setVisible(true), delay);
    return () => clearTimeout(timer);
  }, [delay]);

  return (
    <div
      className={`transform transition-all duration-500 ${
        visible ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
      }`}
    >
      <div className="flex items-start gap-3 p-3 rounded-lg hover:bg-gray-800/20 transition-colors">
        <span className="text-xl flex-shrink-0">{icon}</span>
        <div>
          <div className="text-sm font-medium text-gray-200 mb-0.5">{title}</div>
          <div className="text-xs text-gray-500 leading-relaxed">{description}</div>
        </div>
      </div>
    </div>
  );
}

// ---- Step Indicator ----
function StepIndicator({ currentStep, totalSteps }: { currentStep: number; totalSteps: number }) {
  return (
    <div className="flex items-center gap-2">
      {Array.from({ length: totalSteps }).map((_, i) => (
        <div
          key={i}
          className={`h-1.5 rounded-full transition-all duration-300 ${
            i === currentStep ? 'w-6 bg-blue-500' :
            i < currentStep ? 'w-1.5 bg-blue-500/50' : 'w-1.5 bg-gray-700'
          }`}
        />
      ))}
    </div>
  );
}

// ---- Main Welcome Screen ----
export function WelcomeScreen({ onDismiss }: WelcomeScreenProps) {
  const [step, setStep] = useState(0);
  const [isVisible, setIsVisible] = useState(true);

  const handleDismiss = () => {
    setIsVisible(false);
    setTimeout(onDismiss, 300);
  };

  const handleNext = () => {
    if (step < 2) {
      setStep(step + 1);
    } else {
      handleDismiss();
    }
  };

  const handlePrev = () => {
    if (step > 0) setStep(step - 1);
  };

  return (
    <div
      className={`fixed inset-0 bg-[#0d1117]/95 backdrop-blur-sm flex items-center justify-center z-50 transition-opacity duration-300 ${
        isVisible ? 'opacity-100' : 'opacity-0'
      }`}
    >
      <div className="max-w-3xl w-full mx-4">
        {/* Step 0: Welcome */}
        {step === 0 && (
          <div className="text-center">
            <div className="mb-8">
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500 flex items-center justify-center text-white text-3xl font-bold mx-auto mb-6 shadow-2xl shadow-blue-500/30 animate-pulse">
                O
              </div>
              <h1 className="text-4xl font-bold text-white mb-3">
                Welcome to <span className="bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">OGENTI IDE</span>
              </h1>
              <p className="text-gray-400 text-lg max-w-lg mx-auto leading-relaxed">
                The first IDE where multiple AI agents collaborate like a real development team.
                Chat, review, vote, and build together.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4 max-w-lg mx-auto mb-8">
              <FeatureHighlight
                icon="💬"
                title="Slack-like Chat"
                description="AI agents communicate in real-time with mentions, threads, and reactions"
                delay={200}
              />
              <FeatureHighlight
                icon="👤"
                title="Human Intervention"
                description="Jump into conversations anytime to correct course instantly"
                delay={400}
              />
              <FeatureHighlight
                icon="📊"
                title="Contribution Tracking"
                description="Monitor which AI performs best with detailed analytics"
                delay={600}
              />
              <FeatureHighlight
                icon="🗳️"
                title="Team Decisions"
                description="Voting system for architecture and design decisions"
                delay={800}
              />
            </div>
          </div>
        )}

        {/* Step 1: Meet the Team */}
        {step === 1 && (
          <div>
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold text-white mb-2">Meet Your AI Team</h2>
              <p className="text-gray-400">Each agent has unique expertise and personality</p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {DEFAULT_AGENTS.map((agent, i) => (
                <AgentIntroCard key={agent.id} agent={agent} delay={i * 200} />
              ))}
            </div>
          </div>
        )}

        {/* Step 2: Quick Start */}
        {step === 2 && (
          <div className="text-center">
            <h2 className="text-2xl font-bold text-white mb-2">Ready to Go!</h2>
            <p className="text-gray-400 mb-8">Here&apos;s how to get started</p>

            <div className="max-w-md mx-auto space-y-4 text-left mb-8">
              <div className="flex items-center gap-4 p-4 bg-gray-800/30 rounded-xl border border-gray-700/50">
                <div className="w-10 h-10 rounded-lg bg-green-500/20 flex items-center justify-center text-green-400 font-bold">1</div>
                <div>
                  <div className="text-sm font-medium text-gray-200">Start the AI Team</div>
                  <div className="text-xs text-gray-500">Click &quot;Start AI Team&quot; in the toolbar to begin the simulation</div>
                </div>
              </div>
              <div className="flex items-center gap-4 p-4 bg-gray-800/30 rounded-xl border border-gray-700/50">
                <div className="w-10 h-10 rounded-lg bg-blue-500/20 flex items-center justify-center text-blue-400 font-bold">2</div>
                <div>
                  <div className="text-sm font-medium text-gray-200">Watch & Intervene</div>
                  <div className="text-xs text-gray-500">Watch agents collaborate and jump in anytime with feedback</div>
                </div>
              </div>
              <div className="flex items-center gap-4 p-4 bg-gray-800/30 rounded-xl border border-gray-700/50">
                <div className="w-10 h-10 rounded-lg bg-purple-500/20 flex items-center justify-center text-purple-400 font-bold">3</div>
                <div>
                  <div className="text-sm font-medium text-gray-200">Use @ to Mention</div>
                  <div className="text-xs text-gray-500">Type @ in chat to mention specific agents and direct them</div>
                </div>
              </div>
              <div className="flex items-center gap-4 p-4 bg-gray-800/30 rounded-xl border border-gray-700/50">
                <div className="w-10 h-10 rounded-lg bg-amber-500/20 flex items-center justify-center text-amber-400 font-bold">4</div>
                <div>
                  <div className="text-sm font-medium text-gray-200">Track Progress</div>
                  <div className="text-xs text-gray-500">Check the contribution dashboard to see who&apos;s performing best</div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Navigation */}
        <div className="flex items-center justify-between mt-8">
          <button
            onClick={handleDismiss}
            className="text-xs text-gray-500 hover:text-gray-300 transition-colors"
          >
            Skip
          </button>

          <StepIndicator currentStep={step} totalSteps={3} />

          <div className="flex gap-2">
            {step > 0 && (
              <button
                onClick={handlePrev}
                className="px-4 py-2 text-xs text-gray-400 hover:text-gray-200 transition-colors"
              >
                Back
              </button>
            )}
            <button
              onClick={handleNext}
              className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition-colors"
            >
              {step === 2 ? 'Get Started' : 'Next'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
