import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  FileCode2,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import type { Assignment, Submission } from '../types';

interface GradeSubmissionsProps {
  assignments: Assignment[];
  selectedAssignmentId: string;
  onSelectAssignment: (assignmentId: string) => void;
  onSaveDraft: (assignmentId: string, submissionId: string, marks: number | null, feedback: string) => void;
  onPublishGrade: (assignmentId: string, submissionId: string, marks: number, feedback: string) => void;
}

export const GradeSubmissions: React.FC<GradeSubmissionsProps> = ({
  assignments,
  selectedAssignmentId,
  onSelectAssignment,
  onSaveDraft,
  onPublishGrade,
}) => {
  const assignment =
    assignments.find((a) => a.id === selectedAssignmentId && a.submissions.length > 0) ??
    assignments.find((a) => a.submissions.length > 0) ??
    assignments[0];

  const gradableSubmissions = useMemo(
    () => assignment.submissions.filter((s) => s.status !== 'Not submitted'),
    [assignment.submissions]
  );

  const [activeSubmissionId, setActiveSubmissionId] = useState<string>(
    gradableSubmissions[0]?.id ?? ''
  );
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'Submitted' | 'Graded' | 'Not submitted'>('all');
  const [marksInput, setMarksInput] = useState('');
  const [feedbackInput, setFeedbackInput] = useState('');
  const [banner, setBanner] = useState<{
    tone: 'success' | 'info' | 'error';
    text: string;
  } | null>(null);
  const [inspectOpen, setInspectOpen] = useState(false);

  useEffect(() => {
    const first = gradableSubmissions[0]?.id ?? '';
    setActiveSubmissionId(first);
    setBanner(null);
  }, [assignment.id, gradableSubmissions]);

  const activeSubmission: Submission | undefined =
    gradableSubmissions.find((s) => s.id === activeSubmissionId) ?? gradableSubmissions[0];

  useEffect(() => {
    if (!activeSubmission) {
      setMarksInput('');
      setFeedbackInput('');
      return;
    }
    const existing = activeSubmission.marks ?? activeSubmission.draftMarks;
    setMarksInput(existing !== null && existing !== undefined ? String(existing) : '');
    setFeedbackInput(activeSubmission.trainerFeedback || '');
  }, [activeSubmission?.id, activeSubmission?.marks, activeSubmission?.draftMarks, activeSubmission?.trainerFeedback]);

  const filteredSubmissions = useMemo(() => {
    const q = search.trim().toLowerCase();
    return assignment.submissions.filter((s) => {
      if (q && !s.name.toLowerCase().includes(q)) return false;
      if (statusFilter !== 'all' && s.status !== statusFilter) return false;
      return true;
    });
  }, [assignment.submissions, search, statusFilter]);

  const stats = useMemo(() => {
    const enrolled = assignment.enrolled;
    const submitted = assignment.submittedBase;
    const notSubmitted = Math.max(0, enrolled - submitted);
    const localGraded = assignment.submissions.filter((s) => s.status === 'Graded').length;
    const graded = Math.min(submitted, assignment.gradedBase + localGraded);
    const awaiting = Math.max(0, submitted - graded);
    return { enrolled, submitted, notSubmitted, awaiting, graded };
  }, [assignment]);

  const activeIndex = gradableSubmissions.findIndex((s) => s.id === activeSubmission?.id);

  const handleStep = (delta: number) => {
    if (gradableSubmissions.length === 0) return;
    const nextIdx = (activeIndex + delta + gradableSubmissions.length) % gradableSubmissions.length;
    setActiveSubmissionId(gradableSubmissions[nextIdx].id);
    setBanner(null);
  };

  const handleApplyAI = () => {
    if (!activeSubmission) return;
    setMarksInput(String(activeSubmission.aiMarks ?? 88));
    setFeedbackInput(activeSubmission.aiFeedback);
    setBanner({
      tone: 'info',
      text: `AI suggestion copied into form for ${activeSubmission.name}. Review and click Publish grade to save.`,
    });
  };

  const handleSaveDraft = () => {
    if (!activeSubmission) return;
    const parsed = marksInput.trim() === '' ? null : Number(marksInput);
    if (parsed !== null && (Number.isNaN(parsed) || parsed < 0 || parsed > assignment.totalMarks)) {
      setBanner({
        tone: 'error',
        text: `Enter valid marks between 0 and ${assignment.totalMarks} before saving draft.`,
      });
      return;
    }
    onSaveDraft(assignment.id, activeSubmission.id, parsed, feedbackInput.trim());
    setBanner({
      tone: 'info',
      text: `Draft saved for ${activeSubmission.name}.`,
    });
  };

  const handlePublish = () => {
    if (!activeSubmission) return;
    const val = Number(marksInput);
    if (
      marksInput.trim() === '' ||
      Number.isNaN(val) ||
      val < 0 ||
      val > assignment.totalMarks
    ) {
      setBanner({
        tone: 'error',
        text: `Enter valid marks between 0 and ${assignment.totalMarks} before publishing.`,
      });
      return;
    }
    onPublishGrade(assignment.id, activeSubmission.id, val, feedbackInput.trim());
    setBanner({
      tone: 'success',
      text: `Saved grade (${val}/${assignment.totalMarks}) for ${activeSubmission.name}.`,
    });
  };

  const statusBadgeClass = (st: Submission['status']) => {
    if (st === 'Graded') return 'bg-success-container text-on-success-container';
    if (st === 'Submitted') return 'bg-warning-container text-on-warning-container';
    return 'bg-surface-container-high text-on-surface-variant';
  };

  return (
    <div className="meridian-enter flex flex-col gap-gutter-lg">
      {/* Assignment Header */}
      <section className="flex flex-wrap items-end justify-between gap-gutter-md">
        <div className="flex flex-col gap-gutter-xs min-w-0">
          <span className="font-label text-label-sm text-secondary">
            {assignment.courseTitle} · Due {assignment.dueLabel}
          </span>
          <div className="flex flex-wrap items-center gap-gutter-sm">
            <h1 className="font-headline text-headline-lg text-on-surface">
              {assignment.title}
            </h1>
            {assignments.filter((a) => a.submissions.length > 0).length > 1 && (
              <select
                aria-label="Switch assignment"
                value={assignment.id}
                onChange={(e) => onSelectAssignment(e.target.value)}
                className="rounded border border-outline-variant bg-surface-container-lowest text-on-surface font-body text-body-sm px-gutter-sm py-1 focus:outline-none focus:border-primary"
              >
                {assignments
                  .filter((a) => a.submissions.length > 0)
                  .map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.title} ({a.courseId})
                    </option>
                  ))}
              </select>
            )}
          </div>
        </div>
        <span className="inline-flex items-center rounded-full bg-secondary-container text-on-secondary-container px-gutter-md py-gutter-xs font-mono text-mono-sm tabular-nums">
          {assignment.totalMarks} pts max
        </span>
      </section>

      {/* 5 Submission Summary Cards */}
      <section
        aria-label="Submission summary"
        className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-gutter-sm sm:gap-gutter-md"
      >
        <div className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-md flex flex-col gap-gutter-xs">
          <span className="font-label text-label-sm text-on-surface-variant">Total enrolled</span>
          <span className="font-headline text-headline-md text-on-surface tabular-nums">
            {stats.enrolled}
          </span>
        </div>
        <div className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-md flex flex-col gap-gutter-xs">
          <span className="font-label text-label-sm text-on-surface-variant">Submitted</span>
          <span className="font-headline text-headline-md text-primary tabular-nums">
            {stats.submitted}
          </span>
        </div>
        <div className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-md flex flex-col gap-gutter-xs">
          <span className="font-label text-label-sm text-on-surface-variant">Not submitted</span>
          <span className="font-headline text-headline-md text-on-surface-variant tabular-nums">
            {stats.notSubmitted}
          </span>
        </div>
        <div className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-md flex flex-col gap-gutter-xs">
          <span className="font-label text-label-sm text-on-surface-variant">
            Awaiting grading
          </span>
          <span className="font-headline text-headline-md text-warning tabular-nums">
            {stats.awaiting}
          </span>
        </div>
        <div className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-md flex flex-col gap-gutter-xs">
          <span className="font-label text-label-sm text-on-surface-variant">Graded</span>
          <span className="font-headline text-headline-md text-success tabular-nums">
            {stats.graded}
          </span>
        </div>
      </section>

      {/* Search & Filter Queue Table */}
      <section className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-md flex flex-col gap-gutter-md">
        <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
          <div className="flex flex-wrap items-center gap-gutter-sm flex-1 min-w-0">
            <div className="relative flex-1 min-w-[200px]">
              <Search
                className="w-4 h-4 text-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search learner by name…"
                aria-label="Search learner by name"
                className="w-full pl-9 pr-gutter-md py-2 rounded border border-outline-variant bg-surface text-on-surface font-body text-body-md focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as 'all' | 'Submitted' | 'Graded' | 'Not submitted')
              }
              aria-label="Filter submissions by status"
              className="rounded border border-outline-variant bg-surface text-on-surface font-body text-body-md px-gutter-md py-2 focus:outline-none focus:border-primary"
            >
              <option value="all">All statuses</option>
              <option value="Submitted">Awaiting grading</option>
              <option value="Graded">Graded</option>
              <option value="Not submitted">Not submitted</option>
            </select>
          </div>
          <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
            Showing {filteredSubmissions.length} learner
            {filteredSubmissions.length === 1 ? '' : 's'}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[580px]">
            <thead>
              <tr className="bg-surface-container-low border-b border-outline-variant">
                <th className="px-gutter-md py-gutter-xs font-label text-label-md text-on-surface-variant">
                  Learner
                </th>
                <th className="px-gutter-md py-gutter-xs font-label text-label-md text-on-surface-variant">
                  Status
                </th>
                <th className="px-gutter-md py-gutter-xs font-label text-label-md text-on-surface-variant">
                  Submitted
                </th>
                <th className="px-gutter-md py-gutter-xs font-label text-label-md text-on-surface-variant">
                  Marks
                </th>
                <th className="px-gutter-md py-gutter-xs font-label text-label-md text-on-surface-variant text-right">
                  Action
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {filteredSubmissions.map((s) => {
                const isSelected = s.id === activeSubmission?.id;
                const label = s.status === 'Submitted' ? 'Awaiting grading' : s.status;
                return (
                  <tr
                    key={s.id}
                    className={`transition-colors ${
                      isSelected ? 'bg-primary-container/35' : 'hover:bg-primary/[0.03]'
                    }`}
                  >
                    <td className="px-gutter-md py-gutter-sm font-label text-label-md text-on-surface whitespace-nowrap">
                      {s.name}
                    </td>
                    <td className="px-gutter-md py-gutter-sm">
                      <span
                        className={`inline-flex items-center rounded-full px-gutter-sm py-0.5 font-label text-label-sm whitespace-nowrap ${statusBadgeClass(
                          s.status
                        )}`}
                      >
                        {label}
                      </span>
                    </td>
                    <td className="px-gutter-md py-gutter-sm font-mono text-mono-sm text-on-surface-variant tabular-nums whitespace-nowrap">
                      {s.submittedAt}
                    </td>
                    <td className="px-gutter-md py-gutter-sm font-mono text-mono-sm text-on-surface tabular-nums whitespace-nowrap">
                      {s.marks !== null
                        ? `${s.marks} / ${assignment.totalMarks}`
                        : s.draftMarks !== null
                        ? `${s.draftMarks} (draft)`
                        : '—'}
                    </td>
                    <td className="px-gutter-md py-gutter-sm text-right">
                      {s.status !== 'Not submitted' ? (
                        <button
                          type="button"
                          onClick={() => {
                            setActiveSubmissionId(s.id);
                            setBanner(null);
                          }}
                          className={`inline-flex items-center rounded px-gutter-sm py-gutter-xs font-label text-label-sm cursor-pointer transition-colors whitespace-nowrap ${
                            isSelected
                              ? 'bg-primary text-on-primary'
                              : 'border border-outline-variant bg-surface-container-lowest text-primary hover:bg-surface-container-low'
                          }`}
                        >
                          {isSelected ? 'Selected' : 'Grade'}
                        </button>
                      ) : (
                        <span className="font-body text-body-sm text-on-surface-variant">—</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Feedback Banner */}
      {banner && (
        <div
          role="status"
          className={`meridian-enter rounded-md border px-gutter-lg py-gutter-sm flex items-center justify-between gap-gutter-sm ${
            banner.tone === 'success'
              ? 'border-success bg-success-container text-on-success-container'
              : banner.tone === 'info'
              ? 'border-secondary bg-secondary-container text-on-secondary-container'
              : 'border-error bg-error-container text-on-error-container'
          }`}
        >
          <div className="flex items-center gap-gutter-sm">
            {banner.tone === 'error' ? (
              <AlertCircle className="w-[18px] h-[18px] shrink-0" aria-hidden="true" />
            ) : (
              <CheckCircle2 className="w-[18px] h-[18px] shrink-0" aria-hidden="true" />
            )}
            <span className="font-label text-label-md">{banner.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setBanner(null)}
            aria-label="Dismiss notification"
            className="cursor-pointer opacity-80 hover:opacity-100"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Active Learner Queue Bar & 2-Col Grading Workspace */}
      {activeSubmission && (
        <>
          <section className="bg-surface-container-lowest border border-outline-variant rounded-md px-gutter-md sm:px-gutter-lg py-gutter-md flex flex-wrap items-center justify-between gap-gutter-md">
            <div className="flex items-center gap-gutter-md">
              <div className="w-10 h-10 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center font-label text-label-md shrink-0">
                {activeSubmission.initials}
              </div>
              <div className="flex flex-col">
                <h2 className="font-headline text-headline-sm text-on-surface">
                  {activeSubmission.name}
                </h2>
                <span className="font-body text-body-sm text-on-surface-variant tabular-nums">
                  Submitted {activeSubmission.submittedAt} ·{' '}
                  {activeSubmission.status === 'Graded'
                    ? `Graded (${activeSubmission.marks}/${assignment.totalMarks})`
                    : 'Awaiting grading'}
                  {' · '}
                  Submission {activeIndex + 1} of {gradableSubmissions.length}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-gutter-sm">
              <button
                type="button"
                onClick={() => handleStep(-1)}
                className="inline-flex items-center gap-gutter-xs rounded border border-outline-variant bg-surface-container-lowest text-primary px-gutter-md py-gutter-xs font-label text-label-md hover:bg-surface-container-low cursor-pointer whitespace-nowrap"
              >
                <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                <span>Previous</span>
              </button>
              <button
                type="button"
                onClick={() => handleStep(1)}
                className="inline-flex items-center gap-gutter-xs rounded border border-outline-variant bg-surface-container-lowest text-primary px-gutter-md py-gutter-xs font-label text-label-md hover:bg-surface-container-low cursor-pointer whitespace-nowrap"
              >
                <span>Next</span>
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </section>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
            {/* Left: Learner Submission */}
            <section className="lg:col-span-7 bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-md sm:p-gutter-lg flex flex-col gap-gutter-md">
              <div className="flex items-center justify-between gap-gutter-sm pb-gutter-sm border-b border-outline-variant">
                <h2 className="font-headline text-headline-sm text-on-surface">
                  Learner submission
                </h2>
                <span className="inline-flex items-center rounded-full bg-secondary-container text-on-secondary-container px-gutter-sm py-0.5 font-label text-label-sm tabular-nums">
                  {assignment.totalMarks} pts max
                </span>
              </div>

              <div className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-on-surface-variant">
                  Summary notes
                </span>
                <p className="font-body text-body-md text-on-surface text-pretty">
                  {activeSubmission.summaryNotes}
                </p>
              </div>

              <div className="rounded border border-outline-variant bg-surface-container-low p-gutter-md flex flex-wrap items-center justify-between gap-gutter-md">
                <div className="flex items-center gap-gutter-sm min-w-0">
                  <FileCode2 className="w-5 h-5 text-primary shrink-0" aria-hidden="true" />
                  <div className="flex flex-col min-w-0">
                    <span className="font-title text-title-md text-on-surface truncate">
                      {activeSubmission.fileName}
                    </span>
                    <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
                      {activeSubmission.fileMeta}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setInspectOpen(true)}
                  className="inline-flex items-center gap-gutter-xs rounded border border-outline-variant bg-surface-container-lowest text-primary px-gutter-md py-gutter-xs font-label text-label-md hover:bg-surface-container cursor-pointer whitespace-nowrap"
                >
                  Inspect file
                </button>
              </div>

              <div className="rounded border border-outline-variant bg-surface-container-low p-gutter-md flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-on-surface-variant">
                  Benchmark output
                </span>
                <pre className="font-mono text-mono-sm text-on-surface overflow-x-auto tabular-nums leading-relaxed">
                  {activeSubmission.benchmarkOutput}
                </pre>
              </div>
            </section>

            {/* Right: AI Suggestion + Marks & Feedback Form */}
            <div className="lg:col-span-5 flex flex-col gap-gutter-md">
              <section className="bg-surface-container-lowest border border-secondary rounded-md p-gutter-md sm:p-gutter-lg flex flex-col gap-gutter-md">
                <div className="flex items-center justify-between gap-gutter-sm">
                  <div className="flex items-center gap-gutter-xs">
                    <Sparkles className="w-4 h-4 text-secondary shrink-0" aria-hidden="true" />
                    <h2 className="font-headline text-headline-sm text-on-surface">
                      AI suggestion
                    </h2>
                  </div>
                  <span className="inline-flex items-center rounded-full bg-secondary-container text-on-secondary-container px-gutter-sm py-0.5 font-mono text-mono-md tabular-nums">
                    {activeSubmission.aiMarks ?? 0} / {assignment.totalMarks}
                  </span>
                </div>

                <div className="flex flex-col gap-gutter-xs">
                  {activeSubmission.rubric.map((r) => (
                    <div
                      key={r.label}
                      className="flex items-center justify-between font-body text-body-sm text-on-surface-variant tabular-nums gap-2"
                    >
                      <span>{r.label}</span>
                      <span className="font-mono text-mono-sm text-on-surface shrink-0">
                        {r.score} / {r.max}
                      </span>
                    </div>
                  ))}
                </div>

                <p className="rounded bg-surface-container-low p-gutter-sm font-body text-body-sm text-on-surface text-pretty">
                  {activeSubmission.aiFeedback}
                </p>

                <button
                  type="button"
                  onClick={handleApplyAI}
                  className="w-full inline-flex items-center justify-center gap-gutter-xs rounded bg-secondary-container text-on-secondary-container border border-secondary px-gutter-md py-gutter-xs font-label text-label-md hover:bg-secondary hover:text-on-secondary transition-colors cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" aria-hidden="true" />
                  <span>Apply AI suggestion</span>
                </button>
              </section>

              <section className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-md sm:p-gutter-lg flex flex-col gap-gutter-md">
                <h2 className="font-headline text-headline-sm text-on-surface">
                  Marks &amp; feedback
                </h2>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handlePublish();
                  }}
                  className="flex flex-col gap-gutter-md"
                >
                  <div className="flex flex-col gap-gutter-xs">
                    <label
                      htmlFor="marks-input"
                      className="font-label text-label-md text-on-surface"
                    >
                      Marks (out of {assignment.totalMarks})
                    </label>
                    <input
                      id="marks-input"
                      type="number"
                      min={0}
                      max={assignment.totalMarks}
                      value={marksInput}
                      onChange={(e) => setMarksInput(e.target.value)}
                      placeholder={`0–${assignment.totalMarks}`}
                      className="rounded border border-outline-variant bg-surface text-on-surface font-mono text-mono-md tabular-nums px-gutter-sm py-gutter-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                    />
                  </div>

                  <div className="flex flex-col gap-gutter-xs">
                    <label
                      htmlFor="feedback-input"
                      className="font-label text-label-md text-on-surface"
                    >
                      Trainer feedback
                    </label>
                    <textarea
                      id="feedback-input"
                      rows={4}
                      value={feedbackInput}
                      onChange={(e) => setFeedbackInput(e.target.value)}
                      placeholder="Write constructive feedback for the learner…"
                      className="rounded border border-outline-variant bg-surface text-on-surface font-body text-body-md p-gutter-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-gutter-sm">
                    <button
                      type="button"
                      onClick={handleSaveDraft}
                      className="inline-flex items-center justify-center rounded border border-outline-variant bg-surface-container-lowest text-primary px-gutter-md py-gutter-sm font-label text-label-lg hover:bg-surface-container-low cursor-pointer transition-colors"
                    >
                      Save draft
                    </button>
                    <button
                      type="submit"
                      className="inline-flex items-center justify-center rounded bg-primary text-on-primary px-gutter-md py-gutter-sm font-label text-label-lg hover:bg-on-primary-container cursor-pointer transition-colors"
                    >
                      Publish grade
                    </button>
                  </div>
                </form>
              </section>
            </div>
          </div>

          {/* Code Artifact Inspection Modal */}
          {inspectOpen && (
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="inspect-file-title"
              className="fixed inset-0 z-50 flex items-center justify-center bg-on-surface/50 p-gutter-md sm:p-gutter-lg"
              onClick={(e) => {
                if (e.target === e.currentTarget) setInspectOpen(false);
              }}
            >
              <div className="meridian-surface-in bg-surface-container-lowest border border-outline-variant rounded-md w-full max-w-3xl max-h-[85vh] flex flex-col overflow-hidden">
                <div className="px-gutter-lg py-gutter-md border-b border-outline-variant flex items-center justify-between gap-gutter-md bg-surface-container-low">
                  <div className="flex items-center gap-gutter-sm min-w-0">
                    <FileCode2 className="w-5 h-5 text-primary shrink-0" aria-hidden="true" />
                    <div className="flex flex-col min-w-0">
                      <h2
                        id="inspect-file-title"
                        className="font-title text-title-md text-on-surface truncate"
                      >
                        {activeSubmission.fileName}
                      </h2>
                      <span className="font-mono text-mono-sm text-on-surface-variant">
                        {activeSubmission.name} · {activeSubmission.fileMeta}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setInspectOpen(false)}
                    aria-label="Close file preview"
                    className="inline-flex items-center justify-center w-8 h-8 rounded border border-outline-variant bg-surface-container-lowest text-on-surface hover:bg-surface-container cursor-pointer"
                  >
                    <X className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
                <div className="p-gutter-lg overflow-auto bg-surface">
                  <pre className="font-mono text-mono-sm text-on-surface leading-relaxed whitespace-pre">
                    {activeSubmission.fileContent}
                  </pre>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};
