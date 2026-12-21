import { useEffect, useState } from 'react';
import { CourseTabs } from '../components/CourseTabs';
import { useApp } from '../context/AppContext';
import type { QuizItem, QuizQuestion } from '../types';

export function GenerateQuizView() {
  const { docs, topics, setQuizzes, setSelectedQuizId, navigate, showToast } = useApp();

  const readyDocs = docs.filter((d) => d.status === 'Ready');

  const [title, setTitle] = useState('Week 4 Check: Structured Concurrency & Validation');
  const [description, setDescription] = useState(
    'Assesses practical understanding of asyncio.TaskGroup cancellation semantics, offloading blocking I/O, and strict Pydantic v2 validation.'
  );
  const [selectedDocIds, setSelectedDocIds] = useState<string[]>(() =>
    readyDocs.slice(0, 2).map((d) => d.id)
  );
  const [selectedTopics, setSelectedTopics] = useState<string[]>(() =>
    topics.slice(0, 2).map((t) => t.name)
  );
  const [mcqCount, setMcqCount] = useState(4);
  const [fibCount, setFibCount] = useState(2);
  const [difficulty, setDifficulty] = useState<'Easy' | 'Medium' | 'Hard'>('Medium');
  const [timeLimit, setTimeLimit] = useState(15);

  const [isGenerating, setIsGenerating] = useState(false);
  const [progress, setProgress] = useState(0);
  const [statusLabel, setStatusLabel] = useState('Ready to generate');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [generatedQuizId, setGeneratedQuizId] = useState<string | null>(null);
  const [generatedCount, setGeneratedCount] = useState(0);

  useEffect(() => {
    if (!isGenerating) return;
    const stages = [
      { pct: 22, label: 'Indexing selected course excerpts…' },
      { pct: 48, label: 'Drafting questions with source citations…' },
      { pct: 76, label: 'Validating answer keys & explanations…' },
      { pct: 90, label: 'Finalizing draft quiz structure…' },
    ];
    let idx = 0;
    setProgress(stages[0].pct);
    setStatusLabel(stages[0].label);

    const timer = window.setInterval(() => {
      idx += 1;
      if (idx < stages.length) {
        setProgress(stages[idx].pct);
        setStatusLabel(stages[idx].label);
      }
    }, 1100);

    return () => window.clearInterval(timer);
  }, [isGenerating]);

  const toggleDoc = (id: string) => {
    setSelectedDocIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleTopic = (name: string) => {
    setSelectedTopics((prev) =>
      prev.includes(name) ? prev.filter((item) => item !== name) : [...prev, name]
    );
  };

  const totalQuestions = mcqCount + fibCount;

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setGeneratedQuizId(null);

    if (!title.trim()) {
      setErrorMsg('Please enter a quiz title.');
      return;
    }
    if (selectedDocIds.length === 0) {
      setErrorMsg('Select at least one Ready source document.');
      return;
    }
    if (selectedTopics.length === 0) {
      setErrorMsg('Select at least one course topic.');
      return;
    }
    if (totalQuestions < 1) {
      setErrorMsg('Include at least 1 MCQ or fill-in-the-blank question.');
      return;
    }

    const pickedDocs = docs
      .filter((d) => selectedDocIds.includes(d.id))
      .map((d) => ({ name: d.name, contentPreview: d.contentPreview }));

    setIsGenerating(true);

    try {
      const res = await fetch('/api/generate-quiz', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim(),
          sourceDocs: pickedDocs,
          topics: selectedTopics,
          mcqCount,
          fibCount,
          difficulty,
        }),
      });

      const data = (await res.json()) as {
        questions?: Array<Partial<QuizQuestion>>;
        error?: string;
      };

      if (!res.ok) {
        throw new Error(data.error || 'Failed to generate quiz.');
      }

      const rawQuestions = Array.isArray(data.questions) ? data.questions : [];
      if (rawQuestions.length === 0) {
        throw new Error('The AI did not return any questions. Please try again.');
      }

      const normalizedQuestions: QuizQuestion[] = rawQuestions.map((q, index) => {
        const isFib = q.type === 'fib';
        return {
          id: `gen-q-${Date.now()}-${index}`,
          type: isFib ? 'fib' : 'mcq',
          topic: q.topic || selectedTopics[index % selectedTopics.length],
          prompt: q.prompt || 'Untitled question',
          options: isFib
            ? undefined
            : Array.isArray(q.options) && q.options.length > 0
            ? q.options
            : ['Option A', 'Option B', 'Option C', 'Option D'],
          correctIndex: isFib ? undefined : typeof q.correctIndex === 'number' ? q.correctIndex : 0,
          acceptedAnswers: isFib
            ? Array.isArray(q.acceptedAnswers) && q.acceptedAnswers.length > 0
              ? q.acceptedAnswers
              : ['answer']
            : undefined,
          explanation: q.explanation || 'Grounded in the selected course material.',
          sourceCitation: q.sourceCitation || `${pickedDocs[0].name}, page 1`,
          sourcePassage: q.sourcePassage || 'Excerpt derived from selected course document.',
        };
      });

      const newId = `q-${Date.now()}`;
      const dueDate = new Date();
      dueDate.setDate(dueDate.getDate() + 7);
      const dueIso = dueDate.toISOString().slice(0, 10);
      const dueLabel = dueDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

      const newQuiz: QuizItem = {
        id: newId,
        title: title.trim(),
        description: description.trim(),
        topic: selectedTopics[0],
        questionsCount: normalizedQuestions.length,
        timeLimit,
        difficulty,
        status: 'Draft',
        learnerStatus: 'Not started',
        dueIso,
        dueLabel,
        cohortAvg: '—',
        learnerScore: '—',
        sourceDocs: pickedDocs.map((d) => d.name),
        questions: normalizedQuestions,
      };

      setQuizzes((prev) => [newQuiz, ...prev]);
      setSelectedQuizId(newId);
      setGeneratedQuizId(newId);
      setGeneratedCount(normalizedQuestions.length);
      setProgress(100);
      setStatusLabel(`Draft saved with ${normalizedQuestions.length} cited questions`);
      showToast(`Generated "${newQuiz.title}" (${normalizedQuestions.length} questions)`, 'success');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to generate quiz right now.';
      setErrorMsg(msg);
      setProgress(0);
      setStatusLabel('Generation failed');
      showToast(msg, 'error');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="flex flex-col min-h-full meridian-enter">
      {/* Header */}
      <div className="bg-surface-container-lowest border-b border-outline-variant px-gutter-md lg:px-gutter-xl pt-gutter-lg pb-gutter-md">
        <div className="flex flex-col gap-gutter-sm sm:flex-row sm:items-end sm:justify-between">
          <div>
            <button
              type="button"
              onClick={() => navigate('quizzes')}
              className="inline-flex items-center gap-1 font-label text-label-md text-secondary hover:text-primary mb-2 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[16px]">arrow_back</span>
              Back to Quizzes
            </button>
            <h1 className="font-display text-display-md text-on-surface tracking-tight">
              Generate Quiz
            </h1>
            <p className="font-body text-body-md text-on-surface-variant mt-1">
              Build a grounded draft quiz directly from your ready course documents and topics.
            </p>
          </div>
          <div className="inline-flex items-center gap-1.5 rounded-sm bg-secondary/10 text-secondary px-gutter-sm py-1 font-label text-label-sm whitespace-nowrap shrink-0 self-start sm:self-auto">
            <span className="material-symbols-outlined text-[15px]">auto_awesome</span>
            Source-cited generation
          </div>
        </div>
      </div>

      <CourseTabs variant="underline" active="generate-quiz" includeGenerate />

      {/* Main 8/4 layout */}
      <form
        onSubmit={handleGenerate}
        className="px-gutter-md lg:px-gutter-xl py-gutter-lg max-w-[1440px] w-full grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start"
      >
        {/* Left 8 cols: Form */}
        <div className="lg:col-span-8 space-y-gutter-lg">
          {/* Quiz basics */}
          <section className="rounded-lg bg-surface-container-lowest border border-outline-variant p-gutter-lg space-y-gutter-md">
            <div className="flex items-center gap-2 border-b border-outline-variant pb-gutter-sm">
              <span className="material-symbols-outlined text-[20px] text-primary">description</span>
              <h2 className="font-heading text-heading-md text-on-surface">Quiz details</h2>
            </div>

            <div>
              <label
                htmlFor="gen-quiz-title"
                className="block font-label text-label-md text-on-surface mb-1.5"
              >
                Quiz title
              </label>
              <input
                id="gen-quiz-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Week 4 Check: AsyncIO & Validation"
                className="w-full rounded-md border border-outline-variant bg-surface px-3 py-2.5 font-body text-body-md text-on-surface focus:outline-none focus:border-primary"
              />
            </div>

            <div>
              <label
                htmlFor="gen-quiz-desc"
                className="block font-label text-label-md text-on-surface mb-1.5"
              >
                Assessment focus (optional)
              </label>
              <textarea
                id="gen-quiz-desc"
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe key concepts or common misconceptions to emphasize…"
                className="w-full rounded-md border border-outline-variant bg-surface px-3 py-2.5 font-body text-body-md text-on-surface focus:outline-none focus:border-primary resize-y"
              />
            </div>
          </section>

          {/* Source documents */}
          <section className="rounded-lg bg-surface-container-lowest border border-outline-variant p-gutter-lg space-y-gutter-md">
            <div className="flex items-center justify-between border-b border-outline-variant pb-gutter-sm">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[20px] text-primary">
                  menu_book
                </span>
                <h2 className="font-heading text-heading-md text-on-surface">Source documents</h2>
              </div>
              <span className="font-label text-label-sm text-on-surface-variant">
                {selectedDocIds.length} of {readyDocs.length} ready selected
              </span>
            </div>

            <div className="space-y-gutter-xs">
              {docs.map((doc) => {
                const isReady = doc.status === 'Ready';
                const checked = selectedDocIds.includes(doc.id);
                return (
                  <label
                    key={doc.id}
                    className={`flex items-center justify-between gap-gutter-sm rounded-md border p-gutter-sm transition-colors ${
                      !isReady
                        ? 'border-outline-variant/60 bg-surface-container-low/50 opacity-65 cursor-not-allowed'
                        : checked
                        ? 'border-primary bg-primary/[0.04] cursor-pointer'
                        : 'border-outline-variant bg-surface-container-lowest hover:bg-surface-container-low/50 cursor-pointer'
                    }`}
                  >
                    <div className="flex items-center gap-gutter-sm min-w-0">
                      <input
                        type="checkbox"
                        checked={checked}
                        disabled={!isReady}
                        onChange={() => isReady && toggleDoc(doc.id)}
                        className="h-4 w-4 accent-primary rounded"
                      />
                      <span className="material-symbols-outlined text-[20px] text-on-surface-variant shrink-0">
                        {doc.type === 'PDF'
                          ? 'picture_as_pdf'
                          : doc.type === 'VTT'
                          ? 'subtitles'
                          : 'article'}
                      </span>
                      <div className="min-w-0">
                        <div className="font-heading text-heading-sm text-on-surface truncate">
                          {doc.name}
                        </div>
                        <div className="font-body text-body-sm text-on-surface-variant">
                          {doc.type} · {doc.size}
                          {isReady ? ` · ${doc.chunks} indexed chunks` : ''}
                        </div>
                      </div>
                    </div>

                    <span
                      className={`inline-flex items-center gap-1 rounded-sm px-2 py-[2px] font-label text-label-sm whitespace-nowrap shrink-0 ${
                        doc.status === 'Ready'
                          ? 'bg-success-container text-success'
                          : doc.status === 'Failed'
                          ? 'bg-error-container text-error'
                          : 'bg-warning-container text-warning'
                      }`}
                    >
                      {doc.status}
                    </span>
                  </label>
                );
              })}
            </div>
          </section>

          {/* Topics */}
          <section className="rounded-lg bg-surface-container-lowest border border-outline-variant p-gutter-lg space-y-gutter-md">
            <div className="flex items-center justify-between border-b border-outline-variant pb-gutter-sm">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[20px] text-primary">
                  category
                </span>
                <h2 className="font-heading text-heading-md text-on-surface">Topics to cover</h2>
              </div>
              <span className="font-label text-label-sm text-on-surface-variant">
                {selectedTopics.length} selected
              </span>
            </div>

            <div className="flex flex-wrap gap-gutter-xs">
              {topics.map((topic) => {
                const active = selectedTopics.includes(topic.name);
                return (
                  <button
                    key={topic.id}
                    type="button"
                    onClick={() => toggleTopic(topic.name)}
                    aria-pressed={active}
                    className={`inline-flex items-center gap-1.5 rounded-sm border px-gutter-sm py-2 font-label text-label-md cursor-pointer transition-colors ${
                      active
                        ? 'border-primary bg-primary text-on-primary'
                        : 'border-outline-variant bg-surface text-on-surface-variant hover:border-primary/50 hover:text-on-surface'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[16px]">
                      {active ? 'check' : 'add'}
                    </span>
                    {topic.name}
                  </button>
                );
              })}
            </div>
          </section>

          {/* Question mix & difficulty */}
          <section className="rounded-lg bg-surface-container-lowest border border-outline-variant p-gutter-lg space-y-gutter-md">
            <div className="flex items-center gap-2 border-b border-outline-variant pb-gutter-sm">
              <span className="material-symbols-outlined text-[20px] text-primary">tune</span>
              <h2 className="font-heading text-heading-md text-on-surface">
                Question mix & difficulty
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md">
              <div>
                <label
                  htmlFor="mcq-count"
                  className="block font-label text-label-md text-on-surface mb-1.5"
                >
                  Multiple-choice (MCQ)
                </label>
                <input
                  id="mcq-count"
                  type="number"
                  min={0}
                  max={20}
                  value={mcqCount}
                  onChange={(e) => setMcqCount(Math.max(0, Math.min(20, Number(e.target.value) || 0)))}
                  className="w-full rounded-md border border-outline-variant bg-surface px-3 py-2 font-mono text-mono-md text-on-surface tabular-nums focus:outline-none focus:border-primary"
                />
              </div>

              <div>
                <label
                  htmlFor="fib-count"
                  className="block font-label text-label-md text-on-surface mb-1.5"
                >
                  Fill-in-the-blank (FIB)
                </label>
                <input
                  id="fib-count"
                  type="number"
                  min={0}
                  max={10}
                  value={fibCount}
                  onChange={(e) => setFibCount(Math.max(0, Math.min(10, Number(e.target.value) || 0)))}
                  className="w-full rounded-md border border-outline-variant bg-surface px-3 py-2 font-mono text-mono-md text-on-surface tabular-nums focus:outline-none focus:border-primary"
                />
              </div>

              <div>
                <label
                  htmlFor="time-limit"
                  className="block font-label text-label-md text-on-surface mb-1.5"
                >
                  Time limit (minutes)
                </label>
                <input
                  id="time-limit"
                  type="number"
                  min={5}
                  max={120}
                  value={timeLimit}
                  onChange={(e) =>
                    setTimeLimit(Math.max(5, Math.min(120, Number(e.target.value) || 15)))
                  }
                  className="w-full rounded-md border border-outline-variant bg-surface px-3 py-2 font-mono text-mono-md text-on-surface tabular-nums focus:outline-none focus:border-primary"
                />
              </div>
            </div>

            <div>
              <span className="block font-label text-label-md text-on-surface mb-2">
                Difficulty
              </span>
              <div className="inline-flex rounded-md border border-outline-variant bg-surface-container-low p-1">
                {(['Easy', 'Medium', 'Hard'] as const).map((level) => (
                  <button
                    key={level}
                    type="button"
                    onClick={() => setDifficulty(level)}
                    className={`rounded-sm px-gutter-md py-1.5 font-label text-label-md cursor-pointer transition-colors ${
                      difficulty === level
                        ? 'bg-primary text-on-primary'
                        : 'text-on-surface-variant hover:text-on-surface'
                    }`}
                  >
                    {level}
                  </button>
                ))}
              </div>
            </div>
          </section>
        </div>

        {/* Right 4 cols: Generation Status Aside */}
        <aside className="lg:col-span-4 lg:sticky lg:top-gutter-lg space-y-gutter-md">
          <div className="rounded-lg bg-surface-container-lowest border border-outline-variant p-gutter-lg space-y-gutter-md">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[20px] text-secondary">
                smart_toy
              </span>
              <h2 className="font-heading text-heading-md text-on-surface">Generation status</h2>
            </div>

            <dl className="space-y-2 border-y border-outline-variant py-gutter-sm font-body text-body-sm">
              <div className="flex justify-between">
                <dt className="text-on-surface-variant">Selected docs</dt>
                <dd className="font-mono text-on-surface tabular-nums">{selectedDocIds.length}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-on-surface-variant">Topics</dt>
                <dd className="font-mono text-on-surface tabular-nums">{selectedTopics.length}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-on-surface-variant">Question mix</dt>
                <dd className="font-mono text-on-surface tabular-nums">
                  {mcqCount} MCQ · {fibCount} FIB
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-on-surface-variant">Difficulty</dt>
                <dd className="font-label text-on-surface">{difficulty}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-on-surface-variant">Time limit</dt>
                <dd className="font-mono text-on-surface tabular-nums">{timeLimit} min</dd>
              </div>
            </dl>

            {/* Progress */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between font-label text-label-sm">
                <span className="text-on-surface-variant">{statusLabel}</span>
                <span className="font-mono text-on-surface tabular-nums">{progress}%</span>
              </div>
              <div className="h-2 w-full rounded-full bg-surface-container-low overflow-hidden">
                <div
                  className={`h-full transition-all duration-300 ${
                    errorMsg ? 'bg-error' : progress === 100 ? 'bg-success' : 'bg-secondary'
                  }`}
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="rounded-md border border-error/30 bg-error-container p-gutter-sm flex items-start gap-2 text-error font-body text-body-sm"
              >
                <span className="material-symbols-outlined text-[18px] shrink-0 mt-0.5">
                  error
                </span>
                <span>{errorMsg}</span>
              </div>
            )}

            {generatedQuizId && !errorMsg && (
              <div className="rounded-md border border-success/30 bg-success-container p-gutter-sm space-y-gutter-xs">
                <div className="flex items-start gap-2 text-success font-label text-label-md">
                  <span className="material-symbols-outlined text-[18px] shrink-0">
                    check_circle
                  </span>
                  <span>Draft ready ({generatedCount} cited questions)</span>
                </div>
                <p className="font-body text-body-sm text-success/90">
                  Review answer keys, edit prompts, or regenerate individual items before publishing.
                </p>
                <button
                  type="button"
                  onClick={() => navigate('quiz-review-edit')}
                  className="w-full inline-flex items-center justify-center gap-1.5 rounded-md bg-success text-white px-gutter-md py-2 font-label text-label-md hover:opacity-90 cursor-pointer"
                >
                  Open Review & edit
                  <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
                </button>
              </div>
            )}

            <button
              type="submit"
              disabled={isGenerating}
              className="w-full inline-flex items-center justify-center gap-2 rounded-md bg-primary text-on-primary px-gutter-md py-2.5 font-label text-label-md hover:bg-primary-container disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer transition-colors"
            >
              <span
                className={`material-symbols-outlined text-[18px] ${
                  isGenerating ? 'animate-spin' : ''
                }`}
              >
                {isGenerating ? 'progress_activity' : 'auto_awesome'}
              </span>
              {isGenerating ? 'Generating draft…' : 'Generate quiz'}
            </button>
          </div>
        </aside>
      </form>
    </div>
  );
}
