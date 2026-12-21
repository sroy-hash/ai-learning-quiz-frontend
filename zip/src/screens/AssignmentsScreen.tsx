import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  ExternalLink,
  FileCode2,
  FileText,
  Link2,
  Search,
  Trash2,
  UploadCloud,
  X,
} from 'lucide-react';
import {
  AssignmentCategory,
  AssignmentItem,
  NotificationItem,
} from '../types';
import { MobileMenuTrigger, NotificationsButton } from '../components/NotificationsPopover';

interface AssignmentsScreenProps {
  assignments: AssignmentItem[];
  initialSelectedId?: string | null;
  onClearInitialSelected?: () => void;
  onSubmitAssignment: (
    assignmentId: string,
    payload: {
      repoUrl: string;
      notes: string;
      fileName?: string;
      fileSize?: string;
    },
  ) => void;
  notifications: NotificationItem[];
  onMarkAllRead: () => void;
  onSelectNotification: (notif: NotificationItem) => void;
  onOpenMobileMenu: () => void;
  onShowToast: (text: string, variant?: 'info' | 'warning' | 'error' | 'success') => void;
}

type FilterTab = 'all' | AssignmentCategory;
type SortOption = 'due' | 'recent' | 'status';

const ACCEPTED_EXT = ['.py', '.zip', '.pdf'];
const MAX_FILE_BYTES = 25 * 1024 * 1024;

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `(${bytes} B)`;
  if (bytes < 1024 * 1024) return `(${(bytes / 1024).toFixed(1)} KB)`;
  return `(${(bytes / (1024 * 1024)).toFixed(1)} MB)`;
}

