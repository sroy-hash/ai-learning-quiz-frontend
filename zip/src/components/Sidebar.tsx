import React from 'react';
import {
  LayoutDashboard,
  BookOpen,
  ClipboardList,
  HelpCircle,
  TrendingUp,
  Sparkles,
  Settings,
  LogOut,
  ChevronLeft,
  GraduationCap,
  MessageSquareText,
  X,
} from 'lucide-react';
import { NavRoute } from '../types';

interface SidebarProps {
  activeRoute: NavRoute;
  onNavigate: (route: NavRoute) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  pendingAssignmentsCount: number;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onLogout: () => void;
  showExpandHistoryBtn?: boolean;
  onExpandHistory?: () => void;
}

interface NavItemDef {
  route: NavRoute;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  matchRoutes?: NavRoute[];
  badge?: number;
  tintSecondary?: boolean;
}

export function Sidebar({
  activeRoute,
  onNavigate,
  collapsed,
  onToggleCollapse,
  pendingAssignmentsCount,
  mobileOpen,
  onCloseMobile,
  onLogout,
  showExpandHistoryBtn,
  onExpandHistory,
}: SidebarProps) {
  const navItems: NavItemDef[] = [
    { route: NavRoute.Dashboard, label: 'Dashboard', icon: LayoutDashboard },
    { route: NavRoute.Courses, label: 'My Courses', icon: BookOpen },
    {
      route: NavRoute.Assignments,
      label: 'Assignments',
      icon: ClipboardList,
      badge: pendingAssignmentsCount > 0 ? pendingAssignmentsCount : undefined,
    },
    {
      route: NavRoute.Quizzes,
      label: 'Quizzes',
      icon: HelpCircle,
      matchRoutes: [NavRoute.Quizzes, NavRoute.TakeQuiz, NavRoute.QuizResult],
    },
    { route: NavRoute.Progress, label: 'My Progress', icon: TrendingUp },
    {
      route: NavRoute.AiTutor,
      label: 'AI Tutor',
      icon: Sparkles,
      tintSecondary: true,
    },
  ];

  const isActive = (item: NavItemDef) => {
    if (item.matchRoutes) return item.matchRoutes.includes(activeRoute);
    return activeRoute === item.route;
  };

  const renderNavContent = (isMobileDrawer: boolean) => {
    const isCollapsed = isMobileDrawer ? false : collapsed;

    return (
      <div className="flex flex-col justify-between h-full">
        <div className="flex flex-col gap-6">
          {/* Brand & Collapse / Close Toggle */}
          <div
            className={`flex items-center pt-1 ${
              isCollapsed ? 'flex-col gap-2.5 justify-center' : 'justify-between gap-1.5'
            }`}
          >
            <button
              type="button"
              onClick={() => {
                onNavigate(NavRoute.Dashboard);
                if (isMobileDrawer) onCloseMobile();
              }}
              className="flex items-center gap-2 min-w-0 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded"
            >
              <div className="w-8 h-8 rounded bg-primary text-on-primary flex items-center justify-center shrink-0">
                <GraduationCap className="w-4 h-4" aria-hidden="true" />
              </div>
              {!isCollapsed && (
                <div className="min-w-0">
                  <span className="block font-headline text-title-md text-on-surface leading-tight whitespace-nowrap">
                    Meridian Learn
                  </span>
                  <span className="block font-body text-body-sm text-on-surface-variant whitespace-nowrap">
                    Learner Portal
                  </span>
                </div>
              )}
            </button>

            {isMobileDrawer ? (
              <button
                type="button"
                onClick={onCloseMobile}
                aria-label="Close navigation menu"
                className="w-8 h-8 rounded border border-outline-variant bg-surface-container-lowest text-on-surface-variant hover:text-on-surface flex items-center justify-center shrink-0"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            ) : (
              <button
                type="button"
                onClick={onToggleCollapse}
                aria-label={isCollapsed ? 'Expand navigation bar' : 'Collapse navigation bar'}
                aria-expanded={!isCollapsed}
                className="w-7 h-7 rounded border border-outline-variant bg-surface-container-lowest text-on-surface-variant hover:text-on-surface hover:border-outline flex items-center justify-center shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <ChevronLeft
                  className={`w-4 h-4 transition-transform duration-200 ${
                    isCollapsed ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>
            )}
          </div>

          {/* Primary Nav */}
          <nav aria-label="Learner navigation" className="flex flex-col gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = isActive(item);
              return (
                <button
                  key={item.route}
                  type="button"
                  title={
                    item.badge ? `${item.label} (${item.badge} pending)` : item.label
                  }
                  aria-current={active ? 'page' : undefined}
                  onClick={() => {
                    onNavigate(item.route);
                    if (isMobileDrawer) onCloseMobile();
                  }}
                  className={`relative flex items-center rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                    isCollapsed
                      ? 'justify-center py-2.5 px-0'
                      : 'justify-between gap-2 px-4 py-2.5'
                  } ${
                    active
                      ? 'bg-primary text-on-primary'
                      : 'text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface'
                  }`}
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <Icon
                      className={`w-5 h-5 shrink-0 ${
                        !active && item.tintSecondary ? 'text-secondary' : ''
                      }`}
                      aria-hidden="true"
                    />
                    {!isCollapsed && (
                      <span className="font-label text-label-lg whitespace-nowrap truncate">
                        {item.label}
                      </span>
                    )}
                  </span>
                  {!isCollapsed && item.badge !== undefined && (
                    <span className="font-label text-label-sm px-1.5 py-0.5 rounded-full bg-warning-container text-on-warning-container tabular-nums shrink-0">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}

            {!isMobileDrawer && showExpandHistoryBtn && onExpandHistory && (
              <button
                type="button"
                onClick={onExpandHistory}
                title="Recent conversations"
                aria-label="Open recent conversations"
                className={`mt-1 flex items-center rounded bg-primary-container text-on-primary-container border border-primary/20 font-label text-label-md hover:bg-primary-container/80 ${
                  isCollapsed ? 'justify-center py-2 px-0' : 'gap-2 px-4 py-2 text-left'
                }`}
              >
                <MessageSquareText className="w-5 h-5 shrink-0" aria-hidden="true" />
                {!isCollapsed && (
                  <span className="truncate">Recent conversations</span>
                )}
              </button>
            )}
          </nav>
        </div>

        {/* Bottom Utility Nav */}
        <div className="flex flex-col gap-1 pt-4 border-t border-outline-variant">
          <button
            type="button"
            title="Settings"
            aria-current={activeRoute === NavRoute.Settings ? 'page' : undefined}
            onClick={() => {
              onNavigate(NavRoute.Settings);
              if (isMobileDrawer) onCloseMobile();
            }}
            className={`flex items-center rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
              isCollapsed ? 'justify-center py-2 px-0' : 'gap-2 px-4 py-2'
            } ${
              activeRoute === NavRoute.Settings
                ? 'bg-primary text-on-primary'
                : 'text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface'
            }`}
          >
            <Settings className="w-5 h-5 shrink-0" aria-hidden="true" />
            {!isCollapsed && (
              <span className="font-label text-label-lg whitespace-nowrap">
                Settings
              </span>
            )}
          </button>

          <button
            type="button"
            title="Help and Support"
            aria-current={activeRoute === NavRoute.Help ? 'page' : undefined}
            onClick={() => {
              onNavigate(NavRoute.Help);
              if (isMobileDrawer) onCloseMobile();
            }}
            className={`flex items-center rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
              isCollapsed ? 'justify-center py-2 px-0' : 'gap-2 px-4 py-2'
            } ${
              activeRoute === NavRoute.Help
                ? 'bg-primary text-on-primary'
                : 'text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface'
            }`}
          >
            <HelpCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
            {!isCollapsed && (
              <span className="font-label text-label-lg whitespace-nowrap">
                Help and Support
              </span>
            )}
          </button>

          <button
            type="button"
            title="Logout"
            onClick={() => {
              onLogout();
              if (isMobileDrawer) onCloseMobile();
            }}
            className={`flex items-center rounded text-error hover:bg-error-container/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-error ${
              isCollapsed ? 'justify-center py-2 px-0' : 'gap-2 px-4 py-2'
            }`}
          >
            <LogOut className="w-5 h-5 shrink-0" aria-hidden="true" />
            {!isCollapsed && (
              <span className="font-label text-label-lg whitespace-nowrap">
                Logout
              </span>
            )}
          </button>
        </div>
      </div>
    );
  };

  return (
    <>
      {/* Desktop collapsible sidebar */}
      <aside
        aria-label="Primary navigation"
        className={`hidden md:flex flex-col shrink-0 bg-surface-container-lowest border-r border-outline-variant ml-sidebar-transition sticky top-0 h-screen ${
          collapsed ? 'w-[72px] px-2.5 py-4' : 'w-[240px] p-4'
        }`}
      >
        {renderNavContent(false)}
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div
          className="md:hidden fixed inset-0 z-50 flex"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
        >
          <div
            className="fixed inset-0 bg-on-surface/45 ml-modal-backdrop"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-[264px] max-w-[82vw] bg-surface-container-lowest border-r border-outline-variant p-4 h-full shadow-xl ml-drawer-left">
            {renderNavContent(true)}
          </aside>
        </div>
      )}
    </>
  );
}
