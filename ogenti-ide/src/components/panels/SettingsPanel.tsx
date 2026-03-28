'use client';
// ============================================================
// OGENTI IDE - Settings Panel
// ============================================================

import React, { useState } from 'react';
import { useIDEStore } from '@/store/useIDEStore';
import { DEFAULT_AGENTS } from '@/lib/agents';

// ---- Settings Section ----
function SettingsSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mb-6">
      <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">{title}</h3>
      <div className="space-y-3">{children}</div>
    </div>
  );
}

// ---- Toggle Switch ----
function Toggle({ label, description, checked, onChange }: {
  label: string;
  description?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between py-2">
      <div>
        <div className="text-sm text-gray-200">{label}</div>
        {description && <div className="text-[11px] text-gray-500 mt-0.5">{description}</div>}
      </div>
      <button
        onClick={() => onChange(!checked)}
        className={`w-10 h-5 rounded-full transition-colors relative ${
          checked ? 'bg-blue-600' : 'bg-gray-700'
        }`}
      >
        <div className={`w-4 h-4 rounded-full bg-white absolute top-0.5 transition-transform ${
          checked ? 'translate-x-5' : 'translate-x-0.5'
        }`} />
      </button>
    </div>
  );
}

// ---- Select Input ----
function SelectInput({ label, value, options, onChange }: {
  label: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
}) {
  return (
    <div className="flex items-center justify-between py-2">
      <span className="text-sm text-gray-200">{label}</span>
      <select
        value={value}
        onChange={e => onChange(e.target.value)}
        className="bg-gray-800 border border-gray-700 rounded px-2 py-1 text-xs text-gray-300 focus:outline-none focus:border-blue-500"
      >
        {options.map(opt => (
          <option key={opt.value} value={opt.value}>{opt.label}</option>
        ))}
      </select>
    </div>
  );
}

// ---- Slider Input ----
function SliderInput({ label, value, min, max, step, unit, onChange }: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit?: string;
  onChange: (value: number) => void;
}) {
  return (
    <div className="py-2">
      <div className="flex items-center justify-between mb-1">
        <span className="text-sm text-gray-200">{label}</span>
        <span className="text-xs text-gray-400">{value}{unit}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={e => onChange(Number(e.target.value))}
        className="w-full h-1 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
      />
    </div>
  );
}

// ---- Agent Config Card ----
function AgentConfigCard({ agent }: { agent: typeof DEFAULT_AGENTS[0] }) {
  const [enabled, setEnabled] = useState(true);
  const [personality, setPersonality] = useState(agent.personality);

  return (
    <div className="border border-gray-700/50 rounded-lg p-3 bg-gray-800/20">
      <div className="flex items-center gap-3 mb-2">
        <div
          className="w-8 h-8 rounded-lg flex items-center justify-center text-base"
          style={{ backgroundColor: `${agent.color}20`, border: `1px solid ${agent.color}40` }}
        >
          {agent.avatar}
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium" style={{ color: agent.color }}>{agent.name}</span>
            <span className="text-[10px] text-gray-500 capitalize">{agent.role}</span>
          </div>
        </div>
        <button
          onClick={() => setEnabled(!enabled)}
          className={`w-8 h-4 rounded-full transition-colors relative ${
            enabled ? 'bg-green-600' : 'bg-gray-700'
          }`}
        >
          <div className={`w-3 h-3 rounded-full bg-white absolute top-0.5 transition-transform ${
            enabled ? 'translate-x-4' : 'translate-x-0.5'
          }`} />
        </button>
      </div>
      <div className="text-[11px] text-gray-500 mb-2">
        Expertise: {agent.expertise.join(', ')}
      </div>
      <textarea
        value={personality}
        onChange={e => setPersonality(e.target.value)}
        className="w-full bg-gray-800/50 border border-gray-700/50 rounded px-2 py-1.5 text-[11px] text-gray-300 resize-none focus:outline-none focus:border-blue-500/50"
        rows={2}
        placeholder="Agent personality..."
      />
    </div>
  );
}

