import React, { useEffect, useRef, useState } from 'react';
import { useApp } from '../context/AppContext';
import { ScreenId, UserRole } from '../types';
import { Icon } from './Icon';

interface WorkspaceShellProps {
  breadcrumbs: Array<{ label: string; onClick?: () => void }>;
  children: React.ReactNode;
}

interface NavItem {
  id: ScreenId;
  label: string;
  icon: string;
  staffOnly?: boolean;
  adminOnly?: boolean;
}

const WORKSPACE_NAV: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: 'dashboard' },
  { id: 'courses', label: 'Courses', icon: 'menu_book' },
  { id: 'team', label: 'Team Members', icon: 'group', adminOnly: true },
  { id: 'quizzes', label: 'Quizzes', icon: 'quiz' },
  { id: 'assignments', label: 'Assignments', icon: 'assignment' },
  { id: 'analytics', label: 'Analytics', icon: 'insights', staffOnly: true },
];

const ADMIN_NAV: NavItem[] = [
  { id: 'invitations', label: 'Invitations', icon: 'mail', adminOnly: true },
  { id: 'usage', label: 'AI Usage & Cost', icon: 'token', adminOnly: true },
  { id: 'settings', label: 'Organisation Settings', icon: 'settings', adminOnly: true },
];

export function WorkspaceShell({ breadcrumbs, children }: WorkspaceShellProps) {
  const {
    data,
    activeOrg,
    currentUser,
    screen,
    toast,
    dismissToast,
    navigate,
    switchOrg,
    switchRole,
    logout,
  } = useApp();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sidebarMenuOpen, setSidebarMenuOpen] = useState(false);
  const [topbarMenuOpen, setTopbarMenuOpen] = useState(false);
  const topbarRef = useRef<HTMLDivElement>(null);
  const sidebarMenuRef = useRef<HTMLDivElement>(null);

  const role: UserRole = currentUser?.role ?? 'admin';
  const roleLabel = role.charAt(0).toUpperCase() + role.slice(1);
  const isAdmin = role === 'admin';
  const isStaff = role === 'admin' || role === 'trainer';

  const visibleWorkspaceNav = WORKSPACE_NAV.filter((item) => {
    if (item.adminOnly && !isAdmin) return false;
    if (item.staffOnly && !isStaff) return false;
    return true;
  });

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (topbarRef.current && !topbarRef.current.contains(e.target as Node)) {
        setTopbarMenuOpen(false);
      }
      if (sidebarMenuRef.current && !sidebarMenuRef.current.contains(e.target as Node)) {
        setSidebarMenuOpen(false);
      }
    };
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  const activeNavId: ScreenId = screen === 'course-detail' ? 'courses' : screen;

  const handleNav = (id: ScreenId) => {
    setMobileMenuOpen(false);
    navigate(id);
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-surface">
      {/* Desktop Collapsible Left Sidebar */}
      <aside
        className={`hidden lg:flex shrink-0 min-h-screen sticky top-0 h-screen bg-surface-container-lowest border-r border-outline-variant flex-col justify-between p-gutter-md transition-[width] duration-200 ease-out ${
          collapsed ? 'w-[76px]' : 'w-64'
        }`}
      >
        <div className="flex flex-col gap-gutter-lg overflow-y-auto">
          <div className="flex flex-col gap-gutter-sm">
            <div
              className={`flex items-center gap-gutter-sm ${
                collapsed ? 'justify-center' : 'justify-between'
              }`}
            >
              <button
                type="button"
                onClick={() => navigate('dashboard')}
                className="flex items-center gap-gutter-sm min-w-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded"
              >
                <span className="inline-flex items-center justify-center w-9 h-9 rounded bg-primary text-on-primary shrink-0">
                  <Icon name="school" className="text-title-md" />
                </span>
                {!collapsed && (
                  <div className="flex flex-col min-w-0 text-left">
                    <span className="font-headline text-headline-sm text-on-surface truncate">
                      Meridian Learn
                    </span>
                    <span className="font-label text-label-sm text-on-surface-variant truncate">
                      {activeOrg.name}
                    </span>
                  </div>
                )}
              </button>
              {!collapsed && (
                <button
                  type="button"
                  onClick={() => setCollapsed(true)}
                  aria-label="Collapse sidebar"
                  aria-expanded="true"
                  className="inline-flex items-center justify-center w-8 h-8 rounded text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface shrink-0"
                >
                  <Icon name="dock_to_left" className="text-title-md" />
                </button>
              )}
            </div>

            {collapsed && (
              <button
                type="button"
                onClick={() => setCollapsed(false)}
                aria-label="Expand sidebar"
                aria-expanded="false"
                className="mx-auto inline-flex items-center justify-center w-8 h-8 rounded text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface"
              >
                <Icon name="dock_to_right" className="text-title-md" />
              </button>
            )}

            {!collapsed && (
              <div className="rounded bg-surface-container-low border border-outline-variant px-gutter-sm py-gutter-xs flex items-center justify-between gap-gutter-xs">
                <span className="font-label text-label-sm text-on-surface-variant truncate">
                  Workspace
                </span>
                <span className="font-label text-label-sm text-primary truncate">
                  {activeOrg.workspace}
                </span>
              </div>
            )}
          </div>

          <nav aria-label="Primary navigation" className="flex flex-col gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              {!collapsed && (
                <span className="px-gutter-sm font-label text-label-sm uppercase tracking-wider text-on-surface-variant">
                  Workspace
                </span>
              )}
              {visibleWorkspaceNav.map((item) => {
                const isActive = activeNavId === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    title={item.label}
                    aria-current={isActive ? 'page' : undefined}
                    onClick={() => handleNav(item.id)}
                    className={`flex items-center gap-gutter-sm py-gutter-sm rounded font-label text-label-lg ${
                      collapsed ? 'justify-center px-2' : 'px-gutter-sm'
                    } ${
                      isActive
                        ? 'bg-primary text-on-primary'
                        : 'text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface'
                    }`}
                  >
                    <Icon name={item.icon} className="text-title-md shrink-0" />
                    {!collapsed && <span className="truncate">{item.label}</span>}
                  </button>
                );
              })}
            </div>

            {isAdmin && (
              <div className="flex flex-col gap-gutter-xs">
                {!collapsed && (
                  <span className="px-gutter-sm font-label text-label-sm uppercase tracking-wider text-on-surface-variant">
                    Administration
                  </span>
                )}
                {ADMIN_NAV.map((item) => {
                  const isActive = activeNavId === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      title={item.label}
                      aria-current={isActive ? 'page' : undefined}
                      onClick={() => handleNav(item.id)}
                      className={`flex items-center gap-gutter-sm py-gutter-sm rounded font-label text-label-lg ${
                        collapsed ? 'justify-center px-2' : 'px-gutter-sm'
                      } ${
                        isActive
                          ? 'bg-primary text-on-primary'
                          : 'text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface'
                      }`}
                    >
                      <Icon name={item.icon} className="text-title-md shrink-0" />
                      {!collapsed && <span className="truncate">{item.label}</span>}
                    </button>
                  );
                })}
              </div>
            )}
          </nav>
        </div>

        {/* Sidebar Profile */}
        <div ref={sidebarMenuRef} className="relative pt-gutter-md border-t border-outline-variant">
          <div
            className={`flex items-center gap-gutter-sm ${
              collapsed ? 'justify-center' : 'justify-between'
            }`}
          >
            <div className="flex items-center gap-gutter-sm min-w-0">
              <div className="w-9 h-9 rounded-full bg-primary text-on-primary flex items-center justify-center font-label text-label-md shrink-0">
                {currentUser?.initials ?? 'ST'}
              </div>
              {!collapsed && (
                <div className="flex flex-col min-w-0">
                  <span className="font-label text-label-md text-on-surface truncate">
                    {currentUser?.name ?? 'Sana Tiwari'}
                  </span>
                  <span className="font-body text-body-sm text-on-surface-variant truncate">
                    {roleLabel}
                  </span>
                </div>
              )}
            </div>
            {!collapsed && (
              <button
                type="button"
                aria-label="Account menu"
                aria-expanded={sidebarMenuOpen}
                onClick={(e) => {
                  e.stopPropagation();
                  setSidebarMenuOpen((v) => !v);
                }}
                className="inline-flex items-center justify-center w-8 h-8 rounded text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface"
              >
                <Icon name="more_vert" className="text-title-md" />
              </button>
            )}
          </div>

          {sidebarMenuOpen && !collapsed && (
            <div className="absolute bottom-14 left-0 right-0 bg-surface-container-lowest border border-outline-variant rounded-md shadow-lg p-gutter-xs flex flex-col gap-gutter-xs z-30">
              <button
                type="button"
                onClick={() => {
                  setSidebarMenuOpen(false);
                  navigate('landing');
                }}
                className="flex items-center gap-gutter-sm px-gutter-sm py-gutter-xs rounded text-on-surface font-body text-body-sm hover:bg-surface-container-low text-left"
              >
                <Icon name="home" className="text-title-md text-on-surface-variant" />
                <span>Public Landing Page</span>
              </button>
              {isAdmin && (
                <button
                  type="button"
                  onClick={() => {
                    setSidebarMenuOpen(false);
                    navigate('settings');
                  }}
                  className="flex items-center gap-gutter-sm px-gutter-sm py-gutter-xs rounded text-on-surface font-body text-body-sm hover:bg-surface-container-low text-left"
                >
                  <Icon name="manage_accounts" className="text-title-md text-on-surface-variant" />
                  <span>Organisation Settings</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setSidebarMenuOpen(false);
                  logout();
                }}
                className="flex items-center gap-gutter-sm px-gutter-sm py-gutter-xs rounded text-error font-label text-label-md hover:bg-error-container text-left"
              >
                <Icon name="logout" className="text-title-md" />
                <span>Log out</span>
              </button>
            </div>
          )}
        </div>
      </aside>

      {/* Main Workspace Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Mobile Top App Bar */}
        <header className="lg:hidden sticky top-0 z-20 bg-surface-container-lowest border-b border-outline-variant px-gutter-md py-gutter-sm flex items-center justify-between gap-gutter-sm">
          <div className="flex items-center gap-gutter-sm">
            <button
              type="button"
              aria-label="Open navigation menu"
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="inline-flex items-center justify-center w-10 h-10 rounded bg-surface-container-lowest text-on-surface border border-outline-variant hover:bg-surface-container-low"
            >
              <Icon name={mobileMenuOpen ? 'close' : 'menu'} className="text-title-md" />
            </button>
            <button
              type="button"
              onClick={() => navigate('dashboard')}
              className="flex items-center gap-gutter-xs"
            >
              <span className="inline-flex items-center justify-center w-8 h-8 rounded bg-primary text-on-primary">
                <Icon name="school" className="text-title-md" />
              </span>
              <span className="font-headline text-headline-sm text-on-surface">
                Meridian Learn
              </span>
            </button>
          </div>
          <div className="flex items-center gap-gutter-xs">
            <span className="inline-flex items-center rounded-full bg-primary-container text-on-primary-container px-gutter-sm py-1 font-label text-label-sm">
              {roleLabel}
            </span>
            <div className="w-9 h-9 rounded-full bg-primary text-on-primary flex items-center justify-center font-label text-label-sm">
              {currentUser?.initials ?? 'ST'}
            </div>
          </div>
        </header>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <nav
            aria-label="Mobile navigation"
            className="lg:hidden bg-surface-container-lowest border-b border-outline-variant px-gutter-md py-gutter-md flex flex-col gap-gutter-sm"
          >
            <div className="flex items-center justify-between px-gutter-sm py-gutter-xs rounded bg-surface-container-low border border-outline-variant">
              <span className="font-label text-label-sm text-on-surface-variant truncate">
                {activeOrg.name}
              </span>
              <span className="font-label text-label-sm text-primary shrink-0">
                {activeOrg.workspace}
              </span>
            </div>

            <span className="px-gutter-sm font-label text-label-sm uppercase tracking-wider text-on-surface-variant">
              Workspace
            </span>
            {visibleWorkspaceNav.map((item) => {
              const isActive = activeNavId === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  className={`flex items-center gap-gutter-sm px-gutter-sm py-gutter-sm rounded font-label text-label-lg text-left ${
                    isActive
                      ? 'bg-primary text-on-primary'
                      : 'text-on-surface-variant hover:bg-surface-container-low'
                  }`}
                >
                  <Icon name={item.icon} className="text-title-md" />
                  <span>{item.label}</span>
                </button>
              );
            })}

            {isAdmin && (
              <>
                <span className="px-gutter-sm pt-gutter-xs font-label text-label-sm uppercase tracking-wider text-on-surface-variant">
                  Administration
                </span>
                {ADMIN_NAV.map((item) => {
                  const isActive = activeNavId === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleNav(item.id)}
                      className={`flex items-center gap-gutter-sm px-gutter-sm py-gutter-sm rounded font-label text-label-lg text-left ${
                        isActive
                          ? 'bg-primary text-on-primary'
                          : 'text-on-surface-variant hover:bg-surface-container-low'
                      }`}
                    >
                      <Icon name={item.icon} className="text-title-md" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </>
            )}

            <div className="pt-gutter-xs border-t border-outline-variant flex items-center justify-between gap-gutter-xs">
              <span className="px-gutter-sm font-label text-label-sm text-on-surface-variant">
                Role view
              </span>
              <div className="flex gap-1">
                {(['admin', 'trainer', 'learner'] as UserRole[]).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => {
                      switchRole(r);
                      setMobileMenuOpen(false);
                    }}
                    className={`px-2 py-1 rounded text-label-sm font-label border ${
                      role === r
                        ? 'bg-primary text-on-primary border-primary'
                        : 'bg-surface text-on-surface-variant border-outline-variant'
                    }`}
                  >
                    {r.charAt(0).toUpperCase() + r.slice(1)}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={logout}
              className="flex items-center gap-gutter-sm px-gutter-sm py-gutter-sm rounded text-error font-label text-label-lg hover:bg-error-container text-left"
            >
              <Icon name="logout" className="text-title-md" />
              <span>Log out</span>
            </button>
          </nav>
        )}

        {/* Desktop Top Bar */}
        <header className="hidden lg:flex sticky top-0 z-20 bg-surface-container-lowest border-b border-outline-variant px-gutter-xl py-gutter-sm items-center justify-between gap-gutter-md">
          <nav aria-label="Breadcrumb" className="flex items-center gap-gutter-sm min-w-0">
            {breadcrumbs.map((crumb, idx) => (
              <React.Fragment key={`${crumb.label}-${idx}`}>
                {idx > 0 && (
                  <span className="text-outline-variant" aria-hidden="true">
                    /
                  </span>
                )}
                {crumb.onClick ? (
                  <button
                    type="button"
                    onClick={crumb.onClick}
                    className="font-label text-label-md text-on-surface-variant hover:text-primary truncate"
                  >
                    {crumb.label}
                  </button>
                ) : (
                  <span
                    className={`font-label text-label-md truncate ${
                      idx === breadcrumbs.length - 1
                        ? 'text-on-surface'
                        : 'text-on-surface-variant'
                    }`}
                  >
                    {crumb.label}
                  </span>
                )}
              </React.Fragment>
            ))}
          </nav>

          <div className="flex items-center gap-gutter-md shrink-0">
            <div className="flex items-center gap-gutter-xs">
              <Icon name="apartment" className="text-title-md text-on-surface-variant" />
              <label htmlFor="org-selector" className="sr-only">
                Select organisation
              </label>
              <select
                id="org-selector"
                value={activeOrg.id}
                onChange={(e) => switchOrg(e.target.value)}
                className="rounded border border-outline-variant bg-surface text-on-surface pl-gutter-sm pr-gutter-lg py-gutter-xs font-label text-label-md focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
              >
                {data.organisations.map((org) => (
                  <option key={org.id} value={org.id}>
                    {org.name}
                  </option>
                ))}
              </select>
            </div>

            <span className="inline-flex items-center gap-gutter-xs rounded-full bg-primary-container text-on-primary-container px-gutter-sm py-gutter-xs font-label text-label-sm">
              <Icon name="verified_user" className="text-label-md" />
              <span>{roleLabel}</span>
            </span>

            <div ref={topbarRef} className="relative">
              <button
                type="button"
                aria-haspopup="true"
                aria-expanded={topbarMenuOpen}
                onClick={(e) => {
                  e.stopPropagation();
                  setTopbarMenuOpen((v) => !v);
                }}
                className="flex items-center gap-gutter-sm rounded-full pl-1 pr-gutter-sm py-1 hover:bg-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <span className="w-8 h-8 rounded-full bg-primary text-on-primary flex items-center justify-center font-label text-label-sm">
                  {currentUser?.initials ?? 'ST'}
                </span>
                <span className="font-label text-label-md text-on-surface">
                  {currentUser?.name ?? 'Sana Tiwari'}
                </span>
                <Icon name="expand_more" className="text-title-md text-on-surface-variant" />
              </button>

              {topbarMenuOpen && (
                <div className="absolute right-0 mt-2 w-60 bg-surface-container-lowest border border-outline-variant rounded-md shadow-lg p-gutter-xs flex flex-col gap-gutter-xs z-30">
                  <div className="px-gutter-sm py-gutter-xs border-b border-outline-variant">
                    <p className="font-label text-label-md text-on-surface">
                      {currentUser?.name ?? 'Sana Tiwari'}
                    </p>
                    <p className="font-body text-body-sm text-on-surface-variant truncate">
                      {currentUser?.email ?? 'sana@meridian.io'} · {roleLabel}
                    </p>
                  </div>

                  <div className="px-gutter-sm py-gutter-xs border-b border-outline-variant flex flex-col gap-1">
                    <span className="font-label text-label-sm text-on-surface-variant">
                      Switch Role View
                    </span>
                    <div className="grid grid-cols-3 gap-1">
                      {(['admin', 'trainer', 'learner'] as UserRole[]).map((r) => (
                        <button
                          key={r}
                          type="button"
                          onClick={() => {
                            switchRole(r);
                            setTopbarMenuOpen(false);
                          }}
                          className={`py-1 rounded font-label text-label-sm border ${
                            role === r
                              ? 'bg-primary text-on-primary border-primary'
                              : 'bg-surface text-on-surface-variant border-outline-variant hover:bg-surface-container-low'
                          }`}
                        >
                          {r.charAt(0).toUpperCase() + r.slice(1)}
                        </button>
                      ))}
                    </div>
                  </div>

                  {isAdmin && (
                    <button
                      type="button"
                      onClick={() => {
                        setTopbarMenuOpen(false);
                        navigate('settings');
                      }}
                      className="flex items-center gap-gutter-sm px-gutter-sm py-gutter-xs rounded text-on-surface font-body text-body-sm hover:bg-surface-container-low text-left"
                    >
                      <Icon name="settings" className="text-title-md text-on-surface-variant" />
                      <span>Organisation Settings</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      setTopbarMenuOpen(false);
                      navigate('accept-invite', {
                        inviteToken: data.invitations[0]?.token ?? 'ravi-learner-2026',
                      });
                    }}
                    className="flex items-center gap-gutter-sm px-gutter-sm py-gutter-xs rounded text-on-surface font-body text-body-sm hover:bg-surface-container-low text-left"
                  >
                    <Icon name="mail" className="text-title-md text-on-surface-variant" />
                    <span>Preview Invite Screen</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setTopbarMenuOpen(false);
                      logout();
                    }}
                    className="flex items-center gap-gutter-sm px-gutter-sm py-gutter-xs rounded text-error font-label text-label-md hover:bg-error-container text-left"
                  >
                    <Icon name="logout" className="text-title-md" />
                    <span>Log out</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Page Body */}
        <main className="flex-1 p-gutter-md lg:p-gutter-lg max-w-[1360px] w-full mx-auto flex flex-col gap-gutter-lg meridian-enter">
          {toast && (
            <div
              role="status"
              className={`rounded-md border border-outline-variant px-gutter-md py-gutter-sm flex items-center justify-between gap-gutter-sm ${
                toast.tone === 'error'
                  ? 'bg-error-container text-on-error-container'
                  : toast.tone === 'info'
                  ? 'bg-primary-container text-on-primary-container'
                  : 'bg-success-container text-on-success-container'
              }`}
            >
              <div className="flex items-center gap-gutter-sm">
                <Icon
                  name={
                    toast.tone === 'error'
                      ? 'error'
                      : toast.tone === 'info'
                      ? 'info'
                      : 'check_circle'
                  }
                  className="text-title-md shrink-0"
                />
                <span className="font-label text-label-md">{toast.message}</span>
              </div>
              <button
                type="button"
                onClick={dismissToast}
                aria-label="Dismiss notification"
                className="hover:opacity-75"
              >
                <Icon name="close" className="text-title-md" />
              </button>
            </div>
          )}

          {children}
        </main>
      </div>
    </div>
  );
}
