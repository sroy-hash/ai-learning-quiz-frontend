import { useApp } from '../context/AppContext';
import type { RouteId } from '../types';

interface CourseTabsProps {
  variant?: 'underline' | 'pill';
  active: RouteId;
  includeGenerate?: boolean;
}

const PILL_ITEMS: Array<{ id: RouteId; label: string }> = [
  { id: 'material', label: 'Material' },
  { id: 'topics', label: 'Topics' },
  { id: 'learners', label: 'Learners' },
  { id: 'quizzes', label: 'Quizzes' },
  { id: 'assignments', label: 'Assignments' },
  { id: 'ai-quality', label: 'AI Quality' },
];

const UNDERLINE_ITEMS: Array<{ id: RouteId; label: string }> = [
  { id: 'material', label: 'Materials' },
  { id: 'topics', label: 'Topics' },
  { id: 'learners', label: 'Learners' },
  { id: 'generate-quiz', label: 'Generate Quiz' },
  { id: 'quizzes', label: 'Quizzes' },
  { id: 'assignments', label: 'Assignments' },
  { id: 'ai-quality', label: 'AI Quality' },
];

export function CourseTabs({ variant = 'pill', active, includeGenerate = false }: CourseTabsProps) {
  const { navigate } = useApp();

  if (variant === 'underline') {
    const items = includeGenerate
      ? UNDERLINE_ITEMS
      : UNDERLINE_ITEMS.filter((i) => i.id !== 'generate-quiz');

    return (
      <nav
        aria-label="Course navigation"
        className="bg-surface-container-lowest border-b border-outline-variant px-gutter-md lg:px-gutter-xl flex items-center gap-gutter-lg overflow-x-auto"
      >
        {items.map((item) => {
          const isActive = item.id === active;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => navigate(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`py-gutter-sm border-b-2 font-label text-label-md whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                isActive
                  ? 'border-primary text-primary'
                  : 'border-transparent text-on-surface-variant hover:text-on-surface'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    );
  }

  return (
    <nav
      aria-label="Course sections"
      className="flex flex-wrap items-center gap-gutter-xs border-b border-outline-variant pb-gutter-xs"
    >
      {PILL_ITEMS.map((item) => {
        const isActive = item.id === active;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => navigate(item.id)}
            aria-current={isActive ? 'page' : undefined}
            className={`px-gutter-md py-gutter-xs rounded-sm font-label text-label-md whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
              isActive
                ? 'bg-primary text-on-primary'
                : 'text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface'
            }`}
          >
            {item.label}
          </button>
        );
      })}
    </nav>
  );
}
