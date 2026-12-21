import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  BarChart3,
  BookOpen,
  ChevronDown,
  ChevronLeft,
  ClipboardList,
  FolderOpen,
  GraduationCap,
  HelpCircle,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  ShieldCheck,
  Sparkles,
  SlidersHorizontal,
  User,
  Users,
  X,
} from 'lucide-react';
import type { NavRoute, NotificationItem, ProfileData } from '../types';
import { NotificationCenter } from './NotificationCenter';

interface AppShellProps {
  activeRoute: NavRoute;
  breadcrumbParent: string;
  breadcrumbCurrent: string;
  showBackToAssignments?: boolean;
  showCourseTabs?: boolean;
  sidebarCollapsed: boolean;
  onToggleSidebar: () => void;
  onNavigate: (route: NavRoute, sectionHash?: string) => void;
  profile: ProfileData;
  notifications: NotificationItem[];
  onMarkRead: (id: string) => void;
  onMarkAllRead: () => void;
  onSignOutToast: () => void;
  children: React.ReactNode;
}

const NAV_ITEMS: { id: NavRoute; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'courses', label: 'My Courses', icon: BookOpen },
  { id: 'materials', label: 'Materials & Topics', icon: FolderOpen },
  { id: 'learners', label: 'Learners', icon: Users },
  { id: 'quizzes', label: 'Quizzes', icon: HelpCircle },
  { id: 'assignments', label: 'Assignments', icon: ClipboardList },
  { id: 'analytics', label: 'Results & Analytics', icon: BarChart3 },
  { id: 'tutor', label: 'AI Tutor', icon: Sparkles },
  { id: 'quality', label: 'AI Quality', icon: ShieldCheck },
];

const COURSE_TABS: { id: NavRoute; label: string }[] = [
  { id: 'materials', label: 'Materials' },
  { id: 'courses', label: 'Topics' },
  { id: 'learners', label: 'Learners' },
  { id: 'quizzes', label: 'Quizzes' },
  { id: 'assignments', label: 'Assignments' },
  { id: 'quality', label: 'AI Quality' },
];

