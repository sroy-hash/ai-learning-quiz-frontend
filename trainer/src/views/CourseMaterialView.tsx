import React, { useRef, useState } from 'react';
import { AppShell } from '../components/AppShell';
import { CourseTabs } from '../components/CourseTabs';
import { useApp } from '../context/AppContext';
import type { CourseDocument } from '../types';

const ACCEPTED_EXT = ['pdf', 'txt', 'md', 'docx', 'vtt'];
const MAX_BYTES = 25 * 1024 * 1024;

export function CourseMaterialView() {
  const { docs, setDocs, navigate } = useApp();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [dragging, setDragging] = useState(false);
  const [feedback, setFeedback] = useState<{ msg: string; isError: boolean } | null>(null);
  const [uploadProgress, setUploadProgress] = useState<{ name: string; pct: number } | null>(null);
  const [detailDoc, setDetailDoc] = useState<CourseDocument | null>(null);
  const [deleteDoc, setDeleteDoc] = useState<CourseDocument | null>(null);

  const processFiles = async (fileList: FileList | null) => {
    const files = Array.from(fileList || []);
    if (!files.length) return;

    for (const f of files) {
      const ext = (f.name.split('.').pop() || '').toLowerCase();
      if (!ACCEPTED_EXT.includes(ext)) {
        setFeedback({
          msg: `Unsupported file format ".${ext}". Accepted: PDF, TXT, MD, DOCX, VTT.`,
          isError: true,
        });
        continue;
      }
      if (f.size > MAX_BYTES) {
        setFeedback({
          msg: `"${f.name}" exceeds the 25 MB limit.`,
          isError: true,
        });
        continue;
      }

      setUploadProgress({ name: f.name, pct: 35 });

      let preview = '';
      if (ext === 'txt' || ext === 'md' || ext === 'vtt') {
        try {
          const text = await f.text();
          preview = text.slice(0, 1200);
        } catch {
          preview = '';
        }
      }

      const sizeLabel =
        f.size >= 1024 * 1024
          ? `${(f.size / (1024 * 1024)).toFixed(1)} MB`
          : `${Math.max(1, Math.round(f.size / 1024))} KB`;

      const estimatedChunks = preview
        ? Math.max(4, Math.ceil(preview.length / 180))
        : Math.max(12, Math.min(80, Math.round(f.size / 42000) || 28));

      const today = new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });

      const newDoc: CourseDocument = {
        id: `doc-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        name: f.name,
        type: ext.toUpperCase(),
        size: sizeLabel,
        chunks: estimatedChunks,
        status: 'Ready',
        progress: 100,
        uploaded: today,
        contentPreview: preview || undefined,
      };

      setUploadProgress({ name: f.name, pct: 100 });
      setDocs((prev) => [newDoc, ...prev]);
      setFeedback({
        msg: `Uploaded "${f.name}" and indexed (Ready for Generate Quiz).`,
        isError: false,
      });
    }

    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    void processFiles(e.dataTransfer.files);
  };

  const handleRefresh = () => {
    let updated = false;
    setDocs((prev) =>
      prev.map((d) => {
        if (d.status === 'Processing' || d.status === 'Uploading') {
          updated = true;
          return { ...d, status: 'Ready', progress: 100, chunks: d.chunks || 34 };
        }
        return d;
      })
    );
    setFeedback({
      msg: updated
        ? 'Processing jobs completed. Documents are now Ready.'
        : 'All document statuses are up to date.',
      isError: false,
    });
  };

  const handleRetry = (doc: CourseDocument) => {
    setDocs((prev) =>
      prev.map((d) =>
        d.id === doc.id ? { ...d, status: 'Processing', progress: 25, error: undefined } : d
      )
    );
    setFeedback({ msg: `Retrying "${doc.name}" processing…`, isError: false });
  };

  const confirmDelete = () => {
    if (!deleteDoc) return;
    setDocs((prev) => prev.filter((d) => d.id !== deleteDoc.id));
    setFeedback({ msg: `Deleted "${deleteDoc.name}" from course.`, isError: false });
    setDeleteDoc(null);
  };

  const renderStatus = (d: CourseDocument) => {
    if (d.status === 'Ready') {
      return (
        <span className="inline-flex items-center rounded-full bg-success-container text-on-success-container px-gutter-sm py-gutter-xs font-label text-label-sm whitespace-nowrap">
          Ready · {d.chunks} chunks
        </span>
      );
    }
    if (d.status === 'Processing' || d.status === 'Uploading') {
      return (
        <div className="flex flex-col gap-gutter-xs min-w-32">
          <span className="inline-flex items-center self-start rounded-full bg-secondary-container text-on-secondary-container px-gutter-sm py-gutter-xs font-label text-label-sm tabular-nums whitespace-nowrap">
            {d.status} {d.progress}%
          </span>
          <div className="w-full h-1.5 bg-surface-container-high rounded-full overflow-hidden">
            <div
              className="h-full bg-secondary rounded-full transition-all duration-200"
              style={{ width: `${d.progress}%` }}
            />
          </div>
        </div>
      );
    }
    return (
      <span className="inline-flex items-center rounded-full bg-error-container text-on-error-container px-gutter-sm py-gutter-xs font-label text-label-sm whitespace-nowrap">
        Failed{d.error ? ` · ${d.error}` : ''}
      </span>
    );
  };

  return (
    <AppShell
      activeNav="material"
      breadcrumbs={[
        { label: 'Dashboard', route: 'dashboard' },
        { label: 'GenAI Engineering Foundations' },
        { label: 'Material Upload' },
      ]}
    >
      {/* Course Header & Tabs */}
      <section className="flex flex-col gap-gutter-md meridian-enter">
        <div className="flex flex-wrap items-end justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm text-secondary">
              CRS-101 · GenAI Engineering Foundations
            </span>
            <h1 className="font-headline text-headline-lg text-on-surface">Material upload</h1>
            <p className="font-body text-body-md text-on-surface-variant text-pretty max-w-prose">
              Upload lecture PDFs, slide decks, or transcripts. Ready documents are automatically
              available in Generate Quiz.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('generate-quiz')}
            className="inline-flex items-center gap-gutter-xs rounded border border-primary bg-surface-container-lowest text-primary px-gutter-md py-gutter-sm font-label text-label-md hover:bg-primary-container cursor-pointer transition-colors"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              auto_awesome
            </span>
            <span>Generate Quiz from Materials</span>
          </button>
        </div>

        <CourseTabs variant="pill" active="material" />
      </section>

      {/* Feedback Banner */}
      {feedback && (
        <div
          role="status"
          className={`rounded-md border px-gutter-md py-gutter-sm flex items-center justify-between gap-gutter-md meridian-enter ${
            feedback.isError
              ? 'border-error bg-error-container text-on-error-container'
              : 'border-success bg-success-container text-on-success-container'
          }`}
        >
          <div className="flex items-center gap-gutter-sm">
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              {feedback.isError ? 'error' : 'check_circle'}
            </span>
            <span className="font-body text-body-md">{feedback.msg}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            aria-label="Dismiss message"
            className="opacity-80 hover:opacity-100 cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              close
            </span>
          </button>
        </div>
      )}

      {/* Drag & Drop File Upload Zone */}
      <section
        aria-label="Upload course material"
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        className={`bg-surface-container-lowest border border-dashed rounded-md p-gutter-xl flex flex-col items-center justify-center text-center gap-gutter-md transition-colors ${
          dragging ? 'border-primary bg-primary-container/20' : 'border-outline'
        }`}
      >
        <span className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-primary-container text-on-primary-container">
          <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
            upload_file
          </span>
        </span>
        <div className="flex flex-col gap-gutter-xs">
          <h2 className="font-title text-title-md text-on-surface">
            Drag &amp; drop files here to upload and index
          </h2>
          <p className="font-body text-body-sm text-on-surface-variant">
            Accepted formats: PDF, TXT, MD, DOCX, VTT · Max file size: 25 MB · Multiple files
            supported
          </p>
        </div>
        <label className="inline-flex items-center justify-center gap-gutter-sm rounded bg-primary text-on-primary px-gutter-md py-gutter-sm font-label text-label-lg cursor-pointer hover:bg-on-primary-container transition-colors">
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            folder_open
          </span>
          <span>Browse Files</span>
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept=".pdf,.txt,.md,.docx,.vtt"
            className="sr-only"
            onChange={(e) => void processFiles(e.target.files)}
          />
        </label>

        {uploadProgress && (
          <div className="w-full max-w-md bg-surface-container-low rounded-md p-gutter-md flex flex-col gap-gutter-xs text-left">
            <div className="flex items-center justify-between gap-gutter-sm">
              <span className="font-mono text-mono-sm text-on-surface truncate">
                {uploadProgress.name}
              </span>
              <span className="font-mono text-mono-sm text-primary tabular-nums">
                {uploadProgress.pct}%
              </span>
            </div>
            <div className="w-full h-2 bg-surface-container-high rounded-full overflow-hidden">
              <div
                className="h-full bg-primary rounded-full transition-all duration-200"
                style={{ width: `${uploadProgress.pct}%` }}
              />
            </div>
          </div>
        )}
      </section>

      {/* Uploaded Documents Table (Desktop) & Cards (Mobile) */}
      <section
        aria-label="Uploaded documents"
        className="bg-surface-container-lowest border border-outline-variant rounded-md overflow-hidden"
      >
        <header className="px-gutter-lg py-gutter-md border-b border-outline-variant flex flex-wrap items-center justify-between gap-gutter-sm">
          <div className="flex items-center gap-gutter-sm">
            <h2 className="font-headline text-headline-sm text-on-surface">
              Uploaded documents (<span className="tabular-nums">{docs.length}</span>)
            </h2>
            <span className="font-body text-body-sm text-on-surface-variant hidden sm:inline">
              Job-status polling active
            </span>
          </div>
          <button
            type="button"
            onClick={handleRefresh}
            className="inline-flex items-center gap-gutter-xs rounded border border-outline-variant bg-surface-container-lowest text-primary px-gutter-sm py-gutter-xs font-label text-label-md hover:bg-surface-container-low cursor-pointer transition-colors"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              refresh
            </span>
            <span>Refresh status</span>
          </button>
        </header>

        {/* Desktop Table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-surface-container-low border-b border-outline-variant">
                <th scope="col" className="px-gutter-lg py-gutter-sm font-label text-label-md text-on-surface-variant">
                  Document name
                </th>
                <th scope="col" className="px-gutter-md py-gutter-sm font-label text-label-md text-on-surface-variant">
                  File type
                </th>
                <th scope="col" className="px-gutter-md py-gutter-sm font-label text-label-md text-on-surface-variant">
                  File size
                </th>
                <th scope="col" className="px-gutter-md py-gutter-sm font-label text-label-md text-on-surface-variant">
                  Uploaded date
                </th>
                <th scope="col" className="px-gutter-md py-gutter-sm font-label text-label-md text-on-surface-variant">
                  Processing status
                </th>
                <th scope="col" className="px-gutter-lg py-gutter-sm font-label text-label-md text-on-surface-variant text-right">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {docs.map((d) => (
                <tr key={d.id} className="hover:bg-primary/[0.03] transition-colors">
                  <td className="px-gutter-lg py-gutter-md">
                    <div className="flex items-center gap-gutter-sm">
                      <span
                        className={`material-symbols-outlined text-title-md shrink-0 ${
                          d.status === 'Failed' ? 'text-error' : 'text-primary'
                        }`}
                        aria-hidden="true"
                      >
                        {d.type === 'PDF'
                          ? 'picture_as_pdf'
                          : d.type === 'VTT'
                          ? 'subtitles'
                          : 'description'}
                      </span>
                      <span className="font-mono text-mono-md text-on-surface">{d.name}</span>
                    </div>
                  </td>
                  <td className="px-gutter-md py-gutter-md">
                    <span className="rounded bg-surface-container-low px-gutter-xs py-gutter-xs font-mono text-mono-sm text-on-surface-variant">
                      {d.type}
                    </span>
                  </td>
                  <td className="px-gutter-md py-gutter-md font-mono text-mono-sm text-on-surface-variant tabular-nums">
                    {d.size}
                  </td>
                  <td className="px-gutter-md py-gutter-md font-body text-body-sm text-on-surface-variant">
                    {d.uploaded}
                  </td>
                  <td className="px-gutter-md py-gutter-md">{renderStatus(d)}</td>
                  <td className="px-gutter-lg py-gutter-md text-right">
                    <div className="inline-flex items-center gap-gutter-xs">
                      <button
                        type="button"
                        onClick={() => setDetailDoc(d)}
                        className="rounded border border-outline-variant bg-surface-container-lowest text-on-surface px-gutter-sm py-gutter-xs font-label text-label-sm hover:bg-surface-container-low cursor-pointer"
                      >
                        Details
                      </button>
                      {d.status === 'Failed' && (
                        <button
                          type="button"
                          onClick={() => handleRetry(d)}
                          className="rounded border border-outline-variant bg-surface-container-lowest text-primary px-gutter-sm py-gutter-xs font-label text-label-sm hover:bg-surface-container-low cursor-pointer"
                        >
                          Retry
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setDeleteDoc(d)}
                        className="rounded border border-outline-variant bg-surface-container-lowest text-error px-gutter-sm py-gutter-xs font-label text-label-sm hover:bg-error-container cursor-pointer"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {docs.length === 0 && (
                <tr>
                  <td colSpan={6} className="p-gutter-xl text-center font-body text-body-md text-on-surface-variant">
                    No documents uploaded yet. Drag &amp; drop a file above to get started.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile Card Stack */}
        <div className="md:hidden divide-y divide-outline-variant">
          {docs.map((d) => (
            <div key={d.id} className="p-gutter-md flex flex-col gap-gutter-sm">
              <div className="flex items-start justify-between gap-gutter-sm">
                <div className="flex items-center gap-gutter-sm min-w-0">
                  <span
                    className={`material-symbols-outlined text-title-md shrink-0 ${
                      d.status === 'Failed' ? 'text-error' : 'text-primary'
                    }`}
                    aria-hidden="true"
                  >
                    {d.type === 'PDF'
                      ? 'picture_as_pdf'
                      : d.type === 'VTT'
                      ? 'subtitles'
                      : 'description'}
                  </span>
                  <div className="min-w-0">
                    <p className="font-mono text-mono-sm text-on-surface truncate">{d.name}</p>
                    <p className="font-body text-body-sm text-on-surface-variant tabular-nums">
                      {d.type} · {d.size} · {d.uploaded}
                    </p>
                  </div>
                </div>
              </div>
              <div>{renderStatus(d)}</div>
              <div className="flex items-center gap-gutter-xs pt-gutter-xs">
                <button
                  type="button"
                  onClick={() => setDetailDoc(d)}
                  className="rounded border border-outline-variant bg-surface-container-lowest text-on-surface px-gutter-sm py-gutter-xs font-label text-label-sm"
                >
                  Details
                </button>
                {d.status === 'Failed' && (
                  <button
                    type="button"
                    onClick={() => handleRetry(d)}
                    className="rounded border border-outline-variant bg-surface-container-lowest text-primary px-gutter-sm py-gutter-xs font-label text-label-sm"
                  >
                    Retry
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setDeleteDoc(d)}
                  className="rounded border border-outline-variant bg-surface-container-lowest text-error px-gutter-sm py-gutter-xs font-label text-label-sm"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Document Details Modal */}
      {detailDoc && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="doc-detail-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-on-surface/50 p-gutter-md sm:p-gutter-lg"
        >
          <div className="bg-surface-container-lowest border border-outline-variant rounded-md w-full max-w-lg flex flex-col overflow-hidden meridian-surface-in">
            <header className="px-gutter-lg py-gutter-md border-b border-outline-variant flex items-center justify-between gap-gutter-md">
              <h2 id="doc-detail-title" className="font-headline text-headline-sm text-on-surface">
                Document details
              </h2>
              <button
                type="button"
                onClick={() => setDetailDoc(null)}
                aria-label="Close details"
                className="inline-flex items-center justify-center w-8 h-8 rounded border border-outline-variant text-on-surface hover:bg-surface-container-low cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  close
                </span>
              </button>
            </header>
            <div className="p-gutter-lg flex flex-col gap-gutter-sm">
              <p className="font-body text-body-md text-on-surface">
                <strong>File:</strong> <span className="font-mono">{detailDoc.name}</span>
              </p>
              <p className="font-body text-body-md text-on-surface">
                <strong>Type:</strong> {detailDoc.type} · <strong>Size:</strong> {detailDoc.size}
              </p>
              <p className="font-body text-body-md text-on-surface">
                <strong>Status:</strong> {detailDoc.status} ({detailDoc.chunks || 0} indexed chunks)
              </p>
              <p className="font-body text-body-md text-on-surface">
                <strong>Uploaded:</strong> {detailDoc.uploaded}
              </p>
              {detailDoc.error && (
                <p className="font-body text-body-sm text-error">
                  <strong>Error:</strong> {detailDoc.error}
                </p>
              )}
              {detailDoc.contentPreview && (
                <div className="mt-gutter-xs p-gutter-sm rounded bg-surface-container-low border border-outline-variant">
                  <p className="font-label text-label-sm text-on-surface-variant mb-1">
                    Extracted excerpt
                  </p>
                  <p className="font-body text-body-sm text-on-surface whitespace-pre-wrap max-h-40 overflow-y-auto">
                    {detailDoc.contentPreview}
                  </p>
                </div>
              )}
            </div>
            <footer className="px-gutter-lg py-gutter-md border-t border-outline-variant bg-surface flex justify-end">
              <button
                type="button"
                onClick={() => setDetailDoc(null)}
                className="rounded bg-primary text-on-primary px-gutter-md py-gutter-xs font-label text-label-md hover:bg-on-primary-container cursor-pointer"
              >
                Close
              </button>
            </footer>
          </div>
        </div>
      )}

      {/* Delete Document Modal */}
      {deleteDoc && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-doc-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-on-surface/50 p-gutter-md sm:p-gutter-lg"
        >
          <div className="bg-surface-container-lowest border border-outline-variant rounded-md w-full max-w-md flex flex-col overflow-hidden meridian-surface-in">
            <header className="px-gutter-lg py-gutter-md border-b border-outline-variant">
              <h2 id="delete-doc-title" className="font-headline text-headline-sm text-on-surface">
                Delete document?
              </h2>
            </header>
            <div className="p-gutter-lg">
              <p className="font-body text-body-md text-on-surface">
                Remove <strong className="font-mono">{deleteDoc.name}</strong> from this course? It
                will no longer be selectable in Generate Quiz.
              </p>
            </div>
            <footer className="px-gutter-lg py-gutter-md border-t border-outline-variant bg-surface flex justify-end gap-gutter-sm">
              <button
                type="button"
                onClick={() => setDeleteDoc(null)}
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
