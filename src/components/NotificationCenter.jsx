import React, { useState } from 'react';
import { useLibrary } from '../context/LibraryContext';
import { getRelativeTime } from '../utils/dateUtils';
import { Bell, CheckCheck, Trash2, X, AlertTriangle, BookCheck, Info, CheckCircle } from 'lucide-react';

export default function NotificationCenter({ isOpen, onClose }) {
  const {
    notifications,
    currentRole,
    currentStudent,
    markNotificationAsRead,
    markAllNotificationsAsRead,
    clearNotifications,
  } = useLibrary();

  const [filter, setFilter] = useState('all'); // 'all' | 'unread'

  if (!isOpen) return null;

  // Filter notifications relevant to current role
  const relevantNotifications = notifications.filter((n) => {
    if (currentRole === 'librarian') {
      return n.targetRole === 'librarian' || n.targetRole === 'all';
    } else {
      // Student portal: show notifications targeted to student or general
      if (n.targetRole === 'student') {
        return !n.studentRoll || n.studentRoll === currentStudent.roll;
      }
      return n.targetRole === 'all';
    }
  });

  const displayedNotifications = relevantNotifications.filter((n) => {
    if (filter === 'unread') return !n.read;
    return true;
  });

  const unreadCount = relevantNotifications.filter((n) => !n.read).length;

  const getNotifIcon = (type) => {
    switch (type) {
      case 'danger':
      case 'warning':
        return <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />;
      case 'success':
        return <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />;
      case 'info':
      default:
        return <Info className="w-4 h-4 text-blue-400 shrink-0" />;
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-black/60 backdrop-blur-sm flex justify-end animate-in fade-in duration-200">
      <div
        className="w-full max-w-md bg-slate-900 border-l border-slate-800 h-full flex flex-col shadow-2xl animate-in slide-in-from-right duration-300"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400">
              <Bell className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-slate-100 flex items-center gap-2">
                In-App Notifications
                {unreadCount > 0 && (
                  <span className="px-2 py-0.5 text-xs font-bold rounded-full bg-blue-600 text-white">
                    {unreadCount} new
                  </span>
                )}
              </h2>
              <p className="text-xs text-slate-400">
                {currentRole === 'librarian'
                  ? 'Librarian Desk Activity & Requests'
                  : `Notifications for ${currentStudent.name}`}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Toolbar */}
        <div className="px-4 py-2.5 border-b border-slate-800/80 bg-slate-950/30 flex items-center justify-between">
          <div className="flex gap-1.5 bg-slate-800/60 p-1 rounded-lg">
            <button
              onClick={() => setFilter('all')}
              className={`px-3 py-1 text-xs rounded-md font-medium transition ${
                filter === 'all'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              All ({relevantNotifications.length})
            </button>
            <button
              onClick={() => setFilter('unread')}
              className={`px-3 py-1 text-xs rounded-md font-medium transition ${
                filter === 'unread'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Unread ({unreadCount})
            </button>
          </div>

          <div className="flex items-center gap-2">
            {unreadCount > 0 && (
              <button
                onClick={() => markAllNotificationsAsRead(currentRole)}
                className="text-xs text-blue-400 hover:text-blue-300 flex items-center gap-1 font-medium transition"
                title="Mark all as read"
              >
                <CheckCheck className="w-3.5 h-3.5" />
                Read all
              </button>
            )}
            <button
              onClick={() => clearNotifications(currentRole)}
              className="text-xs text-slate-400 hover:text-rose-400 p-1.5 rounded hover:bg-slate-800 transition"
              title="Clear notifications"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* List */}
        <div className="flex-1 overflow-y-auto p-3 space-y-2">
          {displayedNotifications.length === 0 ? (
            <div className="h-64 flex flex-col items-center justify-center text-center p-6 text-slate-500">
              <div className="w-12 h-12 rounded-full bg-slate-800/50 flex items-center justify-center mb-3">
                <Bell className="w-6 h-6 text-slate-600" />
              </div>
              <p className="text-sm font-medium text-slate-400">No notifications yet</p>
              <p className="text-xs text-slate-500 mt-1 max-w-xs">
                {filter === 'unread'
                  ? 'You have caught up with all alerts!'
                  : 'All loan alerts, preparation notices, and fine reminders will appear here.'}
              </p>
            </div>
          ) : (
            displayedNotifications.map((notif) => (
              <div
                key={notif.id}
                onClick={() => markNotificationAsRead(notif.id)}
                className={`p-3.5 rounded-xl border transition cursor-pointer relative group ${
                  notif.read
                    ? 'bg-slate-900/40 border-slate-800/60 text-slate-300 hover:bg-slate-800/40'
                    : 'bg-slate-800/80 border-blue-500/30 text-white shadow-md shadow-blue-950/20 hover:bg-slate-800'
                }`}
              >
                {!notif.read && (
                  <span className="absolute top-3 right-3 w-2 h-2 rounded-full bg-blue-500"></span>
                )}
                <div className="flex items-start gap-3">
                  <div className="mt-0.5">{getNotifIcon(notif.type)}</div>
                  <div className="flex-1 pr-3">
                    <h3 className="text-xs font-semibold tracking-wide text-slate-200">
                      {notif.title}
                    </h3>
                    <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                      {notif.message}
                    </p>
                    <div className="mt-2 flex items-center gap-2 text-[11px] text-slate-500">
                      <span>{getRelativeTime(notif.timestamp)}</span>
                      {notif.relatedRequestId && (
                        <span className="font-mono text-[10px] text-blue-400/80 bg-blue-950/40 px-1.5 py-0.5 rounded border border-blue-800/30">
                          {notif.relatedRequestId}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer info */}
        <div className="p-3 border-t border-slate-800 bg-slate-950/80 text-[11px] text-center text-slate-400">
          BookSpace Notification Feed • In-App Realtime System
        </div>
      </div>
    </div>
  );
}
