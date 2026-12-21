import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Bell,
  CheckCircle2,
  Clock,
  ClipboardCheck,
  FileQuestion,
  ShieldCheck,
  Sparkles,
  Upload,
  UserPlus,
  X,
} from 'lucide-react';
import type { NavRoute, NotificationItem } from '../types';

interface NotificationCenterProps {
  notifications: NotificationItem[];
  onMarkRead: (id: string) => void;
  onMarkAllRead: () => void;
  onNavigate: (route: NavRoute) => void;
}

function getNotifIcon(kind: NotificationItem['kind']) {
  switch (kind) {
    case 'enrollment':
      return UserPlus;
    case 'ready':
    case 'publish':
      return CheckCircle2;
    case 'error':
      return AlertCircle;
    case 'quiz_ai':
      return Sparkles;
    case 'quiz_done':
      return FileQuestion;
    case 'submission':
      return Upload;
    case 'pending':
      return ClipboardCheck;
    case 'deadline':
      return Clock;
    case 'quality':
      return ShieldCheck;
  }
}

function getToneClass(tone: NotificationItem['tone']) {
  switch (tone) {
    case 'primary':
      return 'text-primary';
    case 'secondary':
      return 'text-secondary';
    case 'success':
      return 'text-success';
    case 'warning':
      return 'text-warning';
    case 'error':
      return 'text-error';
  }
}

export const NotificationCenter: React.FC<NotificationCenterProps> = ({
  notifications,
  onMarkRead,
  onMarkAllRead,
  onNavigate,
}) => {
  const [open, setOpen] = useState(false);
  const [filter, setFilter] = useState<'all' | 'unread' | 'read'>('all');
  const [modalOpen, setModalOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter((n) => !n.read).length;
  const filtered = notifications.filter((n) =>
    filter === 'all' ? true : filter === 'unread' ? !n.read : n.read
  );

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const renderItem = (n: NotificationItem) => {
    const Icon = getNotifIcon(n.kind);
    return (
      <div
        key={n.id}
        className={`p-gutter-md flex items-start gap-gutter-sm ${
          n.read ? 'bg-surface-container-lowest' : 'bg-primary-container/25'
        }`}
      >
        <Icon className={`w-4 h-4 shrink-0 mt-0.5 ${getToneClass(n.tone)}`} aria-hidden="true" />
        <div className="flex-1 min-w-0 flex flex-col gap-gutter-xs">
          <div className="flex items-start justify-between gap-gutter-xs">
            <span className="font-label text-label-md text-on-surface">{n.title}</span>
            {!n.read && (
              <span
                className="font-label text-label-sm text-secondary shrink-0"
                aria-label="Unread notification"
              >
                New
              </span>
            )}
          </div>
          <p className="font-body text-body-sm text-on-surface-variant">{n.desc}</p>
          <div className="flex flex-wrap items-center justify-between gap-gutter-xs pt-1">
            <span className="font-mono text-[11px] text-on-surface-variant tabular-nums">
              {n.time}
            </span>
            <div className="flex items-center gap-gutter-sm">
              {!n.read && (
                <button
                  type="button"
                  onClick={() => onMarkRead(n.id)}
                  className="font-label text-label-sm text-on-surface-variant hover:text-primary cursor-pointer whitespace-nowrap"
                >
                  Mark as Read
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  onMarkRead(n.id);
                  setOpen(false);
                  setModalOpen(false);
                  onNavigate(n.targetRoute);
                }}
                className="font-label text-label-sm text-primary hover:underline cursor-pointer whitespace-nowrap"
              >
                {n.actionLabel}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Open notifications"
        aria-expanded={open}
        className="relative inline-flex items-center justify-center w-10 h-10 rounded bg-surface-container-lowest text-on-surface border border-outline-variant hover:bg-surface-container-low transition-colors cursor-pointer"
      >
        <Bell className="w-[18px] h-[18px]" aria-hidden="true" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 min-w-5 h-5 px-1 rounded-full bg-secondary text-on-secondary font-mono text-[11px] font-semibold flex items-center justify-center tabular-nums">
            {unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="meridian-surface-in absolute right-0 mt-2 w-[340px] sm:w-[380px] bg-surface-container-lowest border border-outline-variant rounded-md shadow-lg z-50 flex flex-col overflow-hidden">
          <div className="px-gutter-md py-gutter-sm border-b border-outline-variant flex items-center justify-between gap-gutter-sm bg-surface-container-low">
            <div className="flex items-center gap-gutter-xs">
              <span className="font-title text-title-md text-on-surface">Notifications</span>
              <span className="rounded-full bg-secondary-container text-on-secondary-container px-2 py-0.5 font-mono text-[11px] font-semibold tabular-nums">
                {unreadCount} unread
              </span>
            </div>
            <button
              type="button"
              onClick={onMarkAllRead}
              className="font-label text-label-sm text-primary hover:underline cursor-pointer whitespace-nowrap"
            >
              Mark All as Read
            </button>
          </div>

          <div
            className="px-gutter-md py-gutter-xs border-b border-outline-variant flex items-center gap-gutter-xs"
            role="tablist"
            aria-label="Filter notifications"
          >
            {(['all', 'unread', 'read'] as const).map((tab) => {
              const active = filter === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilter(tab)}
                  className={`px-gutter-sm py-1 rounded-sm font-label text-label-sm capitalize transition-colors cursor-pointer ${
                    active
                      ? 'bg-primary text-on-primary'
                      : 'text-on-surface-variant hover:bg-surface-container-low'
                  }`}
                >
                  {tab}
                </button>
              );
            })}
          </div>

          <div className="max-h-80 overflow-y-auto divide-y divide-outline-variant">
            {filtered.length > 0 ? (
              filtered.map(renderItem)
            ) : (
              <p className="p-gutter-lg text-center font-body text-body-sm text-on-surface-variant">
                No notifications in this view.
              </p>
            )}
          </div>

          <div className="px-gutter-md py-gutter-sm border-t border-outline-variant bg-surface-container-low text-center">
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                setModalOpen(true);
              }}
              className="font-label text-label-md text-primary hover:underline cursor-pointer"
            >
              View All Notifications
            </button>
          </div>
        </div>
      )}

      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="all-notif-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-on-surface/50 p-gutter-md sm:p-gutter-lg"
          onClick={(e) => {
            if (e.target === e.currentTarget) setModalOpen(false);
          }}
        >
          <div className="meridian-surface-in bg-surface-container-lowest border border-outline-variant rounded-md w-full max-w-2xl max-h-[85vh] flex flex-col overflow-hidden">
            <div className="px-gutter-lg py-gutter-md border-b border-outline-variant flex items-center justify-between gap-gutter-md">
              <div className="flex items-center gap-gutter-sm">
                <h2 id="all-notif-title" className="font-headline text-headline-sm text-on-surface">
                  All Notifications
                </h2>
                <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
                  {unreadCount} unread
                </span>
              </div>
              <div className="flex items-center gap-gutter-sm">
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={onMarkAllRead}
                    className="font-label text-label-sm text-primary hover:underline cursor-pointer"
                  >
                    Mark All Read
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  aria-label="Close notifications dialog"
                  className="inline-flex items-center justify-center w-8 h-8 rounded border border-outline-variant text-on-surface hover:bg-surface-container-low cursor-pointer"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
            <div className="divide-y divide-outline-variant overflow-y-auto flex-1">
              {notifications.map(renderItem)}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
