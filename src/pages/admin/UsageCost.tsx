import { Icon } from '@/components/common/Icon';
import { useAppData } from '@/context/AppDataContext';

export function UsageCost() {
  const { data } = useAppData();
  const estCost = (
    (data.aiInputTokens / 1_000_000) * 12 +
    (data.aiOutputTokens / 1_000_000) * 20.588
  ).toFixed(2);
  const budgetPct = Math.min(100, Math.round((Number(estCost) / 85) * 100));

  return (
    <div className="meridian-enter max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-8 flex flex-col gap-6">
      <section>
        <h1 className="font-headline text-headline-md md:text-headline-lg text-on-surface">
          AI Usage &amp; Cost
        </h1>
        <p className="font-body text-body-md text-on-surface-variant">
          Monitor token consumption, estimated monthly spend, and document indexing status across all courses.
        </p>
      </section>

      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <article className="bg-surface-container-lowest border border-outline-variant rounded-md p-5 shadow-sm">
          <span className="font-label text-label-md text-on-surface-variant">Total AI Requests</span>
          <p className="font-display text-headline-lg text-on-surface tabular-nums mt-1">
            {data.aiRequestsCount.toLocaleString()}
          </p>
          <p className="font-body text-body-sm text-on-surface-variant mt-1">Tutor, quiz gen, and evaluations</p>
        </article>
        <article className="bg-surface-container-lowest border border-outline-variant rounded-md p-5 shadow-sm">
          <span className="font-label text-label-md text-on-surface-variant">Tokens Processed</span>
          <p className="font-display text-headline-lg text-primary tabular-nums mt-1">
            {((data.aiInputTokens + data.aiOutputTokens) / 1_000_000).toFixed(2)}M
          </p>
          <p className="font-body text-body-sm text-on-surface-variant mt-1">
            {(data.aiInputTokens / 1_000_000).toFixed(2)}M in · {(data.aiOutputTokens / 1_000_000).toFixed(2)}M out
          </p>
        </article>
        <article className="bg-surface-container-lowest border border-outline-variant rounded-md p-5 shadow-sm">
          <span className="font-label text-label-md text-on-surface-variant">Estimated Spend (MTD)</span>
          <p className="font-display text-headline-lg text-secondary tabular-nums mt-1">${estCost}</p>
          <div className="mt-2 h-2 rounded-full bg-surface-container overflow-hidden">
            <div className="h-full bg-secondary rounded-full" style={{ width: `${budgetPct}%` }} />
          </div>
          <p className="font-body text-body-sm text-on-surface-variant mt-1">{budgetPct}% of $85.00 monthly cap</p>
        </article>
      </section>

      <section className="bg-surface-container-lowest border border-outline-variant rounded-md overflow-hidden shadow-sm">
        <div className="px-5 py-4 border-b border-outline-variant flex items-center gap-2">
          <Icon name="description" className="text-primary text-[20px]" />
          <h2 className="font-title text-title-md text-on-surface">Document Indexing Breakdown</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left border-collapse">
            <thead>
              <tr className="bg-surface-container-low border-b border-outline-variant font-label text-label-sm text-on-surface-variant">
                <th className="px-5 py-3">Document</th>
                <th className="px-5 py-3">Course</th>
                <th className="px-5 py-3">Size</th>
                <th className="px-5 py-3">Chunks</th>
                <th className="px-5 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {data.materials.map((m) => {
                const course = data.courses.find((c) => c.id === m.courseId);
                return (
                  <tr key={m.id} className="hover:bg-surface-container-low/40">
                    <td className="px-5 py-3 font-label text-label-md text-on-surface">{m.title}</td>
                    <td className="px-5 py-3 font-body text-body-sm text-on-surface-variant">{course?.shortTitle ?? m.courseId}</td>
                    <td className="px-5 py-3 font-mono text-mono-sm text-on-surface-variant">{m.sizeLabel}</td>
                    <td className="px-5 py-3 font-body text-body-sm tabular-nums text-on-surface">{m.chunks}</td>
                    <td className="px-5 py-3">
                      <span
                        className={`px-2 py-0.5 rounded-full font-label text-[11px] ${
                          m.status === 'Ready'
                            ? 'bg-success-container text-on-success-container'
                            : m.status === 'Failed'
                            ? 'bg-error-container text-on-error-container'
                            : 'bg-warning-container text-on-warning-container'
                        }`}
                      >
                        {m.status}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
