import React, { useEffect, useRef, useState } from 'react';
import { useApp } from '../context/AppContext';
import type { RouteId } from '../types';

interface BreadcrumbItem {
  label: string;
  route?: RouteId;
}

interface AppShellProps {
  children: React.ReactNode;
  breadcrumbs: BreadcrumbItem[];
  headerRight?: React.ReactNode;
  subHeader?: React.ReactNode;
  activeNav: RouteId;
}

const NAV_ITEMS: Array<{ id: RouteId; label: string; icon: string; match: RouteId[] }> = [
  { id: 'dashboard', label: 'Dashboard', icon: 'dashboard', match: ['dashboard'] },
  {
    id: 'material',
    label: 'Course Setup',
    icon: 'menu_book',
    match: ['material', 'topics', 'learners'],
  },
  {
    id: 'quizzes',
    label: 'Quizzes',
    icon: 'quiz',
    match: ['quizzes', 'generate-quiz', 'quiz-review-edit', 'quiz-results-trainer', 'quiz-result', 'take-quiz'],
  },
  { id: 'assignments', label: 'Assignments', icon: 'assignment', match: ['assignments'] },
  { id: 'ai-tutor', label: 'AI Tutor', icon: 'auto_awesome', match: ['ai-tutor'] },
  { id: 'ai-quality', label: 'AI Quality', icon: 'verified', match: ['ai-quality'] },
];

