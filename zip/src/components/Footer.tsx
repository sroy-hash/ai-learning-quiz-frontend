import { NavRoute } from '../types';

interface FooterProps {
  onNavigate: (route: NavRoute) => void;
  onShowToast: (text: string) => void;
}

export function Footer({ onNavigate, onShowToast }: FooterProps) {
  return (
    <footer className="w-full bg-surface-container-lowest border-t border-outline-variant px-6 md:px-8 py-4">
      <div className="w-full flex flex-wrap items-center justify-between gap-4 text-body-sm font-body text-on-surface-variant">
        <div className="flex items-center gap-2">
          <span className="font-label text-label-md text-on-surface">
            Meridian Learn
          </span>
          <span className="text-outline-variant" aria-hidden="true">
            ·
          </span>
          <span>Applied AI Cohort · © 2026 Meridian Learn</span>
        </div>
        <nav
          aria-label="Footer links"
          className="flex flex-wrap items-center gap-4 font-label text-label-sm"
        >
          <button
            type="button"
            onClick={() => onNavigate(NavRoute.Courses)}
            className="hover:text-on-surface transition-colors whitespace-nowrap"
          >
            Courses
          </button>
          <button
            type="button"
            onClick={() => onNavigate(NavRoute.Assignments)}
            className="hover:text-on-surface transition-colors whitespace-nowrap"
          >
            Assignments
          </button>
          <button
            type="button"
            onClick={() => onNavigate(NavRoute.Quizzes)}
            className="hover:text-on-surface transition-colors whitespace-nowrap"
          >
            Quizzes
          </button>
          <button
            type="button"
            onClick={() => onNavigate(NavRoute.Help)}
            className="hover:text-on-surface transition-colors whitespace-nowrap"
          >
            Help &amp; Support
          </button>
          <button
            type="button"
            onClick={() => onShowToast('Meridian Learn stores demo progress locally in your browser.')}
            className="hover:text-on-surface transition-colors whitespace-nowrap"
          >
            Privacy
          </button>
          <button
            type="button"
            onClick={() => onShowToast('Course materials are licensed for Applied AI Cohort learners.')}
            className="hover:text-on-surface transition-colors whitespace-nowrap"
          >
            Terms
          </button>
        </nav>
      </div>
    </footer>
  );
}
