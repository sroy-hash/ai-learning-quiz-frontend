import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Award,
  CheckCircle2,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { NotificationItem, StrongTopicItem, WeakTopicItem } from '../types';
import { PROGRESS_RANGE_DATA } from '../data/meridianData';
import { MobileMenuTrigger, NotificationsButton } from '../components/NotificationsPopover';

interface ProgressScreenProps {
  weakTopics: WeakTopicItem[];
  strongTopics: StrongTopicItem[];
  onStartQuiz: (topicFilter?: string) => void;
  onAskTutor: (prompt: string) => void;
  notifications: NotificationItem[];
  onMarkAllRead: () => void;
  onSelectNotification: (notif: NotificationItem) => void;
  onOpenMobileMenu: () => void;
}

type DateRangeKey = '7d' | '30d' | '90d';

export function ProgressScreen({
  weakTopics,
  strongTopics,
  onStartQuiz,
  onAskTutor,
  notifications,
  onMarkAllRead,
  onSelectNotification,
  onOpenMobileMenu,
}: ProgressScreenProps) {
  const [range, setRange] = useState<DateRangeKey>('30d');
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [animated, setAnimated] = useState(false);

  useEffect(() => {
    setAnimated(false);
    const id = requestAnimationFrame(() => setAnimated(true));
    return () => cancelAnimationFrame(id);
  }, [range]);

  const data = PROGRESS_RANGE_DATA[range];
  const barCount = data.bars.length;

  // Build SVG polyline points (viewBox 0..100 x 0..100)
  const trendPoints = data.bars
    .map((bar, idx) => {
      const x = ((idx + 0.5) / barCount) * 100;
      const y = 100 - Math.max(10, Math.min(98, bar.score));
      return `${x},${y}`;
    })
    .join(' ');

  return (
    <div className="ml-enter flex flex-col gap-6 px-4 sm:px-6 md:px-8 py-5 md:py-7 max-w-[1400px] w-full mx-auto">
      {/* Header */}
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <MobileMenuTrigger onOpenMobile={onOpenMobileMenu} />
          <div>
            <h1 className="font-headline text-headline-md md:text-headline-lg text-on-surface tracking-tight">
              Weak Topics &amp; Progress
            </h1>
            <p className="font-body text-body-md text-on-surface-variant">
              Track quiz mastery over time and prioritize targeted revision.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          {/* Segmented Date Range Tabs */}
          <div
            role="tablist"
            aria-label="Date range"
            className="inline-flex rounded border border-outline-variant bg-surface-container-lowest p-1"
          >
            {(['7d', '30d', '90d'] as DateRangeKey[]).map((key) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={range === key}
                onClick={() => setRange(key)}
                className={`px-3 py-1 rounded-sm font-label text-label-md ${
                  range === key
                    ? 'bg-primary text-on-primary'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                {key}
              </button>
            ))}
          </div>

          <NotificationsButton
            notifications={notifications}
            onMarkAllRead={onMarkAllRead}
            onSelectNotification={onSelectNotification}
          />
        </div>
      </header>

      {/* KPI Row */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-surface-container-lowest border border-outline-variant rounded-md p-5 flex flex-col gap-1.5">
          <span className="font-label text-label-md text-on-surface-variant">
            Average score
          </span>
          <div className="flex items-baseline gap-2">
            <span className="font-display text-headline-lg text-on-surface tabular-nums">
              {data.avg}
            </span>
            <span className="font-label text-label-sm px-2 py-0.5 rounded-full bg-success-container text-on-success-container">
              {data.trend}
            </span>
          </div>
          <span className="font-body text-body-sm text-on-surface-variant">
            {data.tag}
          </span>
        </div>

        <div className="bg-surface-container-lowest border border-outline-variant rounded-md p-5 flex flex-col gap-1.5">
          <span className="font-label text-label-md text-on-surface-variant">
            Quizzes completed
          </span>
          <span className="font-display text-headline-lg text-on-surface tabular-nums">
            {data.total}
          </span>
          <span className="font-body text-body-sm text-on-surface-variant">
            {data.countLabel}
          </span>
        </div>

        <div className="bg-surface-container-lowest border border-outline-variant rounded-md p-5 flex flex-col gap-1.5">
          <span className="font-label text-label-md text-on-surface-variant">
            Topics needing work
          </span>
          <div className="flex items-baseline gap-2">
            <span className="font-display text-headline-lg text-error tabular-nums">
              {weakTopics.length}
            </span>
            <span className="font-label text-label-sm px-2 py-0.5 rounded-full bg-error-container text-on-error-container">
              Below 60%
            </span>
          </div>
          <span className="font-body text-body-sm text-on-surface-variant">
            Ranked lowest mastery first
          </span>
        </div>

        <div className="bg-surface-container-lowest border border-outline-variant rounded-md p-5 flex flex-col gap-1.5">
          <span className="font-label text-label-md text-on-surface-variant">
            Latest quiz
          </span>
          <div className="flex items-baseline gap-2">
            <span className="font-display text-headline-lg text-primary tabular-nums">
              {data.latest}
            </span>
            <span className="font-label text-label-sm text-secondary">
              {data.latestName}
            </span>
          </div>
          <span className="font-body text-body-sm text-on-surface-variant">
            {data.latestDate}
          </span>
        </div>
      </section>

      {/* Scores Over Time Bar Chart + SVG Trendline Overlay */}
      <section className="bg-surface-container-lowest border border-outline-variant rounded-md p-5 md:p-6 flex flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-headline text-headline-sm text-on-surface flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-primary" aria-hidden="true" />
              Scores Over Time
            </h2>
            <p className="font-body text-body-sm text-on-surface-variant">
              Hover or focus any bar to inspect quiz performance and date.
            </p>
          </div>
          <span className="font-label text-label-sm px-2.5 py-0.5 rounded-full bg-primary-container text-on-primary-container">
            {data.countLabel}
          </span>
        </div>

        <div className="relative pt-8 pb-1">
          {/* Y-axis subtle guide lines */}
          <div
            className="absolute inset-x-0 top-8 bottom-1 flex flex-col justify-between pointer-events-none"
            aria-hidden="true"
          >
            {[100, 75, 50, 25, 0].map((mark) => (
              <div
                key={mark}
                className="w-full border-t border-dashed border-outline-variant/60 flex items-start"
              >
                <span className="text-[10px] font-mono text-on-surface-variant/70 -mt-2 bg-surface-container-lowest pr-1">
                  {mark}%
                </span>
              </div>
            ))}
          </div>

          <div className="relative pl-8 h-52">
            {/* Trendline SVG overlay */}
            <svg
              className="absolute inset-y-0 left-8 right-0 w-[calc(100%-2rem)] h-full pointer-events-none overflow-visible z-10"
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              {barCount > 1 && (
                <polyline
                  points={trendPoints}
                  fill="none"
                  stroke="#3c6e71"
                  strokeWidth="2.5"
                  vectorEffect="non-scaling-stroke"
                  className="ml-trend-line"
                />
              )}
            </svg>

            {/* Bars */}
            <div
              className="relative h-full grid gap-3 sm:gap-5 items-end"
              style={{
                gridTemplateColumns: `repeat(${barCount}, minmax(0, 1fr))`,
              }}
            >
              {data.bars.map((bar, idx) => {
                const isHovered = hoveredIdx === idx;
                return (
                  <button
                    key={`${range}-${bar.quiz}-${idx}`}
                    type="button"
                    onMouseEnter={() => setHoveredIdx(idx)}
                    onMouseLeave={() => setHoveredIdx(null)}
                    onFocus={() => setHoveredIdx(idx)}
                    onBlur={() => setHoveredIdx(null)}
                    className="group relative flex flex-col items-center justify-end h-full focus-visible:outline-none"
                    aria-label={`${bar.quiz} on ${bar.date}: ${bar.score}%`}
                  >
                    {isHovered && (
                      <div className="ml-enter absolute -top-9 left-1/2 -translate-x-1/2 z-20 whitespace-nowrap px-2.5 py-1 rounded bg-on-surface text-pure-white font-label text-label-sm shadow-md pointer-events-none tabular-nums">
                        {bar.quiz}: {bar.score}% · {bar.date}
                      </div>
                    )}
                    <div className="w-full max-w-[52px] flex-1 flex items-end justify-center">
                      <div
                        className={`w-full rounded-t transition-all duration-500 ${
                          bar.color === 'primary' ? 'bg-primary' : 'bg-secondary'
                        } ${isHovered ? 'opacity-100 ring-2 ring-secondary/40' : 'opacity-85'}`}
                        style={{
                          height: `${animated ? Math.max(bar.score, 10) : 0}%`,
                        }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div
            className="pl-8 grid gap-3 sm:gap-5 pt-2.5 border-t border-outline-variant"
            style={{
              gridTemplateColumns: `repeat(${barCount}, minmax(0, 1fr))`,
            }}
          >
            {data.bars.map((bar, idx) => (
              <div key={`x-${range}-${idx}`} className="text-center min-w-0">
                <p className="font-label text-label-sm text-on-surface truncate">
                  {bar.quiz}
                </p>
                <p className="font-body text-body-sm text-on-surface-variant">
                  {bar.date}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Main Split: Topic Mastery vs Recommended & Strong */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Ranked Weak Topics */}
        <section className="xl:col-span-7 bg-surface-container-lowest border border-outline-variant rounded-md p-5 md:p-6 flex flex-col gap-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-headline text-headline-sm text-on-surface flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-warning" aria-hidden="true" />
                Topic Mastery Breakdown
              </h2>
              <p className="font-body text-body-sm text-on-surface-variant">
                Lowest mastery topics ranked first for fastest score recovery
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-3.5">
            {weakTopics.map((topic) => (
              <div
                key={topic.id}
                className="rounded-md border border-outline-variant bg-surface p-4 flex flex-col gap-3"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h3 className="font-title text-title-md text-on-surface">
                      {topic.name}
                    </h3>
                    <p className="font-body text-body-sm text-on-surface-variant mt-0.5">
                      {topic.description}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="font-body text-body-sm text-on-surface-variant tabular-nums">
                      {topic.missedCount} missed
                    </span>
                    <span
                      className={`font-label text-label-sm px-2.5 py-0.5 rounded-full tabular-nums ${
                        topic.severity === 'error'
                          ? 'bg-error-container text-on-error-container'
                          : 'bg-warning-container text-on-warning-container'
                      }`}
                    >
                      {topic.mastery}%
                    </span>
                  </div>
                </div>

                <div className="h-2 rounded-full bg-surface-container overflow-hidden">
                  <div
                    className={`h-full rounded-full ml-progress-fill ${
                      topic.severity === 'error' ? 'bg-error' : 'bg-warning'
                    }`}
                    style={{ width: `${animated ? topic.mastery : 0}%` }}
                  />
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      onAskTutor(
                        `Coach me on "${topic.name}". Explain the key concept clearly and give me one quick Python check question.`,
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-secondary-container text-on-secondary-container font-label text-label-sm hover:bg-secondary hover:text-on-secondary"
                  >
                    <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Ask the Tutor</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onStartQuiz(topic.quizTopicFilter)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-outline-variant bg-surface-container-lowest text-on-surface font-label text-label-sm hover:border-primary hover:text-primary"
                  >
                    <span>Practice Topic</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Right Side: Recommended Revision + Strong Topics */}
        <div className="xl:col-span-5 flex flex-col gap-5">
          <section className="bg-surface-container-lowest border border-outline-variant rounded-md p-5 flex flex-col gap-3">
            <h2 className="font-headline text-headline-sm text-on-surface">
              Recommended Revision Plan
            </h2>
            <ol className="flex flex-col gap-2.5">
              {weakTopics.map((topic, idx) => (
                <li
                  key={`plan-${topic.id}`}
                  className="flex items-start gap-3 p-3 rounded border border-outline-variant bg-surface"
                >
                  <span className="w-6 h-6 rounded-full bg-primary text-on-primary font-label text-label-sm flex items-center justify-center shrink-0 tabular-nums">
                    {idx + 1}
                  </span>
                  <div className="min-w-0">
                    <p className="font-label text-label-md text-on-surface">
                      {topic.name}
                    </p>
                    <p className="font-body text-body-sm text-on-surface-variant">
                      10 min review + 5 practice questions
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          <section className="bg-surface-container-lowest border border-outline-variant rounded-md p-5 flex flex-col gap-3">
            <h2 className="font-headline text-headline-sm text-on-surface flex items-center gap-2">
              <Award className="w-5 h-5 text-success" aria-hidden="true" />
              Strong Topics
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {strongTopics.map((st) => (
                <div
                  key={st.id}
                  className="rounded-md border border-success/35 bg-success-container/25 p-4 flex flex-col gap-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <CheckCircle2
                      className="w-4 h-4 text-success shrink-0"
                      aria-hidden="true"
                    />
                    <span className="font-display text-headline-sm text-on-success-container tabular-nums">
                      {st.mastery}%
                    </span>
                  </div>
                  <p className="font-title text-title-md text-on-surface">
                    {st.name}
                  </p>
                  <p className="font-body text-body-sm text-on-surface-variant">
                    {st.missedLabel}
                  </p>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