export const AppShell: React.FC<AppShellProps> = ({
  activeRoute,
  breadcrumbParent,
  breadcrumbCurrent,
  showBackToAssignments,
  showCourseTabs,
  sidebarCollapsed,
  onToggleSidebar,
  onNavigate,
  profile,
  notifications,
  onMarkRead,
  onMarkAllRead,
  onSignOutToast,
  children,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const isNavActive = (itemId: NavRoute) => {
    if (itemId === 'assignments' && activeRoute === 'grade') return true;
    return itemId === activeRoute;
  };

  const renderSidebarContent = (isMobileDrawer: boolean) => {
    const collapsed = !isMobileDrawer && sidebarCollapsed;
    return (
      <>
        <div className="flex flex-col gap-gutter-xl">
          <div className="flex items-center justify-between gap-gutter-sm">
            <button
              type="button"
              onClick={() => {
                onNavigate('dashboard');
                if (isMobileDrawer) setMobileMenuOpen(false);
              }}
              className={`flex items-center gap-gutter-sm text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded cursor-pointer ${
                collapsed ? 'justify-center w-full' : ''
              }`}
            >
              <span className="inline-flex items-center justify-center w-9 h-9 rounded bg-primary text-on-primary shrink-0">
                <GraduationCap className="w-[18px] h-[18px]" aria-hidden="true" />
              </span>
              {!collapsed && (
                <div className="flex flex-col min-w-0">
                  <span className="font-headline text-headline-sm text-on-surface leading-tight whitespace-nowrap">
                    Meridian Learn
                  </span>
                  <span className="font-label text-label-sm text-on-surface-variant whitespace-nowrap">
                    Trainer Portal
                  </span>
                </div>
              )}
            </button>
            {isMobileDrawer && (
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation menu"
                className="inline-flex items-center justify-center w-8 h-8 rounded border border-outline-variant text-on-surface cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
          </div>

          <nav aria-label="Trainer navigation" className="flex flex-col gap-gutter-xs">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = isNavActive(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onNavigate(item.id);
                    if (isMobileDrawer) setMobileMenuOpen(false);
                  }}
                  title={collapsed ? item.label : undefined}
                  aria-current={active ? 'page' : undefined}
                  className={`flex items-center gap-gutter-sm px-gutter-md py-gutter-sm rounded font-label text-label-md transition-colors cursor-pointer whitespace-nowrap ${
                    collapsed ? 'justify-center px-0' : ''
                  } ${
                    active
                      ? 'bg-primary text-on-primary'
                      : 'text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface'
                  }`}
                >
                  <Icon className="w-[18px] h-[18px] shrink-0" aria-hidden="true" />
                  {!collapsed && <span className="truncate">{item.label}</span>}
                </button>
              );
            })}
            <a href="/assessments.html" title="Quiz Studio"
              className={`flex items-center gap-gutter-sm py-gutter-sm rounded font-label text-label-md text-on-surface-variant hover:bg-surface-container-low ${collapsed ? 'justify-center' : 'px-gutter-md'}`}>
              <ClipboardList className="w-[18px] h-[18px] shrink-0" aria-hidden="true" />
              {!collapsed && <span>Quiz Studio</span>}
            </a>
          </nav>
        </div>

        <div className="pt-gutter-md border-t border-outline-variant flex flex-col gap-gutter-sm">
          <button
            type="button"
            onClick={() => {
              onNavigate('profile');
              if (isMobileDrawer) setMobileMenuOpen(false);
            }}
            className={`flex items-center gap-gutter-sm text-left rounded p-1 -m-1 hover:bg-surface-container-low transition-colors cursor-pointer ${
              collapsed ? 'justify-center' : ''
            }`}
          >
            <div className="w-9 h-9 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center font-label text-label-md shrink-0">
              {profile.initials}
            </div>
            {!collapsed && (
              <div className="flex flex-col min-w-0">
                <span className="font-label text-label-md text-on-surface truncate">
                  {profile.name}
                </span>
                <span className="font-body text-body-sm text-on-surface-variant truncate">
                  Role: {profile.role}
                </span>
              </div>
            )}
          </button>

          <button
            type="button"
            onClick={onSignOutToast}
            className={`flex items-center gap-gutter-sm px-gutter-md py-gutter-sm rounded text-error font-label text-label-lg hover:bg-error-container transition-colors cursor-pointer whitespace-nowrap ${
              collapsed ? 'justify-center px-0' : ''
            }`}
            title={collapsed ? 'Sign Out' : undefined}
          >
            <LogOut className="w-[18px] h-[18px] shrink-0" aria-hidden="true" />
            {!collapsed && <span>Sign Out</span>}
          </button>
        </div>
      </>
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface">
      <div className="flex-1 flex min-w-0">
        {/* Desktop Collapsible Sidebar */}
        <aside
          className={`hidden lg:flex relative shrink-0 bg-surface-container-lowest border-r border-outline-variant flex-col justify-between transition-[width,padding] duration-200 ${
            sidebarCollapsed ? 'w-[72px] px-3 py-gutter-lg' : 'w-60 p-gutter-lg'
          }`}
        >
          <button
            type="button"
            onClick={onToggleSidebar}
            aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-expanded={!sidebarCollapsed}
            className="absolute -right-3.5 top-[72px] z-20 inline-flex items-center justify-center w-7 h-7 rounded-full bg-surface-container-lowest border border-outline-variant text-on-surface-variant hover:text-primary hover:border-outline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary cursor-pointer transition-colors"
          >
            <ChevronLeft
              className={`w-4 h-4 transition-transform duration-200 ${
                sidebarCollapsed ? 'rotate-180' : ''
              }`}
              aria-hidden="true"
            />
          </button>
          {renderSidebarContent(false)}
        </aside>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden fixed inset-0 z-50 flex">
            <div
              className="fixed inset-0 bg-on-surface/40"
              onClick={() => setMobileMenuOpen(false)}
            />
            <aside
              aria-label="Mobile trainer navigation"
              className="meridian-surface-in relative z-10 w-64 max-w-[82vw] overflow-y-auto h-full bg-surface-container-lowest border-r border-outline-variant flex flex-col justify-between p-gutter-lg"
            >
              {renderSidebarContent(true)}
            </aside>
          </div>
        )}

        {/* Main Workspace */}
        <div className="flex-1 min-w-0 flex flex-col">
          {/* Top Utility Header */}
          <header className="sticky top-0 lg:static bg-surface-container-lowest border-b border-outline-variant px-gutter-md lg:px-gutter-xl py-gutter-sm lg:py-gutter-md flex items-center justify-between gap-gutter-md z-30">
            <div className="flex items-center gap-gutter-sm min-w-0">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open navigation menu"
                className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded border border-outline-variant bg-surface-container-lowest text-on-surface shrink-0 cursor-pointer"
              >
                <Menu className="w-[18px] h-[18px]" aria-hidden="true" />
              </button>
              <div className="flex items-center gap-gutter-sm min-w-0 text-label-md font-label">
                <button
                  type="button"
                  onClick={() =>
                    onNavigate(breadcrumbParent === 'Assignments' ? 'assignments' : 'dashboard')
                  }
                  className="hidden sm:inline text-on-surface-variant hover:text-on-surface whitespace-nowrap cursor-pointer"
                >
                  {breadcrumbParent}
                </button>
                <span className="hidden sm:inline text-outline-variant" aria-hidden="true">
                  /
                </span>
                <span className="text-on-surface truncate">{breadcrumbCurrent}</span>
              </div>
            </div>

            <div className="flex items-center gap-gutter-sm shrink-0">
              {showBackToAssignments ? (
                <button
                  type="button"
                  onClick={() => onNavigate('assignments')}
                  className="hidden sm:inline-flex items-center gap-gutter-xs rounded border border-outline-variant bg-surface-container-lowest text-primary px-gutter-md py-gutter-xs font-label text-label-md hover:bg-surface-container-low cursor-pointer whitespace-nowrap"
                >
                  <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                  <span>Back to assignments</span>
                </button>
              ) : (
                <span className="hidden md:inline font-mono text-mono-sm text-on-surface-variant tabular-nums whitespace-nowrap">
                  Wed, Dec 16, 2026
                </span>
              )}

              <NotificationCenter
                notifications={notifications}
                onMarkRead={onMarkRead}
                onMarkAllRead={onMarkAllRead}
                onNavigate={(route) => onNavigate(route)}
              />

              <div ref={profileRef} className="relative">
                <button
                  type="button"
                  onClick={() => setProfileMenuOpen((v) => !v)}
                  aria-haspopup="menu"
                  aria-expanded={profileMenuOpen}
                  className="inline-flex items-center gap-gutter-xs rounded border border-outline-variant bg-surface-container-lowest px-gutter-sm py-gutter-xs hover:bg-surface-container-low transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span className="w-7 h-7 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center font-label text-label-sm shrink-0">
                    {profile.initials}
                  </span>
                  <span className="hidden sm:inline font-label text-label-md text-on-surface">
                    {profile.name}
                  </span>
                  <ChevronDown className="w-4 h-4 text-on-surface-variant" aria-hidden="true" />
                </button>

                {profileMenuOpen && (
                  <div
                    role="menu"
                    className="meridian-surface-in absolute right-0 mt-2 w-56 bg-surface-container-lowest border border-outline-variant rounded-md shadow-lg z-50 py-1"
                  >
                    <div className="px-gutter-md py-gutter-sm border-b border-outline-variant">
                      <p className="font-label text-label-md text-on-surface truncate">
                        {profile.name}
                      </p>
                      <p className="font-body text-body-sm text-on-surface-variant truncate">
                        {profile.email}
                      </p>
                    </div>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setProfileMenuOpen(false);
                        onNavigate('profile');
                      }}
                      className="w-full flex items-center gap-gutter-sm px-gutter-md py-gutter-sm font-body text-body-md text-on-surface hover:bg-surface-container-low text-left cursor-pointer"
                    >
                      <User className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
                      <span>View Profile</span>
                    </button>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setProfileMenuOpen(false);
                        onNavigate('profile', 'preferences');
                      }}
                      className="w-full flex items-center gap-gutter-sm px-gutter-md py-gutter-sm font-body text-body-md text-on-surface hover:bg-surface-container-low text-left cursor-pointer"
                    >
                      <SlidersHorizontal
                        className="w-4 h-4 text-on-surface-variant shrink-0"
                        aria-hidden="true"
                      />
                      <span>Notification Preferences</span>
                    </button>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setProfileMenuOpen(false);
                        onNavigate('profile', 'account');
                      }}
                      className="w-full flex items-center gap-gutter-sm px-gutter-md py-gutter-sm font-body text-body-md text-on-surface hover:bg-surface-container-low text-left cursor-pointer"
                    >
                      <Settings
                        className="w-4 h-4 text-on-surface-variant shrink-0"
                        aria-hidden="true"
                      />
                      <span>Account Settings</span>
                    </button>
                    <div className="border-t border-outline-variant mt-1 pt-1">
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setProfileMenuOpen(false);
                          onSignOutToast();
                        }}
                        className="w-full flex items-center gap-gutter-sm px-gutter-md py-gutter-sm font-body text-body-md text-error hover:bg-error-container text-left cursor-pointer"
                      >
                        <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </header>

          {/* Optional Course Sub-Navigation Tabs (AI Quality Report design) */}
          {showCourseTabs && (
            <nav
              aria-label="Course navigation"
              className="bg-surface-container-lowest border-b border-outline-variant px-gutter-md lg:px-gutter-xl flex items-center gap-gutter-lg overflow-x-auto"
            >
              {COURSE_TABS.map((tab) => {
                const active = tab.id === activeRoute;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    aria-current={active ? 'page' : undefined}
                    onClick={() => onNavigate(tab.id)}
                    className={`py-gutter-sm border-b-2 font-label text-label-md whitespace-nowrap transition-colors cursor-pointer ${
                      active
                        ? 'border-primary text-primary'
                        : 'border-transparent text-on-surface-variant hover:text-on-surface'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </nav>
          )}

          {/* Main View Content */}
          <main className="flex-1 max-w-[1280px] w-full mx-auto px-gutter-md lg:px-gutter-xl py-gutter-lg lg:py-gutter-xl pb-20 flex flex-col gap-gutter-lg lg:gap-gutter-xl">
            {children}
          </main>
        </div>
      </div>

      {/* Footer */}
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
            <button
              type="button"
              onClick={() => onNavigate('dashboard')}
              className="hover:text-primary cursor-pointer"
            >
              Dashboard
            </button>
            <button
              type="button"
              onClick={() => onNavigate('courses')}
              className="hover:text-primary cursor-pointer"
            >
              Courses
            </button>
            <button
              type="button"
              onClick={() => onNavigate('learners')}
              className="hover:text-primary cursor-pointer"
            >
              Learners
            </button>
            <button
              type="button"
              onClick={() => onNavigate('quality')}
              className="hover:text-primary cursor-pointer"
            >
              AI Quality
            </button>
            <button
              type="button"
              onClick={() => onNavigate('profile')}
              className="hover:text-primary cursor-pointer"
            >
              Profile
            </button>
          </nav>
          <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
            © 2026 Meridian Learn
          </span>
        </div>
      </footer>
    </div>
  );
};