// ---- Keyboard Shortcuts ----
function KeyboardShortcuts() {
  const shortcuts = [
    { keys: ['Ctrl', 'S'], action: 'Save file' },
    { keys: ['Ctrl', 'P'], action: 'Quick open file' },
    { keys: ['Ctrl', 'Shift', 'P'], action: 'Command palette' },
    { keys: ['Ctrl', 'B'], action: 'Toggle sidebar' },
    { keys: ['Ctrl', 'J'], action: 'Toggle terminal' },
    { keys: ['Ctrl', '/'], action: 'Toggle comment' },
    { keys: ['Ctrl', 'D'], action: 'Select next occurrence' },
    { keys: ['Ctrl', 'Z'], action: 'Undo' },
    { keys: ['Ctrl', 'Shift', 'Z'], action: 'Redo' },
    { keys: ['Alt', 'Up'], action: 'Move line up' },
    { keys: ['Alt', 'Down'], action: 'Move line down' },
    { keys: ['Ctrl', 'Enter'], action: 'Send message' },
    { keys: ['@'], action: 'Mention agent' },
    { keys: ['#'], action: 'Reference file' },
    { keys: ['Esc'], action: 'Close panel/dialog' },
  ];

  return (
    <div className="space-y-1">
      {shortcuts.map((shortcut, i) => (
        <div key={i} className="flex items-center justify-between py-1.5 text-xs">
          <span className="text-gray-400">{shortcut.action}</span>
          <div className="flex gap-1">
            {shortcut.keys.map((key, j) => (
              <React.Fragment key={j}>
                {j > 0 && <span className="text-gray-600">+</span>}
                <kbd className="px-1.5 py-0.5 bg-gray-800 border border-gray-700 rounded text-[10px] text-gray-300 font-mono">
                  {key}
                </kbd>
              </React.Fragment>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

// ---- Theme Preview ----
function ThemePreview({ name, colors, isActive, onClick }: {
  name: string;
  colors: { bg: string; sidebar: string; accent: string; text: string };
  isActive: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`rounded-lg overflow-hidden border-2 transition-all ${
        isActive ? 'border-blue-500 shadow-lg shadow-blue-500/20' : 'border-gray-700 hover:border-gray-600'
      }`}
    >
      <div className="w-32 h-20 flex" style={{ backgroundColor: colors.bg }}>
        <div className="w-8 h-full" style={{ backgroundColor: colors.sidebar }} />
        <div className="flex-1 p-1.5">
          <div className="h-1.5 rounded-full mb-1" style={{ backgroundColor: colors.accent, width: '60%' }} />
          <div className="h-1 rounded-full mb-0.5" style={{ backgroundColor: colors.text, width: '80%', opacity: 0.3 }} />
          <div className="h-1 rounded-full mb-0.5" style={{ backgroundColor: colors.text, width: '60%', opacity: 0.3 }} />
          <div className="h-1 rounded-full" style={{ backgroundColor: colors.text, width: '70%', opacity: 0.3 }} />
        </div>
        <div className="w-10 h-full" style={{ backgroundColor: colors.sidebar }} />
      </div>
      <div className="px-2 py-1 text-[10px] text-center" style={{ backgroundColor: colors.sidebar, color: colors.text }}>
        {name}
      </div>
    </button>
  );
}

// ---- Main Settings Panel ----
export function SettingsPanel({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const [activeTab, setActiveTab] = useState<'general' | 'agents' | 'editor' | 'shortcuts' | 'about'>('general');
  const [settings, setSettings] = useState({
    theme: 'github-dark',
    fontSize: 13,
    tabSize: 2,
    wordWrap: true,
    minimap: true,
    lineNumbers: true,
    autoSave: true,
    autoFormat: false,
    soundEffects: false,
    notifications: true,
    agentTypingIndicator: true,
    agentAutoReview: true,
    simulationAutoStart: false,
    language: 'ko',
  });

  if (!isOpen) return null;

  const themes = [
    { name: 'GitHub Dark', colors: { bg: '#0d1117', sidebar: '#161b22', accent: '#1f6feb', text: '#c9d1d9' } },
    { name: 'Monokai', colors: { bg: '#272822', sidebar: '#1e1f1c', accent: '#f92672', text: '#f8f8f2' } },
    { name: 'Dracula', colors: { bg: '#282a36', sidebar: '#21222c', accent: '#bd93f9', text: '#f8f8f2' } },
    { name: 'Nord', colors: { bg: '#2e3440', sidebar: '#242933', accent: '#88c0d0', text: '#d8dee9' } },
  ];

  const tabs = [
    { id: 'general' as const, label: 'General' },
    { id: 'agents' as const, label: 'Agents' },
    { id: 'editor' as const, label: 'Editor' },
    { id: 'shortcuts' as const, label: 'Shortcuts' },
    { id: 'about' as const, label: 'About' },
  ];

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50" onClick={onClose}>
      <div
        className="bg-[#161b22] border border-gray-700 rounded-xl shadow-2xl w-[700px] max-h-[80vh] flex overflow-hidden"
        onClick={e => e.stopPropagation()}
      >
        {/* Sidebar */}
        <div className="w-44 bg-[#0d1117] border-r border-gray-800 py-4">
          <div className="px-4 mb-4">
            <h2 className="text-sm font-bold text-gray-200">Settings</h2>
          </div>
          <nav className="space-y-0.5 px-2">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`w-full text-left px-3 py-2 rounded-lg text-xs transition-colors ${
                  activeTab === tab.id
                    ? 'bg-blue-600/20 text-blue-400'
                    : 'text-gray-400 hover:text-gray-200 hover:bg-gray-800/50'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </nav>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-bold text-gray-200">
              {tabs.find(t => t.id === activeTab)?.label}
            </h2>
            <button onClick={onClose} className="text-gray-500 hover:text-gray-200 transition-colors">
              ✕
            </button>
          </div>

          {activeTab === 'general' && (
            <>
              <SettingsSection title="Appearance">
                <div className="flex gap-3 flex-wrap">
                  {themes.map(theme => (
                    <ThemePreview
                      key={theme.name}
                      name={theme.name}
                      colors={theme.colors}
                      isActive={settings.theme === theme.name.toLowerCase().replace(' ', '-')}
                      onClick={() => setSettings(s => ({ ...s, theme: theme.name.toLowerCase().replace(' ', '-') }))}
                    />
                  ))}
                </div>
              </SettingsSection>

              <SettingsSection title="Behavior">
                <Toggle
                  label="Auto Save"
                  description="Automatically save files after changes"
                  checked={settings.autoSave}
                  onChange={v => setSettings(s => ({ ...s, autoSave: v }))}
                />
                <Toggle
                  label="Sound Effects"
                  description="Play sounds for notifications and events"
                  checked={settings.soundEffects}
                  onChange={v => setSettings(s => ({ ...s, soundEffects: v }))}
                />
                <Toggle
                  label="Desktop Notifications"
                  description="Show system notifications for important events"
                  checked={settings.notifications}
                  onChange={v => setSettings(s => ({ ...s, notifications: v }))}
                />
                <SelectInput
                  label="Language"
                  value={settings.language}
                  options={[
                    { value: 'ko', label: '한국어' },
                    { value: 'en', label: 'English' },
                    { value: 'ja', label: '日本語' },
                  ]}
                  onChange={v => setSettings(s => ({ ...s, language: v }))}
                />
              </SettingsSection>

              <SettingsSection title="Simulation">
                <Toggle
                  label="Auto-start Simulation"
                  description="Start AI team automatically when IDE opens"
                  checked={settings.simulationAutoStart}
                  onChange={v => setSettings(s => ({ ...s, simulationAutoStart: v }))}
                />
                <Toggle
                  label="Agent Typing Indicator"
                  description="Show when agents are composing messages"
                  checked={settings.agentTypingIndicator}
                  onChange={v => setSettings(s => ({ ...s, agentTypingIndicator: v }))}
                />
                <Toggle
                  label="Auto Code Review"
                  description="Automatically review code changes"
                  checked={settings.agentAutoReview}
                  onChange={v => setSettings(s => ({ ...s, agentAutoReview: v }))}
                />
              </SettingsSection>
            </>
          )}

          {activeTab === 'agents' && (
            <div className="space-y-3">
              {DEFAULT_AGENTS.map(agent => (
                <AgentConfigCard key={agent.id} agent={agent} />
              ))}
            </div>
          )}

          {activeTab === 'editor' && (
            <>
              <SettingsSection title="Font & Display">
                <SliderInput
                  label="Font Size"
                  value={settings.fontSize}
                  min={10}
                  max={24}
                  step={1}
                  unit="px"
                  onChange={v => setSettings(s => ({ ...s, fontSize: v }))}
                />
                <SelectInput
                  label="Tab Size"
                  value={String(settings.tabSize)}
                  options={[
                    { value: '2', label: '2 spaces' },
                    { value: '4', label: '4 spaces' },
                    { value: '8', label: '8 spaces' },
                  ]}
                  onChange={v => setSettings(s => ({ ...s, tabSize: Number(v) }))}
                />
              </SettingsSection>

              <SettingsSection title="Editor Features">
                <Toggle
                  label="Word Wrap"
                  description="Wrap long lines to fit the editor width"
                  checked={settings.wordWrap}
                  onChange={v => setSettings(s => ({ ...s, wordWrap: v }))}
                />
                <Toggle
                  label="Minimap"
                  description="Show code minimap on the right side"
                  checked={settings.minimap}
                  onChange={v => setSettings(s => ({ ...s, minimap: v }))}
                />
                <Toggle
                  label="Line Numbers"
                  description="Show line numbers in the gutter"
                  checked={settings.lineNumbers}
                  onChange={v => setSettings(s => ({ ...s, lineNumbers: v }))}
                />
                <Toggle
                  label="Auto Format"
                  description="Format code on save"
                  checked={settings.autoFormat}
                  onChange={v => setSettings(s => ({ ...s, autoFormat: v }))}
                />
              </SettingsSection>
            </>
          )}

          {activeTab === 'shortcuts' && (
            <KeyboardShortcuts />
          )}

          {activeTab === 'about' && (
            <div className="text-center py-8">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-2xl font-bold mx-auto mb-4 shadow-lg shadow-blue-500/30">
                O
              </div>
              <h2 className="text-2xl font-bold text-gray-200 mb-2">OGENTI IDE</h2>
              <p className="text-gray-500 text-sm mb-4">Collaborative AI Development Environment</p>
              <div className="text-xs text-gray-600 space-y-1">
                <p>Version 1.0.0</p>
                <p>Built with Next.js 14, TypeScript, Tailwind CSS</p>
                <p>© 2026 OGENTI Team</p>
              </div>
              <div className="mt-6 grid grid-cols-2 gap-3 max-w-xs mx-auto text-xs">
                <div className="bg-gray-800/30 rounded-lg p-3">
                  <div className="text-lg font-bold text-blue-400">4</div>
                  <div className="text-gray-500">AI Agents</div>
                </div>
                <div className="bg-gray-800/30 rounded-lg p-3">
                  <div className="text-lg font-bold text-green-400">∞</div>
                  <div className="text-gray-500">Possibilities</div>
                </div>
                <div className="bg-gray-800/30 rounded-lg p-3">
                  <div className="text-lg font-bold text-purple-400">1</div>
                  <div className="text-gray-500">Human (You)</div>
                </div>
                <div className="bg-gray-800/30 rounded-lg p-3">
                  <div className="text-lg font-bold text-amber-400">100%</div>
                  <div className="text-gray-500">Collaborative</div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
