import React from 'react';
import { Icon } from './Icon';

interface AuthShellProps {
  onLogoClick: () => void;
  backLabel?: string;
  onBack?: () => void;
  watermark?: boolean;
  children: React.ReactNode;
}

export function AuthShell({
  onLogoClick,
  backLabel,
  onBack,
  watermark = true,
  children,
}: AuthShellProps) {
  return (
    <div
      className={`relative overflow-hidden min-h-screen flex flex-col justify-between px-gutter-lg py-gutter-xl ${
        watermark ? 'signup-bg-design' : 'bg-surface'
      }`}
    >
      {watermark && (
        <>
          <svg
            className="pointer-events-none select-none absolute -top-28 -right-28 w-[380px] h-[380px] text-primary opacity-[0.12]"
            viewBox="0 0 380 380"
            fill="none"
            aria-hidden="true"
          >
            <circle cx="190" cy="190" r="170" stroke="currentColor" strokeWidth="2" />
            <circle
              cx="190"
              cy="190"
              r="126"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeDasharray="8 8"
            />
          </svg>
          <svg
            className="pointer-events-none select-none absolute -bottom-32 -left-32 w-[420px] h-[420px] text-primary opacity-[0.12]"
            viewBox="0 0 420 420"
            fill="none"
            aria-hidden="true"
          >
            <circle cx="210" cy="210" r="190" stroke="currentColor" strokeWidth="2" />
            <circle
              cx="210"
              cy="210"
              r="140"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeDasharray="6 10"
            />
          </svg>
        </>
      )}

      <header className="relative z-10 max-w-[1280px] w-full mx-auto flex items-center justify-between">
        <button
          type="button"
          onClick={onLogoClick}
          className="flex items-center gap-gutter-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded"
        >
          <span className="inline-flex items-center justify-center w-9 h-9 rounded bg-primary text-on-primary">
            <Icon name="school" className="text-title-md" />
          </span>
          <span className="font-headline text-headline-sm text-on-surface">
            Meridian Learn
          </span>
        </button>
      </header>

      <main className="relative overflow-hidden flex-1 flex items-center justify-center py-gutter-xl meridian-enter">
        {watermark && (
          <div
            className="pointer-events-none select-none absolute inset-0 flex items-center justify-center"
            aria-hidden="true"
          >
            <svg
              className="w-[560px] h-[560px] -translate-y-6 opacity-[0.28]"
              viewBox="0 0 280 280"
              fill="none"
            >
              <ellipse
                cx="140"
                cy="140"
                rx="116"
                ry="52"
                transform="rotate(-28 140 140)"
                stroke="#284B63"
                strokeWidth="2"
                strokeOpacity="0.6"
              />
              <ellipse
                cx="140"
                cy="140"
                rx="116"
                ry="52"
                transform="rotate(28 140 140)"
                stroke="#3C6E71"
                strokeWidth="2"
                strokeOpacity="0.7"
              />
              <circle
                cx="140"
                cy="140"
                r="106"
                stroke="#284B63"
                strokeWidth="1.25"
                strokeDasharray="3 7"
                strokeOpacity="0.55"
              />
              <circle cx="46" cy="186" r="5" fill="#3C6E71" />
              <circle cx="234" cy="94" r="5" fill="#284B63" />
              <circle cx="230" cy="192" r="4" fill="#3C6E71" />
              <circle cx="50" cy="88" r="4" fill="#284B63" />
              <path
                d="M68 184L104 92L140 132L104 184H68Z"
                fill="#284B63"
                fillOpacity="0.95"
              />
              <path
                d="M104 92L140 132L140 166L104 130V92Z"
                fill="#1F3A4D"
                fillOpacity="0.82"
              />
              <path
                d="M212 184L176 92L140 132L176 184H212Z"
                fill="#3C6E71"
                fillOpacity="0.95"
              />
              <path
                d="M176 92L140 132L140 166L176 130V92Z"
                fill="#2C5355"
                fillOpacity="0.85"
              />
              <path d="M140 48L156 76L140 104L124 76L140 48Z" fill="#3C6E71" />
              <path
                d="M140 48L156 76L140 104V48Z"
                fill="#284B63"
                fillOpacity="0.65"
              />
            </svg>
          </div>
        )}

        <div className="relative z-10 w-full max-w-md flex flex-col gap-gutter-sm">
          {backLabel && onBack && (
            <button
              type="button"
              onClick={onBack}
              className="self-start inline-flex items-center gap-gutter-xs font-label text-label-md text-on-surface-variant hover:text-primary"
            >
              <Icon name="arrow_back" className="text-title-md" />
              <span>{backLabel}</span>
            </button>
          )}
          {children}
        </div>
      </main>

      <footer className="relative z-10 max-w-[1280px] w-full mx-auto text-center">
        <p className="font-body text-body-sm text-on-surface-variant">
          Meridian Learn · AI Learning &amp; Quiz Platform
        </p>
      </footer>
    </div>
  );
}
