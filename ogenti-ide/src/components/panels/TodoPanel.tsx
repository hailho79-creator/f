'use client';
// ============================================================
// OGENTI IDE - TODO Management Panel
// ============================================================

import React, { useState } from 'react';
import { useIDEStore } from '@/store/useIDEStore';
import { TodoItem, TodoStatus, TodoPriority } from '@/types';
import { DEFAULT_AGENTS } from '@/lib/agents';

// ---- Priority Badge ----
function PriorityBadge({ priority }: { priority: TodoPriority }) {
  const colors: Record<TodoPriority, string> = {
    low: 'bg-gray-700 text-gray-400',
    medium: 'bg-blue-900/50 text-blue-400',
    high: 'bg-amber-900/50 text-amber-400',
    critical: 'bg-red-900/50 text-red-400',
  };

  return (
    <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-medium ${colors[priority]}`}>
      {priority}
    </span>
  );
}

// ---- Status Badge ----
function StatusBadge({ status }: { status: TodoStatus }) {
  const configs: Record<TodoStatus, { color: string; label: string }> = {
    pending: { color: 'bg-gray-700 text-gray-400', label: 'Pending' },
    in_progress: { color: 'bg-blue-900/50 text-blue-400', label: 'In Progress' },
    done: { color: 'bg-green-900/50 text-green-400', label: 'Done' },
    blocked: { color: 'bg-red-900/50 text-red-400', label: 'Blocked' },
  };

  const config = configs[status];
  return (
    <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-medium ${config.color}`}>
      {config.label}
    </span>
  );
}