export function AssignmentsScreen({
  assignments,
  initialSelectedId,
  onClearInitialSelected,
  onSubmitAssignment,
  notifications,
  onMarkAllRead,
  onSelectNotification,
  onOpenMobileMenu,
  onShowToast,
}: AssignmentsScreenProps) {
  const [activeTab, setActiveTab] = useState<FilterTab>('all');
  const [sortBy, setSortBy] = useState<SortOption>('due');
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // Modal form state
  const [repoUrl, setRepoUrl] = useState('');
  const [notes, setNotes] = useState('');
  const [fileName, setFileName] = useState<string | undefined>(undefined);
  const [fileSize, setFileSize] = useState<string | undefined>(undefined);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const uploadTimerRef = useRef<number | null>(null);

  const selectedAssignment = useMemo(
    () => assignments.find((a) => a.id === selectedId) ?? null,
    [assignments, selectedId],
  );

  const openModal = (item: AssignmentItem) => {
    setSelectedId(item.id);
    setRepoUrl(item.repoDraft ?? '');
    setNotes(item.notesDraft ?? '');
    setFileName(item.fileNameDraft);
    setFileSize(item.fileSizeDraft);
    setUploadProgress(null);
    setFormError(null);
    setConfirmOpen(false);
  };

  useEffect(() => {
    if (initialSelectedId) {
      const target = assignments.find((a) => a.id === initialSelectedId);
      if (target) {
        openModal(target);
      }
      onClearInitialSelected?.();
    }
  }, [initialSelectedId, assignments, onClearInitialSelected]);

  useEffect(() => {
    return () => {
      if (uploadTimerRef.current !== null) {
        window.clearInterval(uploadTimerRef.current);
      }
    };
  }, []);

  const counts = useMemo(
    () => ({
      pending: assignments.filter((a) => a.category === 'pending').length,
      submitted: assignments.filter((a) => a.category === 'submitted').length,
      graded: assignments.filter((a) => a.category === 'graded').length,
    }),
    [assignments],
  );

  const filteredAssignments = useMemo(() => {
    const q = query.trim().toLowerCase();
    return assignments
      .filter((a) => (activeTab === 'all' ? true : a.category === activeTab))
      .filter((a) => {
        if (!q) return true;
        return (
          a.title.toLowerCase().includes(q) ||
          a.courseName.toLowerCase().includes(q) ||
          a.summary.toLowerCase().includes(q) ||
          a.code.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        if (sortBy === 'recent') return b.recentOrder - a.recentOrder;
        if (sortBy === 'status') return a.statusOrder - b.statusOrder;
        return a.dueOrder - b.dueOrder;
      });
  }, [assignments, activeTab, query, sortBy]);

  const handleFilePicked = (file: File | null | undefined) => {
    if (!file) return;
    setFormError(null);
    const lower = file.name.toLowerCase();
    const validExt = ACCEPTED_EXT.some((ext) => lower.endsWith(ext));
    if (!validExt) {
      setFormError('Unsupported file type. Upload a .py, .zip, or .pdf file.');
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      setFormError('File exceeds the 25 MB upload limit.');
      return;
    }

    if (uploadTimerRef.current !== null) {
      window.clearInterval(uploadTimerRef.current);
    }
    setUploadProgress(15);
    setFileName(file.name);
    setFileSize(formatBytes(file.size));

    let pct = 15;
    uploadTimerRef.current = window.setInterval(() => {
      pct = Math.min(100, pct + 25);
      setUploadProgress(pct);
      if (pct >= 100 && uploadTimerRef.current !== null) {
        window.clearInterval(uploadTimerRef.current);
        uploadTimerRef.current = null;
        window.setTimeout(() => setUploadProgress(null), 400);
      }
    }, 120);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    handleFilePicked(e.dataTransfer.files?.[0]);
  };

  const validateAndConfirm = () => {
    setFormError(null);
    const trimmedUrl = repoUrl.trim();
    if (!trimmedUrl && !fileName) {
      setFormError('Please provide either a repository URL or upload a deliverable file.');
      return;
    }
    if (trimmedUrl) {
      try {
        const parsed = new URL(trimmedUrl);
        if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
          setFormError('Repository URL must start with https:// or http://.');
          return;
        }
      } catch {
        setFormError('Please enter a valid repository URL (e.g., https://github.com/user/repo).');
        return;
      }
    }
    setConfirmOpen(true);
  };

  const executeSubmit = () => {
    if (!selectedAssignment) return;
    onSubmitAssignment(selectedAssignment.id, {
      repoUrl: repoUrl.trim(),
      notes: notes.trim(),
      fileName,
      fileSize,
    });
    setConfirmOpen(false);
    setSelectedId(null);
    onShowToast(`Submitted "${selectedAssignment.title}" successfully.`, 'success');
  };

  return (
    <div className="ml-enter flex flex-col gap-6 px-4 sm:px-6 md:px-8 py-5 md:py-7 max-w-[1400px] w-full mx-auto">
      {/* Header */}
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <MobileMenuTrigger onOpenMobile={onOpenMobileMenu} />
          <div>
            <div className="flex items-center gap-1.5 font-label text-label-sm text-on-surface-variant mb-0.5">
              <span>Learner Portal</span>
              <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="text-on-surface">Assignments</span>
            </div>
            <h1 className="font-headline text-headline-md md:text-headline-lg text-on-surface tracking-tight">
              Assignments
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-2.5 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-64">
            <Search
              className="w-4 h-4 text-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search assignments..."
              aria-label="Search assignments"
              className="w-full h-10 pl-9 pr-3 rounded border border-outline-variant bg-surface-container-lowest font-body text-body-md text-on-surface placeholder:text-on-surface-variant/70 focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
          </div>
          <NotificationsButton
            notifications={notifications}
            onMarkAllRead={onMarkAllRead}
            onSelectNotification={onSelectNotification}
          />
        </div>
      </header>

      {/* Summary Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4" aria-label="Assignment summary">
        <button
          type="button"
          onClick={() => setActiveTab('pending')}
          className={`ml-card-hover text-left rounded-md border p-5 flex items-center justify-between ${
            activeTab === 'pending'
              ? 'border-warning bg-warning-container/25'
              : 'border-outline-variant bg-surface-container-lowest'
          }`}
        >
          <div>
            <p className="font-label text-label-md text-on-surface-variant">Pending</p>
            <p className="font-display text-headline-lg text-on-surface tabular-nums mt-0.5">
              {counts.pending}
            </p>
            <p className="font-body text-body-sm text-on-surface-variant">
              Due within 7 days
            </p>
          </div>
          <span className="w-10 h-10 rounded bg-warning-container text-on-warning-container flex items-center justify-center shrink-0">
            <Clock className="w-5 h-5" aria-hidden="true" />
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('submitted')}
          className={`ml-card-hover text-left rounded-md border p-5 flex items-center justify-between ${
            activeTab === 'submitted'
              ? 'border-primary bg-primary-container/35'
              : 'border-outline-variant bg-surface-container-lowest'
          }`}
        >
          <div>
            <p className="font-label text-label-md text-on-surface-variant">Submitted</p>
            <p className="font-display text-headline-lg text-on-surface tabular-nums mt-0.5">
              {counts.submitted}
            </p>
            <p className="font-body text-body-sm text-on-surface-variant">
              Under instructor review
            </p>
          </div>
          <span className="w-10 h-10 rounded bg-primary-container text-on-primary-container flex items-center justify-center shrink-0">
            <FileText className="w-5 h-5" aria-hidden="true" />
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('graded')}
          className={`ml-card-hover text-left rounded-md border p-5 flex items-center justify-between ${
            activeTab === 'graded'
              ? 'border-success bg-success-container/30'
              : 'border-outline-variant bg-surface-container-lowest'
          }`}
        >
          <div>
            <p className="font-label text-label-md text-on-surface-variant">Graded</p>
            <p className="font-display text-headline-lg text-on-surface tabular-nums mt-0.5">
              {counts.graded}
            </p>
            <p className="font-body text-body-sm text-on-surface-variant">
              Feedback available
            </p>
          </div>
          <span className="w-10 h-10 rounded bg-success-container text-on-success-container flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
          </span>
        </button>
      </section>

      {/* Filters & Sort */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-outline-variant">
        <div role="tablist" aria-label="Filter assignments by status" className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: 'all', label: `All (${assignments.length})` },
              { id: 'pending', label: `Pending (${counts.pending})` },
              { id: 'submitted', label: `Submitted (${counts.submitted})` },
              { id: 'graded', label: `Graded (${counts.graded})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-3.5 py-2 rounded font-label text-label-md ${
                activeTab === tab.id
                  ? 'bg-primary text-on-primary'
                  : 'bg-surface-container-lowest border border-outline-variant text-on-surface-variant hover:text-on-surface'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <label className="flex items-center gap-2 font-label text-label-md text-on-surface-variant">
          <span>Sort by:</span>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            className="h-9 px-2.5 rounded border border-outline-variant bg-surface-container-lowest text-on-surface font-label text-label-md focus:outline-none focus:border-primary"
          >
            <option value="due">Due date</option>
            <option value="recent">Recently updated</option>
            <option value="status">Status</option>
          </select>
        </label>
      </div>

      {/* Assignment Cards List */}
      {filteredAssignments.length === 0 ? (
        <div className="bg-surface-container-lowest border border-outline-variant rounded-md p-10 text-center flex flex-col items-center gap-2">
          <FileText className="w-8 h-8 text-outline" aria-hidden="true" />
          <p className="font-title text-title-md text-on-surface">
            No matching assignments
          </p>
          <p className="font-body text-body-md text-on-surface-variant">
            Try clearing your search or switching to another status tab.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setActiveTab('all');
            }}
            className="mt-2 px-4 py-2 rounded border border-outline-variant font-label text-label-md text-primary hover:bg-primary-container/40"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {filteredAssignments.map((item) => {
            const statusStyle =
              item.category === 'pending'
                ? 'bg-warning-container text-on-warning-container'
                : item.category === 'submitted'
                  ? 'bg-primary-container text-on-primary-container'
                  : 'bg-success-container text-on-success-container';
            return (
              <article
                key={item.id}
                className="ml-card-hover bg-surface-container-lowest border border-outline-variant rounded-md p-5 md:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="flex flex-col gap-2 max-w-3xl">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-mono-sm text-on-surface-variant">
                      {item.code}
                    </span>
                    <span className={`font-label text-label-sm px-2.5 py-0.5 rounded-full ${statusStyle}`}>
                      {item.statusBadge}
                    </span>
                    <span className="font-label text-label-sm px-2.5 py-0.5 rounded-full bg-surface-container-low text-on-surface-variant">
                      {item.secondaryBadge}
                    </span>
                  </div>
                  <h2 className="font-headline text-headline-sm text-on-surface">
                    {item.title}
                  </h2>
                  <p className="font-body text-body-md text-on-surface-variant">
                    {item.summary}
                  </p>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-body text-body-sm text-on-surface-variant pt-1">
                    <span>{item.courseName}</span>
                    <span>·</span>
                    <span>{item.dueDetail}</span>
                    <span>·</span>
                    <span className="tabular-nums">{item.marks} pts</span>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => openModal(item)}
                    className={`px-4 py-2.5 rounded font-label text-label-md whitespace-nowrap ${
                      item.category === 'pending'
                        ? 'bg-primary text-on-primary hover:bg-secondary'
                        : 'border border-outline-variant text-on-surface hover:border-primary hover:text-primary'
                    }`}
                  >
                    {item.category === 'pending'
                      ? 'Open & Submit'
                      : item.category === 'submitted'
                        ? 'View Submission'
                        : 'View Feedback'}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Assignment Detail & Submission Modal */}
      {selectedAssignment && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="assignment-modal-title"
        >
          <div
            className="fixed inset-0 bg-on-surface/50 ml-modal-backdrop"
            onClick={() => {
              if (!confirmOpen) setSelectedId(null);
            }}
            aria-hidden="true"
          />
          <div className="ml-modal-card relative z-10 w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-surface-container-lowest border border-outline-variant rounded-md shadow-xl p-5 md:p-6 flex flex-col gap-5">
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-outline-variant">
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <span className="font-mono text-mono-sm text-on-surface-variant">
                    {selectedAssignment.code}
                  </span>
                  <span className="font-label text-label-sm px-2 py-0.5 rounded-full bg-surface-container-low text-on-surface-variant">
                    {selectedAssignment.marks} pts
                  </span>
                </div>
                <h2
                  id="assignment-modal-title"
                  className="font-headline text-headline-sm md:text-headline-md text-on-surface"
                >
                  {selectedAssignment.title}
                </h2>
                <p className="font-body text-body-sm text-on-surface-variant mt-0.5">
                  {selectedAssignment.courseTopic} · {selectedAssignment.dueDetail}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedId(null)}
                aria-label="Close assignment dialog"
                className="w-8 h-8 rounded border border-outline-variant text-on-surface-variant hover:text-on-surface flex items-center justify-center shrink-0"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            {/* Instructions & Rubric */}
            <div className="flex flex-col gap-3">
              <div>
                <h3 className="font-title text-title-md text-on-surface">
                  Instructions
                </h3>
                <p className="font-body text-body-md text-on-surface-variant mt-1">
                  {selectedAssignment.instructions}
                </p>
                <p className="font-body text-body-sm text-on-surface-variant mt-1">
                  {selectedAssignment.requirements}
                </p>
              </div>

              <details className="group border border-outline-variant rounded-md bg-surface">
                <summary className="cursor-pointer px-4 py-2.5 flex items-center justify-between font-label text-label-md text-on-surface list-none">
                  <span>Grading rubric ({selectedAssignment.marks} points)</span>
                  <ChevronDown className="w-4 h-4 text-on-surface-variant group-open:rotate-180 transition-transform" />
                </summary>
                <div className="px-4 pb-3 pt-1 border-t border-outline-variant divide-y divide-outline-variant">
                  {selectedAssignment.rubric.map((r) => (
                    <div
                      key={r.criterion}
                      className="py-2 flex items-center justify-between gap-2 font-body text-body-sm"
                    >
                      <span className="text-on-surface">{r.criterion}</span>
                      <span className="font-label text-label-sm text-primary tabular-nums">
                        {r.points} pts
                      </span>
                    </div>
                  ))}
                </div>
              </details>
            </div>

            {/* Graded Panel */}
            {selectedAssignment.category === 'graded' && (
              <div className="rounded-md border border-success/40 bg-success-container/35 p-4 flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 font-title text-title-md text-on-success-container">
                    <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
                    Graded Feedback
                  </span>
                  <span className="font-display text-headline-sm text-on-success-container tabular-nums">
                    {selectedAssignment.score} / {selectedAssignment.marks}
                  </span>
                </div>
                <p className="font-body text-body-sm text-on-success-container/80">
                  {selectedAssignment.gradedDates}
                </p>
                <p className="font-body text-body-md text-on-surface mt-1">
                  {selectedAssignment.feedback}
                </p>
              </div>
            )}

            {/* Submitted Info Panel */}
            {selectedAssignment.category === 'submitted' && (
              <div className="rounded-md border border-primary/30 bg-primary-container/45 p-4 flex flex-col gap-1.5">
                <p className="font-label text-label-md text-on-primary-container">
                  {selectedAssignment.submittedAt ?? 'Submitted · Under review'}
                </p>
                {selectedAssignment.artifact && (
                  <p className="font-mono text-mono-sm text-on-surface flex items-center gap-1.5 break-all">
                    <ExternalLink className="w-3.5 h-3.5 shrink-0 text-primary" />
                    {selectedAssignment.artifact}
                  </p>
                )}
                {selectedAssignment.resubmittable && (
                  <p className="font-body text-body-sm text-on-surface-variant mt-1">
                    You may update your submission below while it is under review.
                  </p>
                )}
              </div>
            )}

            {/* Submission Form (Pending or Resubmittable) */}
            {(selectedAssignment.category === 'pending' ||
              selectedAssignment.resubmittable) && (
              <div className="flex flex-col gap-4 pt-1">
                {formError && (
                  <div
                    role="alert"
                    className="flex items-start gap-2 rounded border border-error/40 bg-error-container px-3.5 py-2.5 text-on-error-container font-body text-body-sm"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{formError}</span>
                  </div>
                )}

                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md text-on-surface inline-flex items-center gap-1.5">
                    <Link2 className="w-4 h-4 text-primary" aria-hidden="true" />
                    Repository URL
                  </span>
                  <input
                    type="url"
                    value={repoUrl}
                    onChange={(e) => {
                      setRepoUrl(e.target.value);
                      if (formError) setFormError(null);
                    }}
                    placeholder="https://github.com/your-handle/project"
                    className="h-10 px-3 rounded border border-outline-variant bg-surface-container-lowest font-mono text-mono-sm text-on-surface focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                  />
                </label>

                {/* Drag & Drop File Upload */}
                <div className="flex flex-col gap-2">
                  <span className="font-label text-label-md text-on-surface">
                    Upload deliverable (.py, .zip, .pdf · max 25 MB)
                  </span>
                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsDragging(true);
                    }}
                    onDragLeave={() => setIsDragging(false)}
                    onDrop={handleDrop}
                    className={`rounded-md border-2 border-dashed p-5 text-center transition-colors ${
                      isDragging
                        ? 'border-primary bg-primary-container/40'
                        : 'border-outline-variant bg-surface hover:border-outline'
                    }`}
                  >
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".py,.zip,.pdf"
                      className="sr-only"
                      onChange={(e) => {
                        handleFilePicked(e.target.files?.[0]);
                        e.target.value = '';
                      }}
                    />
                    <UploadCloud
                      className="w-6 h-6 text-primary mx-auto mb-1.5"
                      aria-hidden="true"
                    />
                    <p className="font-body text-body-sm text-on-surface">
                      Drag and drop your file here, or{' '}
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="font-label text-label-md text-primary hover:underline"
                      >
                        browse files
                      </button>
                    </p>
                  </div>

                  {fileName && (
                    <div className="flex flex-col gap-1.5 rounded border border-outline-variant bg-surface-container-low/50 px-3 py-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="flex items-center gap-2 font-mono text-mono-sm text-on-surface truncate">
                          <FileCode2 className="w-4 h-4 text-primary shrink-0" />
                          <span className="truncate">{fileName}</span>
                          {fileSize && (
                            <span className="text-on-surface-variant shrink-0">
                              {fileSize}
                            </span>
                          )}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setFileName(undefined);
                            setFileSize(undefined);
                            setUploadProgress(null);
                          }}
                          aria-label="Remove uploaded file"
                          className="text-on-surface-variant hover:text-error p-1"
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>
                      {uploadProgress !== null && (
                        <div className="h-1.5 rounded-full bg-surface-container overflow-hidden">
                          <div
                            className="h-full bg-secondary rounded-full transition-all duration-150"
                            style={{ width: `${uploadProgress}%` }}
                          />
                        </div>
                      )}
                    </div>
                  )}
                </div>

                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md text-on-surface">
                    Submission notes (optional)
                  </span>
                  <textarea
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Highlight test coverage, edge cases, or benchmark setup..."
                    className="p-3 rounded border border-outline-variant bg-surface-container-lowest font-body text-body-md text-on-surface focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 resize-y"
                  />
                </label>

                <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2 border-t border-outline-variant">
                  <button
                    type="button"
                    onClick={() => setSelectedId(null)}
                    className="px-4 py-2 rounded border border-outline-variant font-label text-label-md text-on-surface hover:bg-surface-container-low"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={validateAndConfirm}
                    className="px-4 py-2 rounded bg-primary text-on-primary font-label text-label-md hover:bg-secondary"
                  >
                    {selectedAssignment.category === 'submitted'
                      ? 'Update Submission'
                      : 'Submit Assignment'}
                  </button>
                </div>
              </div>
            )}

            {selectedAssignment.category === 'graded' && (
              <div className="flex justify-end pt-2 border-t border-outline-variant">
                <button
                  type="button"
                  onClick={() => setSelectedId(null)}
                  className="px-4 py-2 rounded bg-primary text-on-primary font-label text-label-md hover:bg-secondary"
                >
                  Close
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Confirmation Modal */}
      {confirmOpen && selectedAssignment && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-submit-title"
        >
          <div
            className="fixed inset-0 bg-on-surface/55 ml-modal-backdrop"
            onClick={() => setConfirmOpen(false)}
            aria-hidden="true"
          />
          <div className="ml-modal-card relative z-10 w-full max-w-md bg-surface-container-lowest border border-outline-variant rounded-md shadow-xl p-6 flex flex-col gap-4">
            <h3 id="confirm-submit-title" className="font-headline text-headline-sm text-on-surface">
              Confirm submission
            </h3>
            <p className="font-body text-body-md text-on-surface-variant">
              Submit <strong className="text-on-surface">{selectedAssignment.title}</strong> for grading? Your attached deliverable and repository link will be saved.
            </p>
            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setConfirmOpen(false)}
                className="px-4 py-2 rounded border border-outline-variant font-label text-label-md text-on-surface hover:bg-surface-container-low"
              >
                Go Back
              </button>
              <button
                type="button"
                onClick={executeSubmit}
                className="px-4 py-2 rounded bg-primary text-on-primary font-label text-label-md hover:bg-secondary"
              >
                Confirm &amp; Submit
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
