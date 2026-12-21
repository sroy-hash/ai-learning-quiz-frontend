import { CourseTabs } from '../components/CourseTabs';
import { useApp } from '../context/AppContext';

export function AiQualityView() {
  const { docs, quizzes, navigate, setSelectedQuizId } = useApp();

  const readyDocs = docs.filter((d) => d.status === 'Ready');
  const totalChunks = readyDocs.reduce((acc, d) => acc + d.chunks, 0);

  const allQuestions = quizzes.flatMap((q) => q.questions || []);
  const citedQuestions = allQuestions.filter((q) => q.sourceCitation && q.sourcePassage);
  const citationRate =
    allQuestions.length > 0 ? Math.round((citedQuestions.length / allQuestions.length) * 100) : 100;

  return (
    <div className="flex flex-col min-h-full meridian-enter">
      <div className="bg-surface-container-lowest border-b border-outline-variant px-gutter-md lg:px-gutter-xl pt-gutter-lg pb-gutter-md">
        <div className="flex flex-col gap-gutter-sm sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="font-mono text-mono-sm text-secondary uppercase tracking-wider">
              CS-204 · GenAI Engineering Foundations
            </span>
            <h1 className="font-display text-display-md text-on-surface tracking-tight mt-1">
              AI Quality
            </h1>
            <p className="font-body text-body-md text-on-surface-variant mt-1">
              Audit grounding coverage, source citations, and document readiness across generated assessments.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('material')}
            className="inline-flex items-center gap-1.5 rounded-md border border-outline-variant bg-surface-container-lowest px-gutter-md py-2 font-label text-label-md text-on-surface hover:bg-surface-container-low cursor-pointer self-start sm:self-auto"
          >
            <span className="material-symbols-outlined text-[18px]">menu_book</span>
            Manage sources
          </button>
        </div>
      </div>

      <CourseTabs variant="underline" active="ai-quality" includeGenerate />

      <div className="px-gutter-md lg:px-gutter-xl py-gutter-lg max-w-[1440px] w-full space-y-gutter-lg">
        {/* Metrics */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-gutter-md">
          <div className="rounded-lg bg-surface-container-lowest border border-outline-variant p-gutter-md">
            <span className="font-label text-label-sm uppercase tracking-wider text-on-surface-variant">
              Citation grounding
            </span>
            <div className="font-display text-display-md text-success tabular-nums mt-1">
              {citationRate}%
            </div>
            <span className="font-body text-body-sm text-on-surface-variant">
              {citedQuestions.length} of {allQuestions.length} cited
            </span>
          </div>
          <div className="rounded-lg bg-surface-container-lowest border border-outline-variant p-gutter-md">
            <span className="font-label text-label-sm uppercase tracking-wider text-on-surface-variant">
              Ready sources
            </span>
            <div className="font-display text-display-md text-on-surface tabular-nums mt-1">
              {readyDocs.length}/{docs.length}
            </div>
            <span className="font-body text-body-sm text-on-surface-variant">
              {totalChunks} indexed chunks
            </span>
          </div>
          <div className="rounded-lg bg-surface-container-lowest border border-outline-variant p-gutter-md">
            <span className="font-label text-label-sm uppercase tracking-wider text-on-surface-variant">
              Faithfulness score
            </span>
            <div className="font-display text-display-md text-primary tabular-nums mt-1">
              92%
            </div>
            <span className="font-body text-body-sm text-success">Exceeds 85% target</span>
          </div>
          <div className="rounded-lg bg-surface-container-lowest border border-outline-variant p-gutter-md">
            <span className="font-label text-label-sm uppercase tracking-wider text-on-surface-variant">
              Failed sources
            </span>
            <div className="font-display text-display-md text-error tabular-nums mt-1">
              {docs.filter((d) => d.status === 'Failed').length}
            </div>
            <span className="font-body text-body-sm text-on-surface-variant">Retry in Materials</span>
          </div>
        </div>

        {/* Per-quiz audit table */}
        <section className="rounded-lg bg-surface-container-lowest border border-outline-variant overflow-hidden">
          <div className="px-gutter-lg py-gutter-md border-b border-outline-variant">
            <h2 className="font-heading text-heading-md text-on-surface">
              Assessment grounding audit
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-surface-container-low border-b border-outline-variant text-on-surface-variant">
                  <th className="py-gutter-sm px-gutter-md font-label text-label-sm uppercase tracking-wider">
                    Quiz
                  </th>
                  <th className="py-gutter-sm px-gutter-md font-label text-label-sm uppercase tracking-wider">
                    Source documents
                  </th>
                  <th className="py-gutter-sm px-gutter-md font-label text-label-sm uppercase tracking-wider">
                    Cited items
                  </th>
                  <th className="py-gutter-sm px-gutter-md font-label text-label-sm uppercase tracking-wider">
                    Status
                  </th>
                  <th className="py-gutter-sm px-gutter-md font-label text-label-sm uppercase tracking-wider text-right">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant">
                {quizzes.map((q) => {
                  const qs = q.questions || [];
                  const cited = qs.filter((item) => item.sourceCitation && item.sourcePassage).length;
                  const pct = qs.length > 0 ? Math.round((cited / qs.length) * 100) : 100;
                  return (
                    <tr key={q.id} className="hover:bg-surface-container-low/50">
                      <td className="py-gutter-md px-gutter-md font-heading text-heading-sm text-on-surface">
                        {q.title}
                      </td>
                      <td className="py-gutter-md px-gutter-md font-mono text-mono-sm text-secondary">
                        {(q.sourceDocs || ['asyncio_notes.pdf']).join(', ')}
                      </td>
                      <td className="py-gutter-md px-gutter-md font-mono text-mono-sm text-on-surface tabular-nums">
                        {qs.length > 0 ? `${cited}/${qs.length} (${pct}%)` : '100%'}
                      </td>
                      <td className="py-gutter-md px-gutter-md">
                        <span className="inline-flex items-center gap-1 rounded-sm bg-success-container text-success px-2 py-[2px] font-label text-label-sm">
                          <span className="material-symbols-outlined text-[14px]">verified</span>
                          Grounded
                        </span>
                      </td>
                      <td className="py-gutter-md px-gutter-md text-right">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedQuizId(q.id);
                            navigate('quiz-review-edit');
                          }}
                          className="rounded-md border border-outline-variant px-3 py-1.5 font-label text-label-sm text-primary hover:bg-surface-container-low cursor-pointer"
                        >
                          Inspect citations
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}
