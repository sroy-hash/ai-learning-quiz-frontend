import { useMemo, useState } from 'react';
import { CourseTabs } from '../components/CourseTabs';
import { useApp } from '../context/AppContext';
import { SAMPLE_SUBMISSION_LEARNERS } from '../data/seedData';
import type { AssignmentItem } from '../types';

function StatusBadge({ status }: { status: AssignmentItem['status'] }) {
  if (status === 'Published') {
    return (
      <span className="inline-flex items-center gap-1 rounded-sm bg-success-container text-success px-2 py-[2px] font-label text-label-sm">
        <span className="material-symbols-outlined text-[14px]">check_circle</span>
        Published
      </span>
    );
  }
  if (status === 'Draft') {
    return (
      <span className="inline-flex items-center gap-1 rounded-sm bg-warning-container text-warning px-2 py-[2px] font-label text-label-sm">
        <span className="material-symbols-outlined text-[14px]">edit_note</span>
        Draft
      </span>
    );
  }
  if (status === 'Completed') {
    return (
      <span className="inline-flex items-center gap-1 rounded-sm bg-secondary/15 text-secondary px-2 py-[2px] font-label text-label-sm">
        <span className="material-symbols-outlined text-[14px]">task_alt</span>
        Completed
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-sm bg-surface-container-low text-on-surface-variant px-2 py-[2px] font-label text-label-sm">
      <span className="material-symbols-outlined text-[14px]">lock</span>
      Closed
    </span>
  );
}

interface FormState {
  id: string | null;
  title: string;
  course: string;
  topic: string;
  sourceDoc: string;
  dueIso: string;
  marks: number;
  status: AssignmentItem['status'];
  desc: string;
  rubric: string;
  instructions: string;
}

const EMPTY_FORM: FormState = {
  id: null,
  title: '',
  course: 'GenAI Engineering Foundations',
  topic: 'AsyncIO Event Loops & Coroutines',
  sourceDoc: 'asyncio_notes.pdf',
  dueIso: '2026-12-28',
  marks: 100,
  status: 'Draft',
  desc: '',
  rubric: '',
  instructions: '',
};

export function AssignmentsView() {
  const { assignments, setAssignments, docs, topics, showToast } = useApp();

  const [courseFilter, setCourseFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortOrder, setSortOrder] = useState<'due-asc' | 'due-desc' | 'title-asc'>('due-asc');

  const [editorOpen, setEditorOpen] = useState(false);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [isGenerating, setIsGenerating] = useState(false);

  const [previewItem, setPreviewItem] = useState<AssignmentItem | null>(null);
  const [submissionsItem, setSubmissionsItem] = useState<AssignmentItem | null>(null);
  const [deleteItem, setDeleteItem] = useState<AssignmentItem | null>(null);

  const courseOptions = useMemo(() => {
    return Array.from(new Set(assignments.map((a) => a.course)));
  }, [assignments]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = assignments.filter((a) => {
      if (courseFilter !== 'all' && a.course !== courseFilter) return false;
      if (statusFilter !== 'all' && a.status !== statusFilter) return false;
      if (
        q &&
        !a.title.toLowerCase().includes(q) &&
        !a.topic.toLowerCase().includes(q) &&
        !a.course.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
    return [...list].sort((a, b) => {
      if (sortOrder === 'title-asc') return a.title.localeCompare(b.title);
      if (sortOrder === 'due-desc') return b.dueIso.localeCompare(a.dueIso);
      return a.dueIso.localeCompare(b.dueIso);
    });
  }, [assignments, courseFilter, statusFilter, search, sortOrder]);

  const totalCount = assignments.length;
  const draftCount = assignments.filter((a) => a.status === 'Draft').length;
  const publishedCount = assignments.filter((a) => a.status === 'Published').length;
  const pendingGrading = assignments.reduce((acc, a) => acc + a.pending, 0);

  const openCreate = () => {
    setForm({
      ...EMPTY_FORM,
      topic: topics[0]?.name || EMPTY_FORM.topic,
      sourceDoc: docs.find((d) => d.status === 'Ready')?.name || EMPTY_FORM.sourceDoc,
    });
    setEditorOpen(true);
  };

  const openEdit = (item: AssignmentItem) => {
    setForm({
      id: item.id,
      title: item.title,
      course: item.course,
      topic: item.topic,
      sourceDoc: item.sourceDoc || 'asyncio_notes.pdf',
      dueIso: item.dueIso,
      marks: item.marks,
      status: item.status,
      desc: item.desc,
      rubric: item.rubric || '',
      instructions: item.instructions || '',
    });
    setEditorOpen(true);
  };

  const formatDueLabel = (iso: string) => {
    const d = new Date(`${iso}T00:00:00`);
    if (Number.isNaN(d.getTime())) return iso;
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const handleGenerateDraft = async () => {
    setIsGenerating(true);
    try {
      const res = await fetch('/api/generate-assignment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          course: form.course,
          topic: form.topic,
          sourceDoc: form.sourceDoc,
        }),
      });
      const data = (await res.json()) as {
        title?: string;
        description?: string;
        rubric?: string;
        instructions?: string;
        error?: string;
      };
      if (!res.ok) {
        throw new Error(data.error || 'Failed to generate assignment draft.');
      }
      setForm((prev) => ({
        ...prev,
        title: data.title || prev.title,
        desc: data.description || prev.desc,
        rubric: data.rubric || prev.rubric,
        instructions: data.instructions || prev.instructions,
      }));
      showToast('AI draft populated — review and edit before saving.', 'success');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to generate assignment draft.';
      showToast(msg, 'error');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) {
      showToast('Please enter an assignment title.', 'error');
      return;
    }

    if (form.id) {
      setAssignments((prev) =>
        prev.map((a) =>
          a.id === form.id
            ? {
                ...a,
                title: form.title.trim(),
                course: form.course,
                topic: form.topic,
                sourceDoc: form.sourceDoc,
                dueIso: form.dueIso,
                dueLabel: formatDueLabel(form.dueIso),
                marks: form.marks,
                status: form.status,
                desc: form.desc.trim(),
                rubric: form.rubric.trim(),
                instructions: form.instructions.trim(),
              }
            : a
        )
      );
      showToast(`Updated "${form.title.trim()}".`, 'success');
    } else {
      const today = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      const newItem: AssignmentItem = {
        id: `asg-${Date.now()}`,
        title: form.title.trim(),
        course: form.course,
        topic: form.topic,
        sourceDoc: form.sourceDoc,
        created: today,
        dueIso: form.dueIso,
        dueLabel: formatDueLabel(form.dueIso),
        marks: form.marks,
        status: form.status,
        enrolled: 48,
        submitted: 0,
        graded: 0,
        pending: 0,
        desc: form.desc.trim() || 'Practical hands-on engineering assignment.',
        rubric: form.rubric.trim(),
        instructions: form.instructions.trim(),
      };
      setAssignments((prev) => [newItem, ...prev]);
      showToast(`Created "${newItem.title}".`, 'success');
    }
    setEditorOpen(false);
  };

  const handlePublish = (item: AssignmentItem) => {
    setAssignments((prev) =>
      prev.map((a) => (a.id === item.id ? { ...a, status: 'Published' } : a))
    );
    showToast(`Published "${item.title}" to ${item.enrolled} learners.`, 'success');
  };

  const confirmDelete = () => {
    if (!deleteItem) return;
    setAssignments((prev) => prev.filter((a) => a.id !== deleteItem.id));
    showToast(`Deleted "${deleteItem.title}".`, 'info');
    setDeleteItem(null);
  };

  const clearFilters = () => {
    setCourseFilter('all');
    setSearch('');
    setStatusFilter('all');
    setSortOrder('due-asc');
  };

  return (
    <div className="flex flex-col min-h-full meridian-enter">
      {/* Header matching Assignments___Trainer.html */}
      <div className="bg-surface-container-lowest border-b border-outline-variant px-gutter-md lg:px-gutter-xl pt-gutter-lg pb-gutter-md">
        <div className="flex flex-col gap-gutter-md lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-gutter-xs mb-1">
              <span className="inline-flex items-center gap-1 rounded-sm bg-primary/10 text-primary px-2 py-[2px] font-label text-label-sm">
                <span className="material-symbols-outlined text-[14px]">co_present</span>
                Trainer View
              </span>
              <span className="text-outline-variant">·</span>
              <span className="font-mono text-mono-sm text-secondary">Fall 2026 Cohort</span>
            </div>
            <h1 className="font-display text-display-md text-on-surface tracking-tight">
              Assignments
            </h1>
            <p className="font-body text-body-md text-on-surface-variant mt-1">
              Create hands-on project drafts, publish rubrics, and review submission progress.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-gutter-sm">
            <select
              value={courseFilter}
              onChange={(e) => setCourseFilter(e.target.value)}
              aria-label="Filter by course"
              className="rounded-md border border-outline-variant bg-surface px-3 py-2 font-body text-body-md text-on-surface focus:outline-none focus:border-primary"
            >
              <option value="all">All courses ({courseOptions.length})</option>
              {courseOptions.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={openCreate}
              className="inline-flex items-center gap-1.5 rounded-md bg-primary text-on-primary px-gutter-md py-2.5 font-label text-label-md hover:bg-primary-container cursor-pointer whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-[18px]">add</span>
              Create assignment
            </button>
          </div>
        </div>
      </div>

      <CourseTabs variant="underline" active="assignments" />

      <div className="px-gutter-md lg:px-gutter-xl py-gutter-lg max-w-[1440px] w-full space-y-gutter-lg">
        {/* 4 KPI cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-gutter-md">
          <div className="rounded-lg bg-surface-container-lowest border border-outline-variant p-gutter-md">
            <span className="font-label text-label-sm uppercase tracking-wider text-on-surface-variant">
              Total assignments
            </span>
            <div className="font-display text-display-md text-on-surface tabular-nums mt-1">
              {totalCount}
            </div>
          </div>
          <div className="rounded-lg bg-surface-container-lowest border border-outline-variant p-gutter-md">
            <span className="font-label text-label-sm uppercase tracking-wider text-on-surface-variant">
              Draft
            </span>
            <div className="font-display text-display-md text-warning tabular-nums mt-1">
              {draftCount}
            </div>
          </div>
          <div className="rounded-lg bg-surface-container-lowest border border-outline-variant p-gutter-md">
            <span className="font-label text-label-sm uppercase tracking-wider text-on-surface-variant">
              Published
            </span>
            <div className="font-display text-display-md text-success tabular-nums mt-1">
              {publishedCount}
            </div>
          </div>
          <div className="rounded-lg bg-surface-container-lowest border border-outline-variant p-gutter-md">
            <span className="font-label text-label-sm uppercase tracking-wider text-on-surface-variant">
              Pending grading
            </span>
            <div className="font-display text-display-md text-primary tabular-nums mt-1">
              {pendingGrading}
            </div>
          </div>
        </div>

        {/* Search / Status / Sort bar */}
        <div className="rounded-lg bg-surface-container-lowest border border-outline-variant p-gutter-md flex flex-col gap-gutter-sm lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-col sm:flex-row sm:items-center gap-gutter-sm flex-1">
            <div className="relative flex-1 max-w-md">
              <span className="material-symbols-outlined text-[18px] text-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none">
                search
              </span>
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search assignments or topics…"
                aria-label="Search assignments"
                className="w-full rounded-md border border-outline-variant bg-surface pl-10 pr-3 py-2 font-body text-body-md text-on-surface focus:outline-none focus:border-primary"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter by status"
              className="rounded-md border border-outline-variant bg-surface px-3 py-2 font-body text-body-md text-on-surface focus:outline-none focus:border-primary"
            >
              <option value="all">All statuses</option>
              <option value="Draft">Draft</option>
              <option value="Published">Published</option>
              <option value="Closed">Closed</option>
              <option value="Completed">Completed</option>
            </select>
          </div>

          <div className="flex items-center gap-gutter-sm">
            <select
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value as 'due-asc' | 'due-desc' | 'title-asc')}
              aria-label="Sort assignments"
              className="rounded-md border border-outline-variant bg-surface px-3 py-2 font-body text-body-md text-on-surface focus:outline-none focus:border-primary"
            >
              <option value="due-asc">Due date: Soonest</option>
              <option value="due-desc">Due date: Latest</option>
              <option value="title-asc">Title: A–Z</option>
            </select>

            {(search || statusFilter !== 'all' || courseFilter !== 'all') && (
              <button
                type="button"
                onClick={clearFilters}
                className="rounded-md border border-outline-variant px-3 py-2 font-label text-label-md text-on-surface-variant hover:bg-surface-container-low cursor-pointer"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        {/* Assignment cards */}
        <div className="grid grid-cols-1 gap-gutter-md">
          {filtered.length === 0 ? (
            <div className="rounded-lg bg-surface-container-lowest border border-outline-variant p-gutter-2xl text-center">
              <span className="material-symbols-outlined text-[36px] text-on-surface-variant/60 mb-2 block">
                assignment
              </span>
              <p className="font-heading text-heading-sm text-on-surface">
                No assignments match your filters
              </p>
            </div>
          ) : (
            filtered.map((item) => {
              const pct = item.enrolled > 0 ? Math.round((item.submitted / item.enrolled) * 100) : 0;
              return (
                <article
                  key={item.id}
                  className="rounded-lg bg-surface-container-lowest border border-outline-variant p-gutter-lg space-y-gutter-md"
                >
                  <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-gutter-sm">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="font-heading text-heading-lg text-on-surface">{item.title}</h2>
                        <StatusBadge status={item.status} />
                      </div>
                      <div className="font-body text-body-sm text-on-surface-variant flex flex-wrap items-center gap-x-2 gap-y-1">
                        <span>{item.course}</span>
                        <span>·</span>
                        <span className="text-secondary">{item.topic}</span>
                        <span>·</span>
                        <span className="font-mono text-mono-sm">{item.marks} marks</span>
                        <span>·</span>
                        <span>Due {item.dueLabel}</span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setPreviewItem(item)}
                        className="inline-flex items-center gap-1 rounded-md border border-outline-variant px-2.5 py-1.5 font-label text-label-sm text-on-surface hover:bg-surface-container-low cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-[15px]">visibility</span>
                        Preview
                      </button>
                      <button
                        type="button"
                        onClick={() => openEdit(item)}
                        className="inline-flex items-center gap-1 rounded-md border border-outline-variant px-2.5 py-1.5 font-label text-label-sm text-on-surface hover:bg-surface-container-low cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-[15px]">edit</span>
                        Edit
                      </button>
                      {item.status === 'Draft' ? (
                        <button
                          type="button"
                          onClick={() => handlePublish(item)}
                          className="inline-flex items-center gap-1 rounded-md bg-primary text-on-primary px-3 py-1.5 font-label text-label-sm hover:bg-primary-container cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-[15px]">publish</span>
                          Publish
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setSubmissionsItem(item)}
                          className="inline-flex items-center gap-1 rounded-md bg-primary text-on-primary px-3 py-1.5 font-label text-label-sm hover:bg-primary-container cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-[15px]">grading</span>
                          View submissions
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setDeleteItem(item)}
                        aria-label={`Delete ${item.title}`}
                        className="inline-flex items-center justify-center rounded-md border border-outline-variant p-1.5 text-on-surface-variant hover:text-error hover:border-error/40 cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-[16px]">delete</span>
                      </button>
                    </div>
                  </div>

                  {item.status === 'Draft' ? (
                    <p className="font-body text-body-md text-on-surface-variant">{item.desc}</p>
                  ) : (
                    <div className="space-y-2 pt-2 border-t border-outline-variant/60">
                      <div className="flex flex-wrap items-center justify-between gap-2 font-body text-body-sm">
                        <span className="text-on-surface-variant">
                          Submission progress:{' '}
                          <strong className="font-mono text-on-surface tabular-nums">
                            {item.submitted}/{item.enrolled}
                          </strong>{' '}
                          submitted ({pct}%)
                        </span>
                        <div className="flex items-center gap-3 font-mono text-mono-sm">
                          <span className="text-success">{item.graded} graded</span>
                          <span className={item.pending > 0 ? 'text-warning' : 'text-on-surface-variant'}>
                            {item.pending} pending
                          </span>
                        </div>
                      </div>
                      <div className="h-2 w-full rounded-full bg-surface-container-low overflow-hidden">
                        <div
                          className="h-full rounded-full bg-secondary transition-all duration-300"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  )}
                </article>
              );
            })
          )}
        </div>
      </div>

      {/* Create / Edit Modal with AI Draft Generator */}
      {editorOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="asg-editor-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-gutter-md"
        >
          <form
            onSubmit={handleSave}
            className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-lg bg-surface-container-lowest border border-outline-variant p-gutter-lg space-y-gutter-md shadow-xl meridian-surface-in"
          >
            <div className="flex items-center justify-between border-b border-outline-variant pb-gutter-sm">
              <h2 id="asg-editor-title" className="font-heading text-heading-lg text-on-surface">
                {form.id ? 'Edit assignment' : 'Create assignment'}
              </h2>
              <button
                type="button"
                onClick={() => setEditorOpen(false)}
                aria-label="Close editor"
                className="text-on-surface-variant hover:text-on-surface cursor-pointer"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            {/* AI Assignment Draft Generator */}
            <div className="rounded-md border border-secondary/30 bg-secondary/[0.06] p-gutter-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-gutter-sm">
              <div>
                <div className="font-label text-label-md text-secondary flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[18px]">auto_awesome</span>
                  AI Assignment Draft Generator
                </div>
                <p className="font-body text-body-sm text-on-surface-variant">
                  Auto-populate title, description, rubric, and instructions from the selected topic & document.
                </p>
              </div>
              <button
                type="button"
                disabled={isGenerating}
                onClick={handleGenerateDraft}
                className="inline-flex items-center justify-center gap-1.5 rounded-md bg-secondary text-on-secondary px-gutter-md py-2 font-label text-label-sm hover:opacity-90 disabled:opacity-60 cursor-pointer whitespace-nowrap"
              >
                <span
                  className={`material-symbols-outlined text-[16px] ${
                    isGenerating ? 'animate-spin' : ''
                  }`}
                >
                  {isGenerating ? 'progress_activity' : 'auto_awesome'}
                </span>
                {isGenerating ? 'Drafting…' : 'Generate draft'}
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
              <div className="sm:col-span-2">
                <label className="block font-label text-label-sm text-on-surface mb-1">
                  Title
                </label>
                <input
                  type="text"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="e.g., Build a Concurrent Rate-Limited Fetcher"
                  className="w-full rounded-md border border-outline-variant bg-surface px-3 py-2 font-body text-body-md text-on-surface focus:outline-none focus:border-primary"
                />
              </div>

              <div>
                <label className="block font-label text-label-sm text-on-surface mb-1">
                  Course
                </label>
                <input
                  type="text"
                  value={form.course}
                  onChange={(e) => setForm({ ...form, course: e.target.value })}
                  className="w-full rounded-md border border-outline-variant bg-surface px-3 py-2 font-body text-body-md text-on-surface focus:outline-none focus:border-primary"
                />
              </div>

              <div>
                <label className="block font-label text-label-sm text-on-surface mb-1">
                  Topic
                </label>
                <select
                  value={form.topic}
                  onChange={(e) => setForm({ ...form, topic: e.target.value })}
                  className="w-full rounded-md border border-outline-variant bg-surface px-3 py-2 font-body text-body-md text-on-surface focus:outline-none focus:border-primary"
                >
                  {topics.map((t) => (
                    <option key={t.id} value={t.name}>
                      {t.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-label text-label-sm text-on-surface mb-1">
                  Source document
                </label>
                <select
                  value={form.sourceDoc}
                  onChange={(e) => setForm({ ...form, sourceDoc: e.target.value })}
                  className="w-full rounded-md border border-outline-variant bg-surface px-3 py-2 font-body text-body-md text-on-surface focus:outline-none focus:border-primary"
                >
                  {docs.map((d) => (
                    <option key={d.id} value={d.name}>
                      {d.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-label text-label-sm text-on-surface mb-1">
                    Due date
                  </label>
                  <input
                    type="date"
                    value={form.dueIso}
                    onChange={(e) => setForm({ ...form, dueIso: e.target.value })}
                    className="w-full rounded-md border border-outline-variant bg-surface px-2.5 py-2 font-body text-body-sm text-on-surface focus:outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="block font-label text-label-sm text-on-surface mb-1">
                    Marks
                  </label>
                  <input
                    type="number"
                    min={10}
                    max={500}
                    value={form.marks}
                    onChange={(e) => setForm({ ...form, marks: Number(e.target.value) || 100 })}
                    className="w-full rounded-md border border-outline-variant bg-surface px-2.5 py-2 font-mono text-mono-sm text-on-surface focus:outline-none focus:border-primary"
                  />
                </div>
              </div>

              <div className="sm:col-span-2">
                <label className="block font-label text-label-sm text-on-surface mb-1">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={form.desc}
                  onChange={(e) => setForm({ ...form, desc: e.target.value })}
                  className="w-full rounded-md border border-outline-variant bg-surface px-3 py-2 font-body text-body-sm text-on-surface focus:outline-none focus:border-primary resize-y"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block font-label text-label-sm text-on-surface mb-1">
                  Instructions
                </label>
                <textarea
                  rows={3}
                  value={form.instructions}
                  onChange={(e) => setForm({ ...form, instructions: e.target.value })}
                  className="w-full rounded-md border border-outline-variant bg-surface px-3 py-2 font-body text-body-sm text-on-surface focus:outline-none focus:border-primary resize-y"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block font-label text-label-sm text-on-surface mb-1">
                  Grading rubric
                </label>
                <textarea
                  rows={2}
                  value={form.rubric}
                  onChange={(e) => setForm({ ...form, rubric: e.target.value })}
                  className="w-full rounded-md border border-outline-variant bg-surface px-3 py-2 font-body text-body-sm text-on-surface focus:outline-none focus:border-primary resize-y"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-gutter-sm border-t border-outline-variant pt-gutter-sm">
              <button
                type="button"
                onClick={() => setEditorOpen(false)}
                className="rounded-md border border-outline-variant px-gutter-md py-2 font-label text-label-md text-on-surface hover:bg-surface-container-low cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-md bg-primary text-on-primary px-gutter-md py-2 font-label text-label-md hover:bg-primary-container cursor-pointer"
              >
                {form.id ? 'Save changes' : 'Create assignment'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Preview Modal */}
      {previewItem && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-gutter-md"
        >
          <div className="w-full max-w-xl rounded-lg bg-surface-container-lowest border border-outline-variant p-gutter-lg space-y-gutter-md shadow-xl meridian-surface-in">
            <div className="flex items-start justify-between gap-2 border-b border-outline-variant pb-gutter-sm">
              <div>
                <StatusBadge status={previewItem.status} />
                <h2 className="font-heading text-heading-lg text-on-surface mt-2">
                  {previewItem.title}
                </h2>
                <p className="font-body text-body-sm text-on-surface-variant">
                  {previewItem.course} · Due {previewItem.dueLabel} · {previewItem.marks} marks
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewItem(null)}
                aria-label="Close preview"
                className="text-on-surface-variant hover:text-on-surface cursor-pointer"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <div className="space-y-gutter-sm font-body text-body-md text-on-surface">
              <div>
                <h3 className="font-label text-label-sm uppercase tracking-wider text-on-surface-variant mb-1">
                  Overview
                </h3>
                <p>{previewItem.desc}</p>
              </div>
              {previewItem.instructions && (
                <div>
                  <h3 className="font-label text-label-sm uppercase tracking-wider text-on-surface-variant mb-1">
                    Instructions
                  </h3>
                  <p className="whitespace-pre-line">{previewItem.instructions}</p>
                </div>
              )}
              {previewItem.rubric && (
                <div>
                  <h3 className="font-label text-label-sm uppercase tracking-wider text-on-surface-variant mb-1">
                    Rubric
                  </h3>
                  <p className="whitespace-pre-line">{previewItem.rubric}</p>
                </div>
              )}
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setPreviewItem(null)}
                className="rounded-md bg-primary text-on-primary px-gutter-md py-2 font-label text-label-md cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Submissions Overview Modal */}
      {submissionsItem && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-gutter-md"
        >
          <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-lg bg-surface-container-lowest border border-outline-variant p-gutter-lg space-y-gutter-md shadow-xl meridian-surface-in">
            <div className="flex items-start justify-between gap-2 border-b border-outline-variant pb-gutter-sm">
              <div>
                <h2 className="font-heading text-heading-lg text-on-surface">
                  Submissions — {submissionsItem.title}
                </h2>
                <p className="font-body text-body-sm text-on-surface-variant">
                  {submissionsItem.course} · Due {submissionsItem.dueLabel}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSubmissionsItem(null)}
                aria-label="Close submissions"
                className="text-on-surface-variant hover:text-on-surface cursor-pointer"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {[
                { label: 'Enrolled', value: submissionsItem.enrolled },
                { label: 'Submitted', value: submissionsItem.submitted },
                { label: 'Graded', value: submissionsItem.graded },
                { label: 'Pending', value: submissionsItem.pending },
                {
                  label: 'Missing',
                  value: Math.max(0, submissionsItem.enrolled - submissionsItem.submitted),
                },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-md bg-surface-container-low p-2.5 text-center"
                >
                  <div className="font-label text-[11px] uppercase tracking-wider text-on-surface-variant">
                    {stat.label}
                  </div>
                  <div className="font-display text-display-sm text-on-surface tabular-nums">
                    {stat.value}
                  </div>
                </div>
              ))}
            </div>

            <div className="overflow-x-auto border border-outline-variant rounded-md">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-surface-container-low border-b border-outline-variant text-on-surface-variant">
                    <th className="py-2 px-3 font-label text-label-sm uppercase">Learner</th>
                    <th className="py-2 px-3 font-label text-label-sm uppercase">Status</th>
                    <th className="py-2 px-3 font-label text-label-sm uppercase">Submitted</th>
                    <th className="py-2 px-3 font-label text-label-sm uppercase text-right">
                      Marks
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant">
                  {SAMPLE_SUBMISSION_LEARNERS.map((row) => (
                    <tr key={row.name}>
                      <td className="py-2.5 px-3 font-heading text-heading-sm text-on-surface">
                        {row.name}
                      </td>
                      <td className="py-2.5 px-3">
                        <span
                          className={`inline-flex rounded-sm px-2 py-[2px] font-label text-label-sm ${
                            row.status === 'Graded'
                              ? 'bg-success-container text-success'
                              : row.status === 'Awaiting grading'
                              ? 'bg-warning-container text-warning'
                              : 'bg-surface-container-low text-on-surface-variant'
                          }`}
                        >
                          {row.status}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 font-body text-body-sm text-on-surface-variant">
                        {row.date}
                      </td>
                      <td className="py-2.5 px-3 font-mono text-mono-sm text-on-surface text-right tabular-nums">
                        {row.marks}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setSubmissionsItem(null)}
                className="rounded-md bg-primary text-on-primary px-gutter-md py-2 font-label text-label-md cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Custom Delete Confirmation Modal (no window.confirm) */}
      {deleteItem && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-gutter-md"
        >
          <div className="w-full max-w-md rounded-lg bg-surface-container-lowest border border-outline-variant p-gutter-lg space-y-gutter-md shadow-xl meridian-surface-in">
            <h2 className="font-heading text-heading-lg text-on-surface">Delete assignment?</h2>
            <p className="font-body text-body-md text-on-surface-variant">
              Are you sure you want to remove “{deleteItem.title}”? This action cannot be undone.
            </p>
            <div className="flex justify-end gap-gutter-sm">
              <button
                type="button"
                onClick={() => setDeleteItem(null)}
                className="rounded-md border border-outline-variant px-gutter-md py-2 font-label text-label-md text-on-surface cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                className="rounded-md bg-error text-white px-gutter-md py-2 font-label text-label-md hover:opacity-90 cursor-pointer"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