export function AppShell({ children, breadcrumbs, headerRight, subHeader, activeNav }: AppShellProps) {
  const {
    navigate,
    role,
    quizzes,
    notifications,
    setNotifications,
    toast,
    clearToast,
    showToast,
  } = useApp();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifTab, setNotifTab] = useState<'all' | 'unread' | 'read'>('all');
  const [allNotifModalOpen, setAllNotifModalOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  const draftCount = quizzes.filter((q) => q.status === 'Draft').length;
  const unreadCount = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
    }
    document.addEventListener('click', handleOutside);
    return () => document.removeEventListener('click', handleOutside);
  }, []);

  const filteredNotifs = notifications.filter((n) => {
    if (notifTab === 'unread') return !n.read;
    if (notifTab === 'read') return n.read;
    return true;
  });

  const markRead = (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  };

  const markAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    showToast('All notifications marked as read.', 'success');
  };

  const handleNavClick = (id: RouteId) => {
    navigate(id);
    setMobileMenuOpen(false);
  };

  const profileInitials = role === 'trainer' ? 'HT' : 'AK';
  const profileName = role === 'trainer' ? 'Hitansu T.' : 'Asha Kulkarni';
  const profileSubtitle = role === 'trainer' ? 'Lead Trainer' : 'Learner · CRS-101';
  const profileEmail = role === 'trainer' ? 'hitansu@meridianlearn.edu' : 'asha@acme.ai';

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface">
      <div className="flex-1 flex min-w-0">
        {/* Desktop Persistent Left Navigation Rail */}
        <aside
          className={`hidden lg:flex relative shrink-0 bg-surface-container-lowest border-r border-outline-variant flex-col justify-between transition-all duration-200 ${
            collapsed ? 'w-[72px] px-3 py-gutter-lg' : 'w-60 p-gutter-lg'
          }`}
        >
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-expanded={!collapsed}
            className="absolute -right-3.5 top-[72px] z-20 inline-flex items-center justify-center w-7 h-7 rounded-full bg-surface-container-lowest border border-outline-variant text-on-surface-variant hover:text-primary hover:border-outline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary cursor-pointer"
          >
            <span
              className={`material-symbols-outlined text-body-md transition-transform duration-200 ${
                collapsed ? 'rotate-180' : ''
              }`}
              aria-hidden="true"
            >
              chevron_left
            </span>
          </button>

          <div className="flex flex-col gap-gutter-xl">
            <button
              type="button"
              onClick={() => handleNavClick('dashboard')}
              className={`flex items-center gap-gutter-sm text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded cursor-pointer ${
                collapsed ? 'justify-center' : ''
              }`}
            >
              <span className="inline-flex items-center justify-center w-9 h-9 rounded bg-primary text-on-primary shrink-0">
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  school
                </span>
              </span>
              {!collapsed && (
                <div className="flex flex-col min-w-0">
                  <span className="font-headline text-headline-sm text-on-surface truncate">
                    Meridian Learn
                  </span>
                  <span className="font-label text-label-sm text-on-surface-variant truncate">
                    {role === 'trainer' ? 'Trainer Portal' : 'Learner Portal'}
                  </span>
                </div>
              )}
            </button>

            <nav aria-label="Primary navigation" className="flex flex-col gap-gutter-xs">
              {NAV_ITEMS.map((item) => {
                const isActive = item.match.includes(activeNav);
                const showDraftBadge = item.id === 'quizzes' && draftCount > 0 && !collapsed;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavClick(item.id)}
                    aria-current={isActive ? 'page' : undefined}
                    title={collapsed ? item.label : undefined}
                    className={`flex items-center justify-between gap-gutter-sm rounded font-label text-label-lg cursor-pointer transition-colors ${
                      collapsed ? 'justify-center py-gutter-sm px-0' : 'px-gutter-md py-gutter-sm'
                    } ${
                      isActive
                        ? 'bg-primary text-on-primary'
                        : 'text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface'
                    }`}
                  >
                    <span className="flex items-center gap-gutter-sm min-w-0">
                      <span className="material-symbols-outlined text-title-md shrink-0" aria-hidden="true">
                        {item.icon}
                      </span>
                      {!collapsed && <span className="truncate">{item.label}</span>}
                    </span>
                    {showDraftBadge && (
                      <span
                        role="status"
                        aria-label={`${draftCount} draft quiz`}
                        className={`inline-flex items-center justify-center min-w-5 h-5 px-gutter-xs rounded-full font-label text-label-sm tabular-nums ${
                          isActive
                            ? 'bg-secondary-container text-on-secondary-container'
                            : 'bg-surface-container-high text-on-surface-variant'
                        }`}
                      >
                        {draftCount}
                      </span>
                    )}
                  </button>
                );
              })}
              <a href="/" title="Trainer Portal"
                className={`flex items-center gap-gutter-sm py-gutter-sm rounded font-label text-label-lg text-on-surface-variant hover:bg-surface-container-low ${collapsed ? 'justify-center' : 'px-gutter-md'}`}>
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">school</span>
                {!collapsed && <span>Trainer Portal</span>}
              </a>
            </nav>
          </div>

          <div className="pt-gutter-md border-t border-outline-variant flex flex-col gap-gutter-sm">
            <div className={`flex items-center gap-gutter-sm ${collapsed ? 'justify-center' : ''}`}>
              <div className="w-9 h-9 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center font-label text-label-md shrink-0">
                {profileInitials}
              </div>
              {!collapsed && (
                <div className="flex flex-col min-w-0">
                  <span className="font-label text-label-md text-on-surface truncate">
                    {profileName}
                  </span>
                  <span className="font-body text-body-sm text-on-surface-variant truncate">
                    {profileSubtitle}
                  </span>
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={() => showToast('You are viewing the Meridian Learn demo workspace.', 'info')}
              title={collapsed ? 'Sign Out' : undefined}
              className={`flex items-center gap-gutter-sm rounded text-error font-label text-label-lg hover:bg-error-container cursor-pointer transition-colors ${
                collapsed ? 'justify-center py-gutter-sm px-0' : 'px-gutter-md py-gutter-sm'
              }`}
            >
              <span className="material-symbols-outlined text-title-md shrink-0" aria-hidden="true">
                logout
              </span>
              {!collapsed && <span>Sign Out</span>}
            </button>
          </div>
        </aside>

        {/* Mobile Slide-Over Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <div
              className="fixed inset-0 bg-on-surface/40"
              onClick={() => setMobileMenuOpen(false)}
              aria-hidden="true"
            />
            <aside className="relative z-10 w-72 max-w-[85vw] overflow-y-auto bg-surface-container-lowest border-r border-outline-variant flex flex-col justify-between p-gutter-lg meridian-surface-in">
              <div className="flex flex-col gap-gutter-lg">
                <div className="flex items-center justify-between gap-gutter-sm">
                  <button
                    type="button"
                    onClick={() => handleNavClick('dashboard')}
                    className="flex items-center gap-gutter-sm text-left"
                  >
                    <span className="inline-flex items-center justify-center w-9 h-9 rounded bg-primary text-on-primary shrink-0">
                      <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                        school
                      </span>
                    </span>
                    <div className="flex flex-col">
                      <span className="font-headline text-headline-sm text-on-surface">
                        Meridian Learn
                      </span>
                      <span className="font-label text-label-sm text-on-surface-variant">
                        {role === 'trainer' ? 'Trainer Portal' : 'Learner Portal'}
                      </span>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setMobileMenuOpen(false)}
                    aria-label="Close navigation menu"
                    className="inline-flex items-center justify-center w-9 h-9 rounded border border-outline-variant text-on-surface hover:bg-surface-container-low"
                  >
                    <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                      close
                    </span>
                  </button>
                </div>

                <nav aria-label="Mobile navigation" className="flex flex-col gap-gutter-xs">
                  {NAV_ITEMS.map((item) => {
                    const isActive = item.match.includes(activeNav);
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleNavClick(item.id)}
                        className={`flex items-center justify-between gap-gutter-sm px-gutter-md py-gutter-sm rounded font-label text-label-lg ${
                          isActive
                            ? 'bg-primary text-on-primary'
                            : 'text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface'
                        }`}
                      >
                        <span className="flex items-center gap-gutter-sm">
                          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                            {item.icon}
                          </span>
                          <span>{item.label}</span>
                        </span>
                        {item.id === 'quizzes' && draftCount > 0 && (
                          <span className="inline-flex items-center justify-center min-w-5 h-5 px-gutter-xs rounded-full bg-secondary-container text-on-secondary-container font-label text-label-sm tabular-nums">
                            {draftCount}
                          </span>
                        )}
                      </button>
                    );
                  })}
                  <a href="/" title="Trainer Portal"
                    className={`flex items-center gap-gutter-sm py-gutter-sm rounded font-label text-label-lg text-on-surface-variant hover:bg-surface-container-low ${'px-gutter-md'}`}>
                    <span className="material-symbols-outlined text-title-md" aria-hidden="true">school</span>
                    <span>Trainer Portal</span>
                  </a>
                </nav>
              </div>

              <div className="pt-gutter-md border-t border-outline-variant flex items-center gap-gutter-sm">
                <div className="w-9 h-9 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center font-label text-label-md shrink-0">
                  {profileInitials}
                </div>
                <div className="flex flex-col min-w-0">
                  <span className="font-label text-label-md text-on-surface truncate">
                    {profileName}
                  </span>
                  <span className="font-body text-body-sm text-on-surface-variant truncate">
                    {profileSubtitle}
                  </span>
                </div>
              </div>
            </aside>
          </div>
        )}

        {/* Main Workspace */}
        <div className="flex-1 min-w-0 flex flex-col">
          {/* Top Utility Header */}
          <header className="bg-surface-container-lowest border-b border-outline-variant px-gutter-md lg:px-gutter-xl py-gutter-md flex items-center justify-between gap-gutter-md relative z-30">
            <div className="flex items-center gap-gutter-sm min-w-0">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open navigation menu"
                className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded border border-outline-variant bg-surface-container-lowest text-on-surface shrink-0"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  menu
                </span>
              </button>

              <div className="flex items-center gap-gutter-xs sm:gap-gutter-sm min-w-0 overflow-hidden">
                {breadcrumbs.map((crumb, idx) => {
                  const isLast = idx === breadcrumbs.length - 1;
                  return (
                    <React.Fragment key={`${crumb.label}-${idx}`}>
                      {idx > 0 && (
                        <span className="text-outline-variant shrink-0" aria-hidden="true">
                          /
                        </span>
                      )}
                      {crumb.route && !isLast ? (
                        <button
                          type="button"
                          onClick={() => navigate(crumb.route!)}
                          className={`font-label text-label-md text-on-surface-variant hover:text-on-surface whitespace-nowrap shrink-0 cursor-pointer ${
                            idx === 0 && breadcrumbs.length > 2 ? 'hidden sm:inline' : ''
                          }`}
                        >
                          {crumb.label}
                        </button>
                      ) : (
                        <span
                          className={`font-label text-label-md truncate ${
                            isLast ? 'text-on-surface' : 'text-on-surface-variant hidden sm:inline'
                          }`}
                        >
                          {crumb.label}
                        </span>
                      )}
                    </React.Fragment>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center gap-gutter-sm shrink-0">
              {headerRight}

              {/* Notification Bell */}
              <div ref={notifRef} className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen(false);
                    setNotifOpen((o) => !o);
                  }}
                  aria-label="Open notifications"
                  aria-expanded={notifOpen}
                  className="relative inline-flex items-center justify-center w-10 h-10 rounded bg-surface-container-lowest text-on-surface border border-outline-variant hover:bg-surface-container-low cursor-pointer transition-colors"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    notifications
                  </span>
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 min-w-5 h-5 px-1 rounded-full bg-secondary text-on-secondary font-mono text-label-sm flex items-center justify-center tabular-nums">
                      {unreadCount}
                    </span>
                  )}
                </button>

                {notifOpen && (
                  <div className="fixed sm:absolute right-4 sm:right-0 top-16 sm:top-auto sm:mt-2 w-[calc(100vw-2rem)] sm:w-[380px] bg-surface-container-lowest border border-outline-variant rounded-md shadow-lg z-50 flex flex-col overflow-hidden meridian-surface-in">
                    <header className="px-gutter-md py-gutter-sm border-b border-outline-variant flex items-center justify-between gap-gutter-sm bg-surface-container-low">
                      <div className="flex items-center gap-gutter-xs">
                        <span className="font-title text-title-md text-on-surface">
                          Notifications
                        </span>
                        <span className="rounded-full bg-secondary-container text-on-secondary-container px-2 py-0.5 font-mono text-[11px] tabular-nums">
                          {unreadCount} unread
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={markAllRead}
                        className="font-label text-label-sm text-primary hover:underline cursor-pointer"
                      >
                        Mark All as Read
                      </button>
                    </header>

                    <div
                      className="px-gutter-md py-gutter-xs border-b border-outline-variant flex items-center gap-gutter-xs"
                      role="tablist"
                      aria-label="Filter notifications"
                    >
                      {(['all', 'unread', 'read'] as const).map((tab) => (
                        <button
                          key={tab}
                          type="button"
                          role="tab"
                          aria-selected={notifTab === tab}
                          onClick={() => setNotifTab(tab)}
                          className={`px-gutter-sm py-1 rounded-sm font-label text-label-sm capitalize cursor-pointer ${
                            notifTab === tab
                              ? 'bg-primary text-on-primary'
                              : 'text-on-surface-variant hover:bg-surface-container-low'
                          }`}
                        >
                          {tab}
                        </button>
                      ))}
                    </div>

                    <div className="max-h-80 overflow-y-auto divide-y divide-outline-variant">
                      {filteredNotifs.length ? (
                        filteredNotifs.map((n) => (
                          <div
                            key={n.id}
                            className={`p-gutter-md flex items-start gap-gutter-sm ${
                              n.read ? 'bg-surface-container-lowest' : 'bg-primary-container/25'
                            }`}
                          >
                            <span
                              className={`material-symbols-outlined text-title-md ${n.tone} shrink-0 mt-0.5`}
                              aria-hidden="true"
                            >
                              {n.icon}
                            </span>
                            <div className="flex-1 min-w-0 flex flex-col gap-gutter-xs">
                              <div className="flex items-start justify-between gap-gutter-xs">
                                <span className="font-label text-label-md text-on-surface">
                                  {n.title}
                                </span>
                                {!n.read && (
                                  <span
                                    className="w-2 h-2 rounded-full bg-secondary shrink-0 mt-1.5"
                                    aria-label="Unread"
                                  />
                                )}
                              </div>
                              <p className="font-body text-body-sm text-on-surface-variant">
                                {n.desc}
                              </p>
                              <div className="flex flex-wrap items-center justify-between gap-gutter-xs pt-1">
                                <span className="font-mono text-[11px] text-on-surface-variant">
                                  {n.time}
                                </span>
                                <div className="flex items-center gap-gutter-sm">
                                  {!n.read && (
                                    <button
                                      type="button"
                                      onClick={() => markRead(n.id)}
                                      className="font-label text-label-sm text-on-surface-variant hover:text-primary cursor-pointer"
                                    >
                                      Mark as Read
                                    </button>
                                  )}
                                  <button
                                    type="button"
                                    onClick={() => {
                                      markRead(n.id);
                                      setNotifOpen(false);
                                      navigate(n.targetRoute);
                                    }}
                                    className="font-label text-label-sm text-primary hover:underline cursor-pointer"
                                  >
                                    {n.actionLabel}
                                  </button>
                                </div>
                              </div>
                            </div>
                          </div>
                        ))
                      ) : (
                        <p className="p-gutter-lg text-center font-body text-body-sm text-on-surface-variant">
                          No notifications in this view.
                        </p>
                      )}
                    </div>

                    <footer className="px-gutter-md py-gutter-sm border-t border-outline-variant bg-surface-container-low text-center">
                      <button
                        type="button"
                        onClick={() => {
                          setNotifOpen(false);
                          setAllNotifModalOpen(true);
                        }}
                        className="font-label text-label-md text-primary hover:underline cursor-pointer"
                      >
                        View All Notifications
                      </button>
                    </footer>
                  </div>
                )}
              </div>

              {/* Profile Menu */}
              <div ref={profileRef} className="relative hidden sm:block">
                <button
                  type="button"
                  onClick={() => {
                    setNotifOpen(false);
                    setProfileOpen((o) => !o);
                  }}
                  aria-haspopup="menu"
                  aria-expanded={profileOpen}
                  className="inline-flex items-center gap-gutter-xs rounded border border-outline-variant bg-surface-container-lowest px-gutter-sm py-gutter-xs hover:bg-surface-container-low cursor-pointer transition-colors"
                >
                  <span className="w-7 h-7 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center font-label text-label-sm">
                    {profileInitials}
                  </span>
                  <span className="font-label text-label-md text-on-surface">{profileName}</span>
                  <span
                    className="material-symbols-outlined text-body-md text-on-surface-variant"
                    aria-hidden="true"
                  >
                    expand_more
                  </span>
                </button>

                {profileOpen && (
                  <div
                    role="menu"
                    className="absolute right-0 mt-2 w-56 bg-surface-container-lowest border border-outline-variant rounded-md shadow-lg z-50 py-1 meridian-surface-in"
                  >
                    <div className="px-gutter-md py-gutter-sm border-b border-outline-variant">
                      <p className="font-label text-label-md text-on-surface">{profileName}</p>
                      <p className="font-body text-body-sm text-on-surface-variant truncate">
                        {profileEmail}
                      </p>
                    </div>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setProfileOpen(false);
                        navigate('dashboard');
                      }}
                      className="w-full flex items-center gap-gutter-sm px-gutter-md py-gutter-sm font-body text-body-md text-on-surface hover:bg-surface-container-low cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-title-md text-primary" aria-hidden="true">
                        dashboard
                      </span>
                      <span>Workspace Overview</span>
                    </button>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setProfileOpen(false);
                        navigate('learners');
                      }}
                      className="w-full flex items-center gap-gutter-sm px-gutter-md py-gutter-sm font-body text-body-md text-on-surface hover:bg-surface-container-low cursor-pointer"
                    >
                      <span
                        className="material-symbols-outlined text-title-md text-on-surface-variant"
                        aria-hidden="true"
                      >
                        group
                      </span>
                      <span>Learner Directory</span>
                    </button>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setProfileOpen(false);
                        setAllNotifModalOpen(true);
                      }}
                      className="w-full flex items-center gap-gutter-sm px-gutter-md py-gutter-sm font-body text-body-md text-on-surface hover:bg-surface-container-low cursor-pointer"
                    >
                      <span
                        className="material-symbols-outlined text-title-md text-on-surface-variant"
                        aria-hidden="true"
                      >
                        notifications
                      </span>
                      <span>Notifications</span>
                    </button>
                    <div className="border-t border-outline-variant mt-1 pt-1">
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setProfileOpen(false);
                          showToast('Signed in to Meridian Learn workspace.', 'info');
                        }}
                        className="w-full flex items-center gap-gutter-sm px-gutter-md py-gutter-sm font-body text-body-md text-error hover:bg-error-container cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                          logout
                        </span>
                        <span>Sign Out</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </header>

          {subHeader}

          {/* Main Scrollable Content */}
          <main className="flex-1 p-gutter-md sm:p-gutter-lg lg:p-gutter-xl max-w-[1280px] w-full mx-auto flex flex-col gap-gutter-lg">
            {children}
          </main>
        </div>
      </div>

      {/* Persistent Footer */}
      <footer className="w-full bg-surface-container-lowest border-t border-outline-variant px-gutter-md lg:px-gutter-xl py-gutter-md">
        <div className="w-full flex flex-wrap items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-sm">
            <span className="font-label text-label-md text-on-surface">Meridian Learn</span>
            <span className="text-outline-variant" aria-hidden="true">
              ·
            </span>
            <span className="font-body text-body-sm text-on-surface-variant">
              AI Quiz &amp; Assessment Platform
            </span>
          </div>
          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap items-center gap-gutter-md font-label text-label-sm text-on-surface-variant"
          >
            <button type="button" onClick={() => navigate('dashboard')} className="hover:text-primary cursor-pointer">
              Dashboard
            </button>
            <button type="button" onClick={() => navigate('material')} className="hover:text-primary cursor-pointer">
              Courses
            </button>
            <button type="button" onClick={() => navigate('learners')} className="hover:text-primary cursor-pointer">
              Learners
            </button>
            <button type="button" onClick={() => navigate('quizzes')} className="hover:text-primary cursor-pointer">
              Quizzes
            </button>
            <button type="button" onClick={() => navigate('assignments')} className="hover:text-primary cursor-pointer">
              Assignments
            </button>
            <button type="button" onClick={() => navigate('ai-quality')} className="hover:text-primary cursor-pointer">
              AI Quality
            </button>
          </nav>
          <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
            © 2026 Meridian Learn
          </span>
        </div>
      </footer>

      {/* View All Notifications Modal */}
      {allNotifModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="all-notif-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-on-surface/50 p-gutter-md sm:p-gutter-lg"
        >
          <div className="bg-surface-container-lowest border border-outline-variant rounded-md w-full max-w-2xl max-h-[85vh] flex flex-col overflow-hidden meridian-surface-in">
            <header className="px-gutter-lg py-gutter-md border-b border-outline-variant flex items-center justify-between gap-gutter-md">
              <div className="flex items-center gap-gutter-sm">
                <h2 id="all-notif-title" className="font-headline text-headline-sm text-on-surface">
                  All Notifications
                </h2>
                <span className="rounded-full bg-secondary-container text-on-secondary-container px-2 py-0.5 font-mono text-[11px] tabular-nums">
                  {unreadCount} unread
                </span>
              </div>
              <div className="flex items-center gap-gutter-sm">
                <button
                  type="button"
                  onClick={markAllRead}
                  className="font-label text-label-sm text-primary hover:underline cursor-pointer"
                >
                  Mark All as Read
                </button>
                <button
                  type="button"
                  onClick={() => setAllNotifModalOpen(false)}
                  aria-label="Close"
                  className="inline-flex items-center justify-center w-8 h-8 rounded border border-outline-variant text-on-surface hover:bg-surface-container-low cursor-pointer"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    close
                  </span>
                </button>
              </div>
            </header>
            <div className="divide-y divide-outline-variant overflow-y-auto flex-1">
              {notifications.map((n) => (
                <div
                  key={n.id}
                  className={`p-gutter-md flex items-start gap-gutter-sm ${
                    n.read ? 'bg-surface-container-lowest' : 'bg-primary-container/25'
                  }`}
                >
                  <span
                    className={`material-symbols-outlined text-title-md ${n.tone} shrink-0 mt-0.5`}
                    aria-hidden="true"
                  >
                    {n.icon}
                  </span>
                  <div className="flex-1 min-w-0 flex flex-col gap-gutter-xs">
                    <div className="flex items-start justify-between gap-gutter-xs">
                      <span className="font-label text-label-md text-on-surface">{n.title}</span>
                      {!n.read && (
                        <span
                          className="w-2 h-2 rounded-full bg-secondary shrink-0 mt-1.5"
                          aria-label="Unread"
                        />
                      )}
                    </div>
                    <p className="font-body text-body-sm text-on-surface-variant">{n.desc}</p>
                    <div className="flex flex-wrap items-center justify-between gap-gutter-xs pt-1">
                      <span className="font-mono text-[11px] text-on-surface-variant">
                        {n.time}
                      </span>
                      <div className="flex items-center gap-gutter-sm">
                        {!n.read && (
                          <button
                            type="button"
                            onClick={() => markRead(n.id)}
                            className="font-label text-label-sm text-on-surface-variant hover:text-primary cursor-pointer"
                          >
                            Mark as Read
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            markRead(n.id);
                            setAllNotifModalOpen(false);
                            navigate(n.targetRoute);
                          }}
                          className="font-label text-label-sm text-primary hover:underline cursor-pointer"
                        >
                          {n.actionLabel}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Global Toast Notification */}
      {toast && (
        <div
          role="status"
          className={`fixed bottom-6 right-6 z-50 rounded-md px-gutter-md py-gutter-sm flex items-center gap-gutter-sm shadow-lg meridian-enter ${
            toast.tone === 'error'
              ? 'bg-error text-on-error'
              : toast.tone === 'success'
              ? 'bg-success text-on-success'
              : 'bg-on-surface text-pure-white'
          }`}
        >
          <span
            className="material-symbols-outlined text-title-md shrink-0"
            aria-hidden="true"
          >
            {toast.tone === 'error'
              ? 'error'
              : toast.tone === 'success'
              ? 'check_circle'
              : 'info'}
          </span>
          <span className="font-body text-body-md">{toast.message}</span>
          <button
            type="button"
            onClick={clearToast}
            aria-label="Dismiss notification"
            className="opacity-80 hover:opacity-100 cursor-pointer ml-1"
          >
            <span className="material-symbols-outlined text-body-md" aria-hidden="true">
              close
            </span>
          </button>
        </div>
      )}
    </div>
  );
}
