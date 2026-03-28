'use client';
// ============================================================
// OGENTI IDE - Notification Center
// ============================================================

import React, { useState, useEffect, useCallback } from 'react';
import { useIDEStore } from '@/store/useIDEStore';
import { Notification } from '@/types';
import { DEFAULT_AGENTS } from '@/lib/agents';

// ---- Notification Item ----
function NotificationItem({ notification, onRead }: {
  notification: Notification;
  onRead: (id: string) => void;
}) {
  const agent = DEFAULT_AGENTS.find(a => a.id === notification.agentId);
  const timeAgo = getTimeAgo(notification.timestamp);

  const typeIcons: Record<string, string> = {
    mention: '💬',
    review: '🔍',
    todo: '📋',
    vote: '🗳️',
    file_change: '📝',
    error: '🚨',
  };

  const typeColors: Record<string, string> = {
    mention: 'border-blue-500/30',
    review: 'border-purple-500/30',
    todo: 'border-green-500/30',
    vote: 'border-amber-500/30',
    file_change: 'border-cyan-500/30',
    error: 'border-red-500/30',
  };

  return (
    <div
      className={`flex gap-3 p-3 border-l-2 ${typeColors[notification.type] || 'border-gray-700'} ${
        notification.read ? 'opacity-50' : ''
      } hover:bg-gray-800/30 transition-colors cursor-pointer`}
      onClick={() => onRead(notification.id)}
    >
      <div className="flex-shrink-0 text-base">
        {typeIcons[notification.type] || '📌'}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-0.5">
          <span className="text-xs font-medium text-gray-200">{notification.title}</span>
          {!notification.read && (
            <span className="w-1.5 h-1.5 rounded-full bg-blue-500 flex-shrink-0" />
          )}
        </div>
        <p className="text-[11px] text-gray-400 truncate">{notification.message}</p>
        <div className="flex items-center gap-2 mt-1 text-[10px] text-gray-600">
          {agent && (
            <span style={{ color: agent.color }}>{agent.avatar} {agent.name}</span>
          )}
          <span>{timeAgo}</span>
        </div>
      </div>
    </div>
  );
}

// ---- Notification Center Panel ----
export function NotificationCenter({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const { notifications, markNotificationRead, clearNotifications } = useIDEStore();
  const [filter, setFilter] = useState<'all' | 'unread'>('all');

  if (!isOpen) return null;

  const filteredNotifications = filter === 'unread'
    ? notifications.filter(n => !n.read)
    : notifications;

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <div className="fixed top-12 right-4 w-80 bg-[#161b22] border border-gray-700 rounded-xl shadow-2xl z-50 overflow-hidden max-h-[70vh] flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-800">
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold text-gray-200">Notifications</span>
          {unreadCount > 0 && (
            <span className="text-[10px] bg-blue-500/20 text-blue-400 px-1.5 py-0.5 rounded-full">
              {unreadCount}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          {unreadCount > 0 && (
            <button
              onClick={clearNotifications}
              className="text-[10px] text-gray-500 hover:text-gray-300 transition-colors"
            >
              Clear all
            </button>
          )}
          <button onClick={onClose} className="text-gray-500 hover:text-gray-200 text-xs">✕</button>
        </div>
      </div>

      {/* Filter */}
      <div className="flex gap-1 px-4 py-2 border-b border-gray-800/50">
        <button
          onClick={() => setFilter('all')}
          className={`text-[10px] px-2 py-1 rounded ${
            filter === 'all' ? 'bg-blue-600/20 text-blue-400' : 'text-gray-500 hover:text-gray-300'
          }`}
        >
          All ({notifications.length})
        </button>
        <button
          onClick={() => setFilter('unread')}
          className={`text-[10px] px-2 py-1 rounded ${
            filter === 'unread' ? 'bg-blue-600/20 text-blue-400' : 'text-gray-500 hover:text-gray-300'
          }`}
        >
          Unread ({unreadCount})
        </button>
      </div>

      {/* Notifications List */}
      <div className="flex-1 overflow-y-auto">
        {filteredNotifications.length === 0 ? (
          <div className="text-center py-8 text-gray-600 text-xs">
            No notifications
          </div>
        ) : (
          filteredNotifications.map(notification => (
            <NotificationItem
              key={notification.id}
              notification={notification}
              onRead={markNotificationRead}
            />
          ))
        )}
      </div>
    </div>
  );
}

// ---- Notification Toast ----
export function NotificationToast({ notification, onDismiss }: {
  notification: Notification;
  onDismiss: () => void;
}) {
  useEffect(() => {
    const timer = setTimeout(onDismiss, 5000);
    return () => clearTimeout(timer);
  }, [onDismiss]);

  const agent = DEFAULT_AGENTS.find(a => a.id === notification.agentId);

  return (
    <div className="fixed bottom-20 right-4 w-72 bg-[#1c2128] border border-gray-700 rounded-lg shadow-2xl z-50 overflow-hidden animate-slide-in">
      <div className="p-3">
        <div className="flex items-center justify-between mb-1">
          <div className="flex items-center gap-2">
            {agent && <span className="text-sm">{agent.avatar}</span>}
            <span className="text-xs font-medium text-gray-200">{notification.title}</span>
          </div>
          <button onClick={onDismiss} className="text-gray-600 hover:text-gray-300 text-xs">✕</button>
        </div>
        <p className="text-[11px] text-gray-400">{notification.message}</p>
      </div>
    </div>
  );
}

// ---- Utility ----
function getTimeAgo(timestamp: number): string {
  const diff = Date.now() - timestamp;
  const seconds = Math.floor(diff / 1000);
  if (seconds < 60) return 'just now';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}
