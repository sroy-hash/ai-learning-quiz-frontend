import React, { useMemo, useState } from 'react';
import { Loader2, Play } from 'lucide-react';
import type { EvaluationRun } from '../types';

interface AIQualityReportProps {
  runs: EvaluationRun[];
  onRunEvaluation: () => void;
}

export const AIQualityReport: React.FC<AIQualityReportProps> = ({
  runs,
  onRunEvaluation,
}) => {
  const [running, setRunning] = useState(false);
  const [selectedRunNumber, setSelectedRunNumber] = useState<number>(runs[0]?.runNumber ?? 24);

  const selectedRun = runs.find((r) => r.runNumber === selectedRunNumber) ?? runs[0];
  const prevRun = useMemo(() => {
    const idx = runs.findIndex((r) => r.runNumber === selectedRun.runNumber);
    return runs[idx + 1] ?? null;
  }, [runs, selectedRun.runNumber]);

  const chartRuns = useMemo(() => [...runs].slice(0, 6).reverse(), [runs]);

  const faithfulnessDelta = prevRun
    ? (selectedRun.faithfulness - prevRun.faithfulness).toFixed(1)
    : '0.0';
  const distractorDelta = prevRun
    ? (selectedRun.distractorQuality - prevRun.distractorQuality).toFixed(1)
    : '0.0';

  const handleTriggerRun = () => {
    if (running) return;
    setRunning(true);
    window.setTimeout(() => {
      onRunEvaluation();
      setSelectedRunNumber(runs[0].runNumber + 1);
      setRunning(false);
    }, 650);
  };

  return (
    <div className="meridian-enter flex flex-col gap-gutter-lg">
      {/* Header & Run Button */}
      <section className="flex flex-wrap items-end justify-between gap-gutter-md">
        <div className="flex flex-col gap-gutter-xs">
          <h1 className="font-headline text-headline-lg text-on-surface text-balance">
            AI quality report
          </h1>
          <p className="font-body text-body-md text-on-surface-variant tabular-nums">
            Latest evaluation: Run #{runs[0].runNumber} · {runs[0].timestamp} ·{' '}
            {runs[0].promptsCount} golden prompts
          </p>
        </div>

        <button
          type="button"
          disabled={running}
          onClick={handleTriggerRun}
          className="inline-flex items-center justify-center gap-gutter-xs rounded bg-primary text-on-primary px-gutter-md py-gutter-sm font-label text-label-lg hover:bg-on-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:opacity-70 cursor-pointer transition-colors whitespace-nowrap"
        >
          {running ? (
            <Loader2 className="w-[18px] h-[18px] animate-spin" aria-hidden="true" />
          ) : (
            <Play className="w-[18px] h-[18px]" aria-hidden="true" />
          )}
          <span>{running ? 'Running…' : 'Run evaluation'}</span>
        </button>
      </section>

      {/* Latest Metrics KPI Grid */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-gutter-sm sm:gap-gutter-md">
        <div className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-md sm:p-gutter-lg flex flex-col gap-gutter-xs">
          <span className="font-label text-label-sm text-on-surface-variant">
            Citation faithfulness
          </span>
          <span className="font-headline text-display-lg-mobile sm:text-display-lg text-success tabular-nums">
            {selectedRun.faithfulness.toFixed(1)}%
          </span>
          <span className="font-body text-body-sm text-success tabular-nums">
            {prevRun
              ? `${Number(faithfulnessDelta) >= 0 ? '+' : ''}${faithfulnessDelta}% vs Run #${prevRun.runNumber}`
              : 'Baseline run'}
          </span>
        </div>

        <div className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-md sm:p-gutter-lg flex flex-col gap-gutter-xs">
          <span className="font-label text-label-sm text-on-surface-variant">
            Distractor quality
          </span>
          <span className="font-headline text-display-lg-mobile sm:text-display-lg text-primary tabular-nums">
            {selectedRun.distractorQuality.toFixed(1)}%
          </span>
          <span className="font-body text-body-sm text-success tabular-nums">
            {prevRun
              ? `${Number(distractorDelta) >= 0 ? '+' : ''}${distractorDelta}% vs Run #${prevRun.runNumber}`
              : 'Baseline run'}
          </span>
        </div>

        <div className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-md sm:p-gutter-lg flex flex-col gap-gutter-xs">
          <span className="font-label text-label-sm text-on-surface-variant">
            Hallucination rate
          </span>
          <span className="font-headline text-display-lg-mobile sm:text-display-lg text-on-surface tabular-nums">
            {selectedRun.hallucinationRate.toFixed(1)}%
          </span>
          <span className="font-body text-body-sm text-on-surface-variant tabular-nums">
            Target &lt; 3.0%
          </span>
        </div>

        <div className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-md sm:p-gutter-lg flex flex-col gap-gutter-xs">
          <span className="font-label text-label-sm text-on-surface-variant">
            Mean tutor latency
          </span>
          <span className="font-headline text-display-lg-mobile sm:text-display-lg text-on-surface tabular-nums">
            {selectedRun.meanLatency.toFixed(2)}s
          </span>
          <span className="font-body text-body-sm text-on-surface-variant tabular-nums">
            p95: {selectedRun.p95Latency.toFixed(2)}s
          </span>
        </div>
      </section>

      {/* History Chart & Recent Runs */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
        <section className="lg:col-span-7 bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-md sm:p-gutter-lg flex flex-col gap-gutter-lg">
          <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
            <div className="flex flex-col gap-gutter-xs">
              <h2 className="font-headline text-headline-sm text-on-surface">
                Evaluation history
              </h2>
              <p className="font-body text-body-sm text-on-surface-variant">
                Composite quality score across last 6 runs · Click a bar to inspect
              </p>
            </div>
            <span className="inline-flex items-center rounded-full bg-success-container text-on-success-container px-gutter-sm py-0.5 font-label text-label-sm">
              All gates passing
            </span>
          </div>

          <div className="grid grid-cols-6 gap-gutter-sm sm:gap-gutter-md items-end h-52 pt-gutter-md border-b border-outline-variant pb-gutter-sm">
            {chartRuns.map((run) => {
              const heightPct = Math.max(40, Math.round(((run.compositeScore - 80) / 20) * 100));
              const isSelected = run.runNumber === selectedRun.runNumber;
              const barColor =
                run.compositeScore >= 95
                  ? 'bg-success'
                  : run.compositeScore >= 92
                  ? 'bg-primary'
                  : 'bg-secondary';

              return (
                <button
                  key={run.runNumber}
                  type="button"
                  onClick={() => setSelectedRunNumber(run.runNumber)}
                  className="flex flex-col items-center justify-end gap-gutter-xs h-full group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded"
                >
                  <span
                    className={`font-mono text-mono-sm tabular-nums ${
                      isSelected ? 'text-on-surface font-semibold' : 'text-on-surface-variant'
                    }`}
                  >
                    {run.compositeScore}%
                  </span>
                  <div
                    className={`meridian-bar-in w-full rounded-t transition-opacity ${barColor} ${
                      isSelected ? 'ring-2 ring-offset-2 ring-primary' : 'opacity-85 group-hover:opacity-100'
                    }`}
                    style={{ height: `${heightPct}%` }}
                  />
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-6 gap-gutter-sm sm:gap-gutter-md text-center">
            {chartRuns.map((run) => (
              <span
                key={run.runNumber}
                className={`font-mono text-mono-sm tabular-nums ${
                  run.runNumber === selectedRun.runNumber
                    ? 'text-primary font-semibold'
                    : 'text-on-surface-variant'
                }`}
              >
                #{run.runNumber}
              </span>
            ))}
          </div>
        </section>

        <section className="lg:col-span-5 bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-md sm:p-gutter-lg flex flex-col gap-gutter-md">
          <h2 className="font-headline text-headline-sm text-on-surface">Recent runs</h2>

          <div className="divide-y divide-outline-variant">
            {runs.slice(0, 5).map((run) => {
              const isSelected = run.runNumber === selectedRun.runNumber;
              return (
                <button
                  key={run.runNumber}
                  type="button"
                  onClick={() => setSelectedRunNumber(run.runNumber)}
                  className={`w-full py-gutter-sm px-2 -mx-2 rounded flex items-center justify-between gap-gutter-sm text-left transition-colors cursor-pointer ${
                    isSelected ? 'bg-primary-container/40' : 'hover:bg-surface-container-low'
                  }`}
                >
                  <div className="flex flex-col">
                    <span className="font-title text-title-md text-on-surface tabular-nums">
                      Run #{run.runNumber}
                    </span>
                    <span className="font-body text-body-sm text-on-surface-variant tabular-nums">
                      {run.timestamp} · {run.promptsCount} prompts
                    </span>
                  </div>
                  <span
                    className={`inline-flex items-center rounded-full px-gutter-sm py-0.5 font-mono text-mono-sm tabular-nums ${
                      run.faithfulness >= 95
                        ? 'bg-success-container text-on-success-container'
                        : 'bg-secondary-container text-on-secondary-container'
                    }`}
                  >
                    {run.faithfulness.toFixed(1)}%
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
};