// ---- Todo Item Component ----
function TodoItemCard({ todo }: { todo: TodoItem }) {
  const { updateTodo, deleteTodo, toggleSubtask } = useIDEStore();
  const [expanded, setExpanded] = useState(false);
  const assignee = DEFAULT_AGENTS.find(a => a.id === todo.assigneeId);

  const completedSubtasks = todo.subtasks.filter(st => st.done).length;
  const totalSubtasks = todo.subtasks.length;
  const progress = totalSubtasks > 0 ? (completedSubtasks / totalSubtasks) * 100 : 0;

  const statusCycle: TodoStatus[] = ['pending', 'in_progress', 'done'];
  const cycleStatus = () => {
    const currentIdx = statusCycle.indexOf(todo.status);
    const nextStatus = statusCycle[(currentIdx + 1) % statusCycle.length];
    updateTodo(todo.id, { status: nextStatus });
  };

  const timeAgo = getTimeAgo(todo.updatedAt);

  return (
    <div className={`border rounded-lg transition-all duration-200 ${
      todo.status === 'done'
        ? 'border-gray-800/50 bg-gray-900/30 opacity-60'
        : 'border-gray-700/50 bg-gray-800/20 hover:border-gray-600/50'
    }`}>
      <div className="p-3">
        <div className="flex items-start gap-3">
          {/* Status Checkbox */}
          <button
            onClick={cycleStatus}
            className={`w-5 h-5 rounded-md border-2 flex items-center justify-center flex-shrink-0 mt-0.5 transition-colors ${
              todo.status === 'done'
                ? 'bg-green-600 border-green-600 text-white'
                : todo.status === 'in_progress'
                ? 'border-blue-500 bg-blue-500/20'
                : 'border-gray-600 hover:border-gray-400'
            }`}
          >
            {todo.status === 'done' && <span className="text-[10px]">✓</span>}
            {todo.status === 'in_progress' && <span className="text-[8px] text-blue-400">●</span>}
          </button>

          <div className="flex-1 min-w-0">
            {/* Title & Badges */}
            <div className="flex items-center gap-2 flex-wrap mb-1">
              <span className={`text-sm font-medium ${todo.status === 'done' ? 'line-through text-gray-500' : 'text-gray-200'}`}>
                {todo.title}
              </span>
              <PriorityBadge priority={todo.priority} />
              <StatusBadge status={todo.status} />
            </div>

            {/* Description */}
            {todo.description && (
              <p className="text-xs text-gray-500 mb-2">{todo.description}</p>
            )}

            {/* Meta Info */}
            <div className="flex items-center gap-3 text-[10px] text-gray-600">
              {assignee && (
                <span className="flex items-center gap-1">
                  <span>{assignee.avatar}</span>
                  <span style={{ color: assignee.color }}>{assignee.name}</span>
                </span>
              )}
              {todo.tags.map(tag => (
                <span key={tag} className="px-1.5 py-0.5 bg-gray-800 rounded text-gray-500">
                  {tag}
                </span>
              ))}
              <span>{timeAgo}</span>
            </div>

            {/* Progress Bar */}
            {totalSubtasks > 0 && (
              <div className="mt-2">
                <div className="flex items-center justify-between text-[10px] text-gray-500 mb-1">
                  <span>Subtasks</span>
                  <span>{completedSubtasks}/{totalSubtasks}</span>
                </div>
                <div className="h-1.5 bg-gray-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-blue-500 rounded-full transition-all duration-300"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>
            )}

            {/* Subtasks (Expandable) */}
            {totalSubtasks > 0 && (
              <button
                onClick={() => setExpanded(!expanded)}
                className="text-[10px] text-gray-500 hover:text-gray-300 mt-1.5 transition-colors"
              >
                {expanded ? '▼ Hide subtasks' : '▶ Show subtasks'}
              </button>
            )}

            {expanded && (
              <div className="mt-2 space-y-1">
                {todo.subtasks.map(st => (
                  <div
                    key={st.id}
                    className="flex items-center gap-2 text-xs cursor-pointer hover:bg-gray-800/30 rounded px-1 py-0.5"
                    onClick={() => toggleSubtask(todo.id, st.id)}
                  >
                    <span className={`w-3.5 h-3.5 rounded border flex items-center justify-center ${
                      st.done ? 'bg-green-600 border-green-600' : 'border-gray-600'
                    }`}>
                      {st.done && <span className="text-[8px] text-white">✓</span>}
                    </span>
                    <span className={st.done ? 'line-through text-gray-600' : 'text-gray-400'}>
                      {st.title}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Delete Button */}
          <button
            onClick={() => deleteTodo(todo.id)}
            className="text-gray-700 hover:text-red-400 text-xs transition-colors"
          >
            ✕
          </button>
        </div>
      </div>
    </div>
  );
}

// ---- New Todo Form ----
function NewTodoForm({ onClose }: { onClose: () => void }) {
  const { addTodo, agents } = useIDEStore();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<TodoPriority>('medium');
  const [assigneeId, setAssigneeId] = useState<string>('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const todo: TodoItem = {
      id: `todo-${Date.now()}`,
      title: title.trim(),
      description: description.trim(),
      status: 'pending',
      priority,
      assigneeId: assigneeId || null,
      createdBy: 'human',
      createdAt: Date.now(),
      updatedAt: Date.now(),
      tags: [],
      subtasks: [],
    };

    addTodo(todo);
    onClose();
  };

  return (
    <form onSubmit={handleSubmit} className="border border-gray-700/50 rounded-lg p-3 bg-gray-800/20 space-y-3">
      <input
        type="text"
        value={title}
        onChange={e => setTitle(e.target.value)}
        placeholder="Task title..."
        className="w-full bg-gray-800/50 border border-gray-700/50 rounded px-3 py-2 text-sm text-gray-200 placeholder-gray-600 focus:outline-none focus:border-blue-500/50"
        autoFocus
      />
      <textarea
        value={description}
        onChange={e => setDescription(e.target.value)}
        placeholder="Description (optional)"
        className="w-full bg-gray-800/50 border border-gray-700/50 rounded px-3 py-2 text-sm text-gray-200 placeholder-gray-600 focus:outline-none focus:border-blue-500/50 resize-none"
        rows={2}
      />
      <div className="flex gap-2">
        <select
          value={priority}
          onChange={e => setPriority(e.target.value as TodoPriority)}
          className="bg-gray-800 border border-gray-700 rounded px-2 py-1.5 text-xs text-gray-300 focus:outline-none"
        >
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
          <option value="critical">Critical</option>
        </select>
        <select
          value={assigneeId}
          onChange={e => setAssigneeId(e.target.value)}
          className="bg-gray-800 border border-gray-700 rounded px-2 py-1.5 text-xs text-gray-300 focus:outline-none flex-1"
        >
          <option value="">Unassigned</option>
          {agents.map(a => (
            <option key={a.id} value={a.id}>{a.avatar} {a.name}</option>
          ))}
        </select>
      </div>
      <div className="flex gap-2 justify-end">
        <button type="button" onClick={onClose} className="px-3 py-1.5 text-xs text-gray-400 hover:text-gray-200 transition-colors">
          Cancel
        </button>
        <button type="submit" className="px-3 py-1.5 text-xs bg-blue-600 hover:bg-blue-700 text-white rounded transition-colors">
          Add Task
        </button>
      </div>
    </form>
  );
}

// ---- Main Todo Panel ----
export function TodoPanel() {
  const { todos, activeView } = useIDEStore();
  const [showNewForm, setShowNewForm] = useState(false);
  const [filter, setFilter] = useState<'all' | TodoStatus>('all');

  if (activeView !== 'todos') return null;

  const filteredTodos = filter === 'all' ? todos : todos.filter(t => t.status === filter);
  const stats = {
    total: todos.length,
    done: todos.filter(t => t.status === 'done').length,
    inProgress: todos.filter(t => t.status === 'in_progress').length,
    pending: todos.filter(t => t.status === 'pending').length,
  };

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="px-4 py-3 border-b border-gray-800/80">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold text-gray-200">Tasks</span>
            <span className="text-[10px] bg-gray-800 text-gray-400 px-1.5 py-0.5 rounded-full">
              {stats.done}/{stats.total}
            </span>
          </div>
          <button
            onClick={() => setShowNewForm(!showNewForm)}
            className="text-xs text-blue-400 hover:text-blue-300 transition-colors"
          >
            + New Task
          </button>
        </div>

        {/* Progress */}
        <div className="h-1.5 bg-gray-800 rounded-full overflow-hidden mb-3">
          <div
            className="h-full bg-gradient-to-r from-blue-500 to-green-500 rounded-full transition-all duration-500"
            style={{ width: `${stats.total > 0 ? (stats.done / stats.total) * 100 : 0}%` }}
          />
        </div>

        {/* Filters */}
        <div className="flex gap-1">
          {(['all', 'pending', 'in_progress', 'done'] as const).map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`text-[10px] px-2 py-1 rounded transition-colors ${
                filter === f
                  ? 'bg-blue-600/20 text-blue-400 border border-blue-500/30'
                  : 'text-gray-500 hover:text-gray-300 border border-transparent'
              }`}
            >
              {f === 'all' ? 'All' : f === 'in_progress' ? 'In Progress' : f.charAt(0).toUpperCase() + f.slice(1)}
              {f === 'all' ? ` (${stats.total})` :
               f === 'done' ? ` (${stats.done})` :
               f === 'in_progress' ? ` (${stats.inProgress})` :
               ` (${stats.pending})`}
            </button>
          ))}
        </div>
      </div>

      {/* New Todo Form */}
      {showNewForm && (
        <div className="px-4 py-3 border-b border-gray-800/50">
          <NewTodoForm onClose={() => setShowNewForm(false)} />
        </div>
      )}

      {/* Todo List */}
      <div className="flex-1 overflow-y-auto px-4 py-3 space-y-2">
        {filteredTodos.length === 0 ? (
          <div className="text-center py-8 text-gray-600 text-sm">
            No tasks found
          </div>
        ) : (
          filteredTodos.map(todo => (
            <TodoItemCard key={todo.id} todo={todo} />
          ))
        )}
      </div>
    </div>
  );
}

// ---- Utility ----
function getTimeAgo(timestamp: number): string {
  const diff = Date.now() - timestamp;
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}
