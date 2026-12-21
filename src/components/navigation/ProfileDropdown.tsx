import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronDown, LogOut, Settings, User } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

export function ProfileDropdown() {
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('click', onDocClick);
    return () => document.removeEventListener('click', onDocClick);
  }, []);

  if (!currentUser) return null;

  const roleLabel =
    currentUser.role.charAt(0).toUpperCase() + currentUser.role.slice(1);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-label="Open profile menu"
        className="flex items-center gap-2 rounded-full border border-outline-variant bg-surface-container-lowest pl-1.5 pr-2.5 py-1 hover:border-outline cursor-pointer"
      >
        <span className="w-7 h-7 rounded-full bg-primary text-on-primary font-label text-label-sm flex items-center justify-center shrink-0">
          {currentUser.initials}
        </span>
        <span className="hidden sm:flex flex-col text-left leading-tight">
          <span className="font-label text-label-sm text-on-surface">{currentUser.name}</span>
          <span className="font-body text-[11px] text-on-surface-variant">{roleLabel}</span>
        </span>
        <ChevronDown className="w-3.5 h-3.5 text-on-surface-variant shrink-0" aria-hidden="true" />
      </button>

      {open && (
        <div className="meridian-surface-in absolute right-0 mt-2 w-60 rounded-md border border-outline-variant bg-surface-container-lowest shadow-xl z-40 overflow-hidden">
          <div className="px-4 py-3 border-b border-outline-variant bg-surface-container-low/50">
            <p className="font-label text-label-md text-on-surface truncate">{currentUser.name}</p>
            <p className="font-body text-body-sm text-on-surface-variant truncate">{currentUser.email}</p>
            <span className="inline-block mt-1.5 px-2 py-0.5 rounded-full bg-primary-container text-on-primary-container font-label text-[11px]">
              {roleLabel} Account
            </span>
          </div>

          <div className="p-1.5 flex flex-col gap-0.5">
            {currentUser.role === 'trainer' && (
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  navigate('/profile');
                }}
                className="w-full flex items-center gap-2 px-3 py-2 rounded font-label text-label-md text-on-surface hover:bg-surface-container-low cursor-pointer"
              >
                <User className="w-4 h-4 text-on-surface-variant" aria-hidden="true" />
                Trainer Profile
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                navigate('/settings');
              }}
              className="w-full flex items-center gap-2 px-3 py-2 rounded font-label text-label-md text-on-surface hover:bg-surface-container-low cursor-pointer"
            >
              <Settings className="w-4 h-4 text-on-surface-variant" aria-hidden="true" />
              Settings
            </button>
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                logout();
                navigate('/login');
              }}
              className="w-full flex items-center gap-2 px-3 py-2 rounded font-label text-label-md text-error hover:bg-error-container cursor-pointer"
            >
              <LogOut className="w-4 h-4" aria-hidden="true" />
              Log out
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
