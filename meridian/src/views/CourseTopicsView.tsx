import { useState } from 'react';
import { AppShell } from '../components/AppShell';
import { CourseTabs } from '../components/CourseTabs';
import { useApp } from '../context/AppContext';
import type { CourseTopic } from '../types';

export function CourseTopicsView() {
  const { topics, setTopics } = useApp();

  const [search, setSearch] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTopic, setEditingTopic] = useState<CourseTopic | null>(null);
  const [nameInput, setNameInput] = useState('');
  const [descInput, setDescInput] = useState('');
  const [nameError, setNameError] = useState(false);
  const [deletingTopic, setDeletingTopic] = useState<CourseTopic | null>(null);

  const q = search.trim().toLowerCase();
  const filtered = topics.filter(
    (t) => !q || t.name.toLowerCase().includes(q) || (t.desc || '').toLowerCase().includes(q)
  );

  const openAdd = () => {
    setEditingTopic(null);
    setNameInput('');
    setDescInput('');
    setNameError(false);
    setModalOpen(true);
  };

  const openEdit = (t: CourseTopic) => {
    setEditingTopic(t);
    setNameInput(t.name);
    setDescInput(t.desc || '');
    setNameError(false);
    setModalOpen(true);
  };

  const handleSave = () => {
    const name = nameInput.trim();
    const desc = descInput.trim();
    if (name.length < 2) {
      setNameError(true);
      return;
    }
    setNameError(false);
    if (editingTopic) {
      setTopics((prev) =>
        prev.map((t) => (t.id === editingTopic.id ? { ...t, name, desc } : t))
      );
      setFeedback(`Updated topic "${name}".`);
    } else {
      setTopics((prev) => [
        ...prev,
        { id: `top-${Date.now()}`, name, desc, docs: 0, questions: 0 },
      ]);
      setFeedback(`Added topic "${name}" (available in Generate Quiz).`);
    }
    setModalOpen(false);
  };

  const moveTopic = (id: string, dir: -1 | 1) => {
    setTopics((prev) => {
      const idx = prev.findIndex((t) => t.id === id);
      const nextIdx = idx + dir;
      if (idx === -1 || nextIdx < 0 || nextIdx >= prev.length) return prev;
      const copy = [...prev];
      [copy[idx], copy[nextIdx]] = [copy[nextIdx], copy[idx]];
      return copy;
    });
  };

  const confirmDelete = () => {
    if (!deletingTopic) return;
    setTopics((prev) => prev.filter((t) => t.id !== deletingTopic.id));
    setFeedback(`Topic "${deletingTopic.name}" deleted.`);
    setDeletingTopic(null);
  };

  return (
    <AppShell
      activeNav="topics"
      breadcrumbs={[
        { label: 'Dashboard', route: 'dashboard' },
        { label: 'GenAI Engineering Foundations' },
        { label: 'Topics' },
      ]}
    >
      {/* Header & Tabs */}
      <section className="flex flex-col gap-gutter-md meridian-enter">
        <div className="flex flex-wrap items-end justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm text-secondary">
              CRS-101 · GenAI Engineering Foundations
            </span>
            <h1 className="font-headline text-headline-lg text-on-surface">Course topics</h1>
            <p className="font-body text-body-md text-on-surface-variant text-pretty max-w-prose">
              Organise topics in teaching order. Topics created here appear directly in Generate
              Quiz.
            </p>
          </div>
          <button
            type="button"
            onClick={openAdd}
            className="inline-flex items-center justify-center gap-gutter-sm rounded bg-primary text-on-primary px-gutter-md py-gutter-sm font-label text-label-lg hover:bg-on-primary-container cursor-pointer transition-colors"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              add
            </span>
            <span>Add Topic</span>
          </button>
        </div>

        <CourseTabs variant="pill" active="topics" />
      </section>

      {/* Feedback Banner */}
      {feedback && (
        <div
          role="status"
          className="rounded-md border border-success bg-success-container text-on-success-container px-gutter-md py-gutter-sm flex items-center justify-between gap-gutter-md meridian-enter"
        >
          <div className="flex items-center gap-gutter-sm">
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              check_circle
            </span>
            <span className="font-body text-body-md">{feedback}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            aria-label="Dismiss"
            className="text-on-success-container cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              close
            </span>
          </button>
        </div>
      )}

      {/* Search & Reorder Toolbar */}
      <section className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-md flex flex-wrap items-center justify-between gap-gutter-md">
        <div className="relative flex-1 min-w-[220px]">
          <span
            className="material-symbols-outlined text-title-md text-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          >
            search
          </span>
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search topics by name or description…"
            aria-label="Search topics"
            className="w-full pl-10 pr-gutter-md py-gutter-sm rounded border border-outline-variant bg-surface text-on-surface font-body text-body-md focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
          />
        </div>
        <button
          type="button"
          onClick={() => setFeedback('Topic order saved and synced with Generate Quiz.')}
          className="inline-flex items-center gap-gutter-xs rounded border border-outline-variant bg-surface-container-lowest text-primary px-gutter-md py-gutter-sm font-label text-label-md hover:bg-surface-container-low cursor-pointer transition-colors"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            save
          </span>
          <span>Save order</span>
        </button>
      </section>

      {/* Ordered Topic List */}
      <section
        aria-label="Ordered topics"
        className="bg-surface-container-lowest border border-outline-variant rounded-md overflow-hidden"
      >
        <header className="px-gutter-lg py-gutter-md border-b border-outline-variant flex items-center justify-between gap-gutter-sm">
          <h2 className="font-headline text-headline-sm text-on-surface">
            Topic sequence (<span className="tabular-nums">{topics.length}</span>)
          </h2>
          <span className="font-body text-body-sm text-on-surface-variant hidden sm:inline">
            Use up/down controls to reorder
          </span>
        </header>

        {filtered.length > 0 ? (
          <ol className="divide-y divide-outline-variant">
            {filtered.map((t, idx) => {
              const globalIndex = topics.findIndex((x) => x.id === t.id);
              return (
                <li
                  key={t.id}
                  className="px-gutter-md sm:px-gutter-lg py-gutter-md flex flex-wrap items-center justify-between gap-gutter-md hover:bg-primary/[0.02] transition-colors"
                >
                  <div className="flex items-start gap-gutter-md flex-1 min-w-0">
                    <span className="font-mono text-mono-md text-primary tabular-nums w-6 shrink-0 pt-0.5">
                      {String(globalIndex + 1).padStart(2, '0')}
                    </span>
                    <div className="flex flex-col gap-gutter-xs min-w-0 flex-1">
                      <span className="font-title text-title-md text-on-surface">{t.name}</span>
                      {t.desc && (
                        <span className="font-body text-body-sm text-on-surface-variant text-pretty">
                          {t.desc}
                        </span>
                      )}
                      <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
                        {t.docs || 0} linked docs · {t.questions || 0} questions
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-gutter-xs shrink-0">
                    <button
                      type="button"
                      disabled={idx === 0 || Boolean(q)}
                      onClick={() => moveTopic(t.id, -1)}
                      aria-label="Move topic up"
                      className="inline-flex items-center justify-center w-9 h-9 rounded border border-outline-variant bg-surface-container-lowest text-on-surface hover:bg-surface-container-low disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                    >
                      <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                        arrow_upward
                      </span>
                    </button>
                    <button
                      type="button"
                      disabled={idx === filtered.length - 1 || Boolean(q)}
                      onClick={() => moveTopic(t.id, 1)}
                      aria-label="Move topic down"
                      className="inline-flex items-center justify-center w-9 h-9 rounded border border-outline-variant bg-surface-container-lowest text-on-surface hover:bg-surface-container-low disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                    >
                      <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                        arrow_downward
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => openEdit(t)}
                      className="inline-flex items-center gap-gutter-xs rounded border border-outline-variant bg-surface-container-lowest text-primary px-gutter-sm py-gutter-xs font-label text-label-md hover:bg-surface-container-low cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                        edit
                      </span>
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeletingTopic(t)}
                      aria-label="Delete topic"
                      className="inline-flex items-center justify-center w-9 h-9 rounded border border-outline-variant bg-surface-container-lowest text-error hover:bg-error-container cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                        delete
                      </span>
                    </button>
                  </div>
                </li>
              );
            })}
          </ol>
        ) : (
          <div className="p-gutter-xl text-center font-body text-body-md text-on-surface-variant">
            No topics match your search. Click &quot;Add Topic&quot; to create one.
          </div>
        )}
      </section>

      {/* Add / Edit Topic Dialog */}
      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="topic-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-on-surface/50 p-gutter-md sm:p-gutter-lg"
        >
          <div className="bg-surface-container-lowest border border-outline-variant rounded-md w-full max-w-lg flex flex-col overflow-hidden meridian-surface-in">
            <header className="px-gutter-lg py-gutter-md border-b border-outline-variant flex items-center justify-between gap-gutter-md">
              <h2 id="topic-modal-title" className="font-headline text-headline-sm text-on-surface">
                {editingTopic ? 'Edit Topic' : 'Add Topic'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close dialog"
                className="inline-flex items-center justify-center w-8 h-8 rounded border border-outline-variant text-on-surface hover:bg-surface-container-low cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  close
                </span>
              </button>
            </header>
            <div className="p-gutter-lg flex flex-col gap-gutter-md">
              <div className="flex flex-col gap-gutter-xs">
                <label htmlFor="topic-name-input" className="font-label text-label-md text-on-surface">
                  Topic name
                </label>
                <input
                  id="topic-name-input"
                  type="text"
                  value={nameInput}
                  onChange={(e) => {
                    setNameInput(e.target.value);
                    if (nameError) setNameError(false);
                  }}
                  placeholder="e.g. Prompt Caching & Streaming"
                  className="rounded border border-outline-variant bg-surface text-on-surface px-gutter-md py-gutter-sm font-body text-body-md focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                />
                {nameError && (
                  <span className="font-body text-body-sm text-error">
                    Topic name is required (min 2 characters).
                  </span>
                )}
              </div>
              <div className="flex flex-col gap-gutter-xs">
                <label htmlFor="topic-desc-input" className="font-label text-label-md text-on-surface">
                  Description (optional)
                </label>
                <textarea
                  id="topic-desc-input"
                  rows={3}
                  value={descInput}
                  onChange={(e) => setDescInput(e.target.value)}
                  placeholder="Briefly describe the concepts covered in this topic…"
                  className="rounded border border-outline-variant bg-surface text-on-surface p-gutter-sm font-body text-body-md focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </div>
            </div>
            <footer className="px-gutter-lg py-gutter-md border-t border-outline-variant bg-surface flex justify-end gap-gutter-sm">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded border border-outline-variant bg-surface-container-lowest text-on-surface px-gutter-md py-gutter-xs font-label text-label-md hover:bg-surface-container-low cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSave}
                className="rounded bg-primary text-on-primary px-gutter-md py-gutter-xs font-label text-label-md hover:bg-on-primary-container cursor-pointer"
              >
                Save
              </button>
            </footer>
          </div>
        </div>
      )}

      {/* Delete Topic Dialog */}
      {deletingTopic && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-topic-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-on-surface/50 p-gutter-md sm:p-gutter-lg"
        >
          <div className="bg-surface-container-lowest border border-outline-variant rounded-md w-full max-w-md flex flex-col overflow-hidden meridian-surface-in">
            <header className="px-gutter-lg py-gutter-md border-b border-outline-variant">
              <h2 id="delete-topic-title" className="font-headline text-headline-sm text-on-surface">
                Delete topic?
              </h2>
            </header>
            <div className="p-gutter-lg">
              <p className="font-body text-body-md text-on-surface">
                Are you sure you want to delete <strong>{deletingTopic.name}</strong>? It will be
                removed from Generate Quiz.
              </p>
            </div>
            <footer className="px-gutter-lg py-gutter-md border-t border-outline-variant bg-surface flex justify-end gap-gutter-sm">
              <button
                type="button"
                onClick={() => setDeletingTopic(null)}
                className="rounded border border-outline-variant bg-surface-container-lowest text-on-surface px-gutter-md py-gutter-xs font-label text-label-md hover:bg-surface-container-low cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                className="rounded bg-error text-on-error px-gutter-md py-gutter-xs font-label text-label-md hover:opacity-90 cursor-pointer"
              >
                Delete
              </button>
            </footer>
          </div>
        </div>
      )}
    </AppShell>
  );
}
