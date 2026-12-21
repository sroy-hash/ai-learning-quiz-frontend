import React, { useEffect, useRef, useState } from 'react';
import { Bell, Menu } from 'lucide-react';
import { NavRoute, NotificationItem } from '../types';

interface NotificationsButtonProps {
  notifications: NotificationItem[];
  onMarkAllRead: () => void;
  onSelectNotification: (notif: NotificationItem) => void;
}

export function NotificationsButton({
  notifications,
  onMarkAllRead,
  onSelectNotification,
}: NotificationsButtonProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const unreadCount = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Notifications"
        aria-expanded={open}
        className="relative inline-flex items-center justify-center w-10 h-10 rounded border border-outline-variant bg-surface-container-lowest text-on-surface-variant hover:text-on-surface hover:border-outline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
      >
        <Bell className="w-4 h-4" aria-hidden="true" />
        {unreadCount > 0 && (
          <span
            className="absolute top-2 right-2 w-2 h-2 rounded-full bg-secondary ring-2 ring-surface-container-lowest"
            aria-hidden="true"
          />
        )}
      </button>

      {open && (
        <div className="ml-enter absolute right-0 mt-2 w-80 max-w-[85vw] bg-surface-container-lowest border border-outline-variant rounded-md shadow-lg p-4 z-40">
          <div className="flex items-center justify-between pb-2 border-b border-outline-variant">
            <span className="font-title text-title-md text-on-surface">
              Notifications
            </span>
            <div className="flex items-center gap-2">
              {unreadCount > 0 ? (
                <>
                  <span className="font-label text-label-sm px-2 py-0.5 rounded-full bg-secondary-container text-on-secondary-container">
                    {unreadCount} new
                  </span>
                  <button
                    type="button"
                    onClick={onMarkAllRead}
                    className="font-label text-label-sm text-primary hover:underline"
                  >
                    Mark read
                  </button>
                </>
              ) : (
                <span className="font-label text-label-sm text-on-surface-variant">
                  All caught up
                </span>
              )}
            </div>
          </div>
          <ul className="divide-y divide-outline-variant">
            {notifications.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => {
                    onSelectNotification(item);
                    setOpen(false);
                  }}
                  className="w-full text-left py-2.5 flex flex-col gap-0.5 hover:bg-surface-container-low px-2 -mx-2 rounded"
                >
                  <span className="font-label text-label-md text-on-surface flex items-center gap-1.5">
                    {!item.read && (
                      <span
                        className="w-1.5 h-1.5 rounded-full bg-secondary shrink-0"
                        aria-hidden="true"
                      />
                    )}
                    {item.title}
                  </span>
                  <span className="font-body text-body-sm text-on-surface-variant">
                    {item.subtitle}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

interface MobileMenuTriggerProps {
  onOpenMobile: () => void;
}

export function MobileMenuTrigger({ onOpenMobile }: MobileMenuTriggerProps) {
  return (
    <button
      type="button"
      onClick={onOpenMobile}
      aria-label="Open navigation menu"
      className="md:hidden inline-flex items-center justify-center w-9 h-9 rounded border border-outline-variant bg-surface-container-lowest text-on-surface shrink-0"
    >
      <Menu className="w-5 h-5" aria-hidden="true" />
    </button>
  );
}

export type { NavRoute };
