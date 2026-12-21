import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  Check,
  Copy,
  MessageSquarePlus,
  MoreVertical,
  PanelLeftClose,
  PanelLeftOpen,
  Pencil,
  RotateCcw,
  Search,
  Send,
  Sparkles,
  Square,
  ThumbsDown,
  ThumbsUp,
  Trash2,
  X,
} from 'lucide-react';
import {
  ChatMessage,
  SourceCitation,
  TutorConversation,
  TutorQuizContext,
} from '../types';
import { SOURCE_CITATIONS, SUGGESTED_PROMPTS } from '../data/meridianData';
import { RichText } from '../components/RichText';
import { MobileMenuTrigger } from '../components/NotificationsPopover';

interface AiTutorScreenProps {
  conversations: TutorConversation[];
  activeConversationId: string;
  onSelectConversation: (id: string) => void;
  onCreateConversation: () => string;
  onUpdateConversation: (
    id: string,
    updater: (conv: TutorConversation) => TutorConversation,
  ) => void;
  onDeleteConversation: (id: string) => void;
  historyCollapsed: boolean;
  onToggleHistoryCollapsed: () => void;
  quizContext: TutorQuizContext | null;
  onDismissQuizContext: () => void;
  pendingPrompt: string | null;
  onConsumePendingPrompt: () => void;
  onOpenMobileMenu: () => void;
  onShowToast: (text: string, variant?: 'info' | 'warning' | 'error' | 'success') => void;
  onOpenCourse: (courseId: string) => void;
}

function nowTimeLabel(): string {
  return new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}

export function AiTutorScreen({
  conversations,
  activeConversationId,
  onSelectConversation,
  onCreateConversation,
  onUpdateConversation,
  onDeleteConversation,
  historyCollapsed,
  onToggleHistoryCollapsed,
  quizContext,
  onDismissQuizContext,
  pendingPrompt,
  onConsumePendingPrompt,
  onOpenMobileMenu,
  onShowToast,
  onOpenCourse,
}: AiTutorScreenProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [composerText, setComposerText] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [mobileHistoryOpen, setMobileHistoryOpen] = useState(false);
  const [activeCitationId, setActiveCitationId] = useState<string | null>(null);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameDraft, setRenameDraft] = useState('');
  const [copiedMsgId, setCopiedMsgId] = useState<string | null>(null);

  const abortRef = useRef<AbortController | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const menuContainerRef = useRef<HTMLDivElement>(null);
  const composerRef = useRef<HTMLTextAreaElement>(null);

  const activeConversation = useMemo(
    () =>
      conversations.find((c) => c.id === activeConversationId) ??
      conversations[0] ??
      null,
    [conversations, activeConversationId],
  );

  const filteredConversations = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return conversations;
    return conversations.filter(
      (c) =>
        c.title.toLowerCase().includes(q) ||
        c.messages.some((m) => m.content.toLowerCase().includes(q)),
    );
  }, [conversations, searchTerm]);

  const activeCitation: SourceCitation | null = activeCitationId
    ? SOURCE_CITATIONS[activeCitationId] ?? null
    : null;

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeConversation?.messages.length, isStreaming]);

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (
        menuContainerRef.current &&
        !menuContainerRef.current.contains(e.target as Node)
      ) {
        setOpenMenuId(null);
      }
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, []);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  // Pre-fill prompt when handed off from Dashboard / Weak Topics / Quiz Result
  useEffect(() => {
    if (pendingPrompt) {
      setComposerText(pendingPrompt);
      onConsumePendingPrompt();
      requestAnimationFrame(() => composerRef.current?.focus());
    }
  }, [pendingPrompt, onConsumePendingPrompt]);

  const streamTutorReply = async (
    convId: string,
    historyForApi: Array<{ role: 'user' | 'assistant'; content: string }>,
    assistantMsgId: string,
  ) => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setIsStreaming(true);

    try {
      const response = await fetch('/api/tutor/stream', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: historyForApi,
          quizContext: quizContext
            ? {
                sourceLabel: quizContext.sourceLabel,
                userAnswer: quizContext.userAnswer,
                correctAnswer: quizContext.correctAnswer,
              }
            : null,
        }),
        signal: controller.signal,
      });

      if (!response.ok) {
        let message = `Tutor service returned HTTP ${response.status}.`;
        try {
          const errJson = (await response.json()) as { error?: string };
          if (errJson?.error) message = errJson.error;
        } catch {
          // keep default message
        }
        throw new Error(message);
      }

      if (!response.body) {
        throw new Error('Streaming response body was empty.');
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      let accumulated = '';
      let currentEvent = 'message';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        const lines = buffer.split('\n');
        buffer = lines.pop() ?? '';

        for (const rawLine of lines) {
          const line = rawLine.trimEnd();
          if (line.startsWith('event:')) {
            currentEvent = line.slice(6).trim();
          } else if (line.startsWith('data:')) {
            const payloadRaw = line.slice(5).trim();
            if (!payloadRaw) continue;
            try {
              const payload = JSON.parse(payloadRaw) as {
                text?: string;
                citations?: string[];
                error?: string;
              };
              if (currentEvent === 'delta' && payload.text) {
                accumulated += payload.text;
                onUpdateConversation(convId, (conv) => ({
                  ...conv,
                  messages: conv.messages.map((m) =>
                    m.id === assistantMsgId ? { ...m, content: accumulated } : m,
                  ),
                }));
              } else if (currentEvent === 'done') {
                const cites = Array.isArray(payload.citations)
                  ? payload.citations
                  : [];
                onUpdateConversation(convId, (conv) => ({
                  ...conv,
                  citationCount: Math.max(conv.citationCount, cites.length),
                  messages: conv.messages.map((m) =>
                    m.id === assistantMsgId
                      ? { ...m, citations: cites.length > 0 ? cites : m.citations }
                      : m,
                  ),
                }));
              } else if (currentEvent === 'error') {
                throw new Error(
                  payload.error ?? 'AI Tutor failed to generate a response.',
                );
              }
            } catch (parseErr) {
              if (currentEvent === 'error' && parseErr instanceof Error) {
                throw parseErr;
              }
            }
          }
        }
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        onUpdateConversation(convId, (conv) => ({
          ...conv,
          messages: conv.messages.map((m) =>
            m.id === assistantMsgId ? { ...m, stopped: true } : m,
          ),
        }));
      } else {
        const message =
          err instanceof Error
            ? err.message
            : 'Unable to reach AI Tutor right now.';
        onUpdateConversation(convId, (conv) => ({
          ...conv,
          messages: conv.messages.map((m) =>
            m.id === assistantMsgId ? { ...m, error: message } : m,
          ),
        }));
      }
    } finally {
      if (abortRef.current === controller) {
        abortRef.current = null;
      }
      setIsStreaming(false);
    }
  };

  const handleSend = (overrideText?: string) => {
    const text = (overrideText ?? composerText).trim();
    if (!text || isStreaming) return;

    let convId = activeConversation?.id;
    let existingMessages = activeConversation?.messages ?? [];
    if (!convId) {
      convId = onCreateConversation();
      existingMessages = [];
    }

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: text,
      timestamp: nowTimeLabel(),
    };
    const assistantMsgId = `a-${Date.now() + 1}`;
    const assistantPlaceholder: ChatMessage = {
      id: assistantMsgId,
      role: 'assistant',
      content: '',
      timestamp: nowTimeLabel(),
      citations: [],
    };

    const nextTitle =
      existingMessages.length === 0
        ? text.length > 34
          ? `${text.slice(0, 34).trim()}…`
          : text
        : activeConversation?.title ?? 'New conversation';

    onUpdateConversation(convId, (conv) => ({
      ...conv,
      title: nextTitle,
      metaDate: 'Just now',
      messages: [...conv.messages, userMsg, assistantPlaceholder],
    }));

    setComposerText('');
    const historyForApi = [
      ...existingMessages
        .filter((m) => !m.error && m.content.trim().length > 0)
        .map((m) => ({ role: m.role, content: m.content })),
      { role: 'user' as const, content: text },
    ];

    void streamTutorReply(convId, historyForApi, assistantMsgId);
  };

  const handleRegenerate = (assistantMsgId: string) => {
    if (!activeConversation || isStreaming) return;
    const idx = activeConversation.messages.findIndex((m) => m.id === assistantMsgId);
    if (idx <= 0) return;

    const priorMessages = activeConversation.messages
      .slice(0, idx)
      .filter((m) => !m.error && m.content.trim().length > 0)
      .map((m) => ({ role: m.role, content: m.content }));

    onUpdateConversation(activeConversation.id, (conv) => ({
      ...conv,
      messages: conv.messages.map((m) =>
        m.id === assistantMsgId
          ? { ...m, content: '', error: undefined, stopped: false, citations: [] }
          : m,
      ),
    }));

    void streamTutorReply(activeConversation.id, priorMessages, assistantMsgId);
  };

  const handleStop = () => {
    abortRef.current?.abort();
  };

  const handleCopy = async (msg: ChatMessage) => {
    try {
      await navigator.clipboard.writeText(msg.content);
      setCopiedMsgId(msg.id);
      window.setTimeout(() => setCopiedMsgId(null), 1600);
    } catch {
      onShowToast('Clipboard access was unavailable.', 'warning');
    }
  };

  const handleFeedback = (msgId: string, vote: 'up' | 'down') => {
    if (!activeConversation) return;
    onUpdateConversation(activeConversation.id, (conv) => ({
      ...conv,
      messages: conv.messages.map((m) =>
        m.id === msgId
          ? { ...m, feedback: m.feedback === vote ? null : vote }
          : m,
      ),
    }));
  };

  const startRename = (conv: TutorConversation) => {
    setRenamingId(conv.id);
    setRenameDraft(conv.title);
    setOpenMenuId(null);
  };

  const commitRename = (convId: string) => {
    const trimmed = renameDraft.trim();
    if (trimmed) {
      onUpdateConversation(convId, (c) => ({ ...c, title: trimmed }));
    }
    setRenamingId(null);
    setRenameDraft('');
  };

  const renderHistoryPane = (isMobileOverlay: boolean) => (
    <div className="flex flex-col h-full">
      <div className="p-4 border-b border-outline-variant flex items-center justify-between gap-2">
        <h2 className="font-title text-title-md text-on-surface">
          Recent Conversations
        </h2>
        <button
          type="button"
          onClick={() =>
            isMobileOverlay
              ? setMobileHistoryOpen(false)
              : onToggleHistoryCollapsed()
          }
          aria-label="Collapse conversation history"
          className="w-8 h-8 rounded border border-outline-variant bg-surface-container-lowest text-on-surface-variant hover:text-on-surface flex items-center justify-center shrink-0"
        >
          {isMobileOverlay ? (
            <X className="w-4 h-4" />
          ) : (
            <PanelLeftClose className="w-4 h-4" />
          )}
        </button>
      </div>

      <div className="p-3 flex flex-col gap-2.5 border-b border-outline-variant">
        <button
          type="button"
          onClick={() => {
            onCreateConversation();
            if (isMobileOverlay) setMobileHistoryOpen(false);
          }}
          className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded bg-primary text-on-primary font-label text-label-md hover:bg-secondary"
        >
          <MessageSquarePlus className="w-4 h-4" aria-hidden="true" />
          <span>New Chat</span>
        </button>

        <div className="relative">
          <Search
            className="w-4 h-4 text-on-surface-variant absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search chats..."
            aria-label="Search conversations"
            className="w-full h-9 pl-8 pr-2.5 rounded border border-outline-variant bg-surface-container-lowest font-body text-body-sm text-on-surface focus:outline-none focus:border-primary"
          />
        </div>
      </div>

      <div ref={menuContainerRef} className="flex-1 overflow-y-auto p-2 flex flex-col gap-1">
        {filteredConversations.length === 0 ? (
          <p className="p-4 text-center font-body text-body-sm text-on-surface-variant">
            No conversations match your search.
          </p>
        ) : (
          filteredConversations.map((conv) => {
            const isSelected = conv.id === activeConversation?.id;
            const isRenaming = renamingId === conv.id;
            return (
              <div
                key={conv.id}
                className={`relative group rounded border px-3 py-2.5 ${
                  isSelected
                    ? 'bg-primary-container/60 border-primary/30'
                    : 'bg-transparent border-transparent hover:bg-surface-container-low'
                }`}
              >
                {isRenaming ? (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      commitRename(conv.id);
                    }}
                    className="flex items-center gap-1"
                  >
                    <input
                      autoFocus
                      type="text"
                      value={renameDraft}
                      onChange={(e) => setRenameDraft(e.target.value)}
                      onBlur={() => commitRename(conv.id)}
                      aria-label="Conversation title"
                      className="flex-1 min-w-0 h-7 px-2 rounded border border-primary bg-surface-container-lowest font-body text-body-sm text-on-surface focus:outline-none"
                    />
                  </form>
                ) : (
                  <div className="flex items-start justify-between gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        onSelectConversation(conv.id);
                        if (isMobileOverlay) setMobileHistoryOpen(false);
                      }}
                      className="flex-1 min-w-0 text-left"
                    >
                      <p className="font-label text-label-md text-on-surface truncate">
                        {conv.title}
                      </p>
                      <p className="font-body text-body-sm text-on-surface-variant mt-0.5 tabular-nums">
                        {conv.metaDate} · {conv.citationCount} source
                        {conv.citationCount === 1 ? '' : 's'}
                      </p>
                    </button>

                    <button
                      type="button"
                      aria-label={`Conversation options for ${conv.title}`}
                      onClick={() =>
                        setOpenMenuId((cur) => (cur === conv.id ? null : conv.id))
                      }
                      className="w-7 h-7 rounded flex items-center justify-center text-on-surface-variant hover:text-on-surface hover:bg-surface-container shrink-0"
                    >
                      <MoreVertical className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                )}

                {openMenuId === conv.id && (
                  <div className="absolute right-2 top-10 z-30 w-36 rounded-md border border-outline-variant bg-surface-container-lowest shadow-lg py-1">
                    <button
                      type="button"
                      onClick={() => startRename(conv)}
                      className="w-full px-3 py-1.5 flex items-center gap-2 font-body text-body-sm text-on-surface hover:bg-surface-container-low text-left"
                    >
                      <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Rename</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setOpenMenuId(null);
                        onDeleteConversation(conv.id);
                      }}
                      className="w-full px-3 py-1.5 flex items-center gap-2 font-body text-body-sm text-error hover:bg-error-container/50 text-left"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Delete</span>
                    </button>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );

  return (
    <div className="flex h-[calc(100vh-1px)] md:h-screen bg-surface overflow-hidden">
      {/* Desktop History Sidebar */}
      {!historyCollapsed && (
        <aside
          aria-label="Conversation history"
          className="hidden lg:flex flex-col w-[280px] shrink-0 bg-surface-container-lowest border-r border-outline-variant h-full"
        >
          {renderHistoryPane(false)}
        </aside>
      )}

      {/* Mobile History Slide-Over */}
      {mobileHistoryOpen && (
        <div
          className="lg:hidden fixed inset-0 z-50 flex"
          role="dialog"
          aria-modal="true"
          aria-label="Conversation history"
        >
          <div
            className="fixed inset-0 bg-on-surface/45 ml-modal-backdrop"
            onClick={() => setMobileHistoryOpen(false)}
            aria-hidden="true"
          />
          <aside className="ml-drawer-left relative z-10 w-[280px] max-w-[85vw] bg-surface-container-lowest border-r border-outline-variant h-full shadow-xl">
            {renderHistoryPane(true)}
          </aside>
        </div>
      )}

      {/* Main Chat Pane */}
      <div className="flex-1 flex flex-col min-w-0 h-full">
        {/* Chat Header */}
        <header className="h-16 px-4 md:px-6 bg-surface-container-lowest border-b border-outline-variant flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <MobileMenuTrigger onOpenMobile={onOpenMobileMenu} />
            {historyCollapsed && (
              <button
                type="button"
                onClick={onToggleHistoryCollapsed}
                aria-label="Expand conversation history"
                className="hidden lg:inline-flex items-center justify-center w-9 h-9 rounded border border-outline-variant text-on-surface-variant hover:text-on-surface"
              >
                <PanelLeftOpen className="w-4 h-4" />
              </button>
            )}
            <button
              type="button"
              onClick={() => setMobileHistoryOpen(true)}
              className="lg:hidden inline-flex items-center gap-1.5 px-2.5 h-9 rounded border border-outline-variant text-on-surface font-label text-label-sm shrink-0"
            >
              <PanelLeftOpen className="w-4 h-4" />
              <span className="hidden sm:inline">Chats</span>
            </button>

            <span className="w-8 h-8 rounded bg-secondary-container text-on-secondary-container flex items-center justify-center shrink-0">
              <Sparkles className="w-4 h-4" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h1 className="font-title text-title-md text-on-surface truncate">
                {activeConversation?.title ?? 'AI Tutor'}
              </h1>
              <p className="font-body text-body-sm text-on-surface-variant truncate">
                Grounded in Python Async &amp; Concurrency course notes [1]–[4]
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onCreateConversation()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-outline-variant bg-surface-container-lowest font-label text-label-sm text-on-surface hover:border-primary hover:text-primary shrink-0"
          >
            <MessageSquarePlus className="w-4 h-4" aria-hidden="true" />
            <span className="hidden sm:inline">New Chat</span>
          </button>
        </header>

        {/* Optional Quiz Context Banner */}
        {quizContext && (
          <div className="px-4 md:px-6 py-2.5 bg-secondary-container/45 border-b border-secondary/30 flex items-start justify-between gap-3 shrink-0">
            <div className="font-body text-body-sm text-on-surface min-w-0">
              <span className="font-label text-label-sm text-on-secondary-container mr-2">
                Quiz Context · {quizContext.sourceLabel}
              </span>
              <span className="text-on-surface-variant">
                Your answer: <strong className="text-on-surface">{quizContext.userAnswer}</strong> · Correct:{' '}
                <strong className="text-success">{quizContext.correctAnswer}</strong>
              </span>
            </div>
            <button
              type="button"
              onClick={onDismissQuizContext}
              aria-label="Dismiss quiz context"
              className="p-1 text-on-surface-variant hover:text-on-surface shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Messages Scroll Area */}
        <div className="flex-1 overflow-y-auto px-4 md:px-6 py-6">
          <div className="max-w-3xl mx-auto flex flex-col gap-5">
            {(!activeConversation || activeConversation.messages.length === 0) ? (
              <div className="py-10 flex flex-col items-center text-center gap-4">
                <span className="w-12 h-12 rounded-md bg-secondary-container text-on-secondary-container flex items-center justify-center">
                  <Sparkles className="w-6 h-6" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="font-headline text-headline-md text-on-surface">
                    Ask your Meridian Learn tutor
                  </h2>
                  <p className="font-body text-body-md text-on-surface-variant mt-1 max-w-md">
                    Get grounded explanations with inline citations to lecture notes, labs, and rate-limiting guides.
                  </p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 w-full pt-2 text-left">
                  {SUGGESTED_PROMPTS.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => handleSend(prompt)}
                      className="ml-card-hover p-3.5 rounded-md border border-outline-variant bg-surface-container-lowest font-body text-body-sm text-on-surface hover:border-secondary"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              activeConversation.messages.map((msg) => {
                const isUser = msg.role === 'user';
                const isEmptyLoading =
                  !isUser && isStreaming && !msg.content && !msg.error;

                return (
                  <div
                    key={msg.id}
                    className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[90%] sm:max-w-[82%] flex flex-col gap-2 ${
                        isUser ? 'items-end' : 'items-start'
                      }`}
                    >
                      <div
                        className={`rounded-md px-4 py-3 border ${
                          isUser
                            ? 'bg-primary text-on-primary border-primary'
                            : 'bg-surface-container-lowest border-outline-variant text-on-surface'
                        }`}
                      >
                        {isUser ? (
                          <p className="font-body text-body-md whitespace-pre-wrap">
                            {msg.content}
                          </p>
                        ) : msg.error ? (
                          <div className="flex items-start gap-2 text-error font-body text-body-sm">
                            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                            <div>
                              <p className="font-label text-label-md">
                                Could not generate response
                              </p>
                              <p className="mt-0.5 text-on-surface-variant">
                                {msg.error}
                              </p>
                            </div>
                          </div>
                        ) : isEmptyLoading ? (
                          <div
                            className="flex items-center gap-1.5 py-1.5 px-1"
                            aria-label="Generating response"
                          >
                            <span className="ml-typing-dot w-2 h-2 rounded-full bg-secondary" />
                            <span className="ml-typing-dot w-2 h-2 rounded-full bg-secondary" />
                            <span className="ml-typing-dot w-2 h-2 rounded-full bg-secondary" />
                          </div>
                        ) : (
                          <>
                            <RichText
                              content={msg.content}
                              onCitationClick={(id) => setActiveCitationId(id)}
                            />
                            {msg.stopped && (
                              <p className="font-label text-label-sm text-on-surface-variant mt-2">
                                Generation stopped
                              </p>
                            )}
                          </>
                        )}
                      </div>

                      {/* Citations chips + Actions row for assistant messages */}
                      {!isUser && !isEmptyLoading && (
                        <div className="flex flex-wrap items-center gap-2 px-1">
                          <span className="font-body text-body-sm text-on-surface-variant">
                            {msg.timestamp}
                          </span>

                          {msg.citations &&
                            msg.citations.map((cid) => {
                              const source = SOURCE_CITATIONS[cid];
                              if (!source) return null;
                              return (
                                <button
                                  key={`${msg.id}-c-${cid}`}
                                  type="button"
                                  onClick={() => setActiveCitationId(cid)}
                                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-secondary-container/70 text-on-secondary-container font-label text-label-sm hover:bg-secondary hover:text-on-secondary"
                                >
                                  <BookOpen className="w-3 h-3" aria-hidden="true" />
                                  <span>{source.badge}</span>
                                </button>
                              );
                            })}

                          {!msg.error && msg.content && (
                            <>
                              <button
                                type="button"
                                onClick={() => void handleCopy(msg)}
                                aria-label="Copy response"
                                className="p-1 rounded text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low"
                              >
                                {copiedMsgId === msg.id ? (
                                  <Check className="w-3.5 h-3.5 text-success" />
                                ) : (
                                  <Copy className="w-3.5 h-3.5" />
                                )}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleFeedback(msg.id, 'up')}
                                aria-label="Mark response helpful"
                                className={`p-1 rounded hover:bg-surface-container-low ${
                                  msg.feedback === 'up'
                                    ? 'text-success ml-feedback-pop'
                                    : 'text-on-surface-variant hover:text-on-surface'
                                }`}
                              >
                                <ThumbsUp className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleFeedback(msg.id, 'down')}
                                aria-label="Mark response not helpful"
                                className={`p-1 rounded hover:bg-surface-container-low ${
                                  msg.feedback === 'down'
                                    ? 'text-error ml-feedback-pop'
                                    : 'text-on-surface-variant hover:text-on-surface'
                                }`}
                              >
                                <ThumbsDown className="w-3.5 h-3.5" />
                              </button>
                            </>
                          )}

                          <button
                            type="button"
                            disabled={isStreaming}
                            onClick={() => handleRegenerate(msg.id)}
                            aria-label="Regenerate response"
                            className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded font-label text-label-sm text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                            <span className="hidden sm:inline">Regenerate</span>
                          </button>
                        </div>
                      )}

                      {isUser && (
                        <span className="font-body text-body-sm text-on-surface-variant px-1">
                          {msg.timestamp}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })
            )}
            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* Composer */}
        <div className="px-4 md:px-6 py-4 bg-surface-container-lowest border-t border-outline-variant shrink-0">
          <div className="max-w-3xl mx-auto flex flex-col gap-2">
            <div className="flex items-end gap-2">
              <textarea
                ref={composerRef}
                rows={2}
                value={composerText}
                onChange={(e) => setComposerText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSend();
                  }
                }}
                placeholder="Ask about asyncio.gather(), TaskGroup, blocking I/O, or semaphores..."
                aria-label="Message AI Tutor"
                className="flex-1 px-3.5 py-2.5 rounded-md border border-outline-variant bg-surface font-body text-body-md text-on-surface placeholder:text-on-surface-variant/70 focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 resize-none"
              />
              {isStreaming ? (
                <button
                  type="button"
                  onClick={handleStop}
                  aria-label="Stop generating"
                  className="h-11 px-4 rounded-md bg-error text-on-error font-label text-label-md inline-flex items-center gap-1.5 shrink-0"
                >
                  <Square className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                  <span>Stop</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => handleSend()}
                  disabled={!composerText.trim()}
                  aria-label="Send message"
                  className="h-11 px-4 rounded-md bg-primary text-on-primary font-label text-label-md hover:bg-secondary inline-flex items-center gap-1.5 shrink-0"
                >
                  <Send className="w-4 h-4" aria-hidden="true" />
                  <span>Send</span>
                </button>
              )}
            </div>
            <p className="font-body text-body-sm text-on-surface-variant text-center">
              Press Enter to send · Shift+Enter for newline · Citations link directly to course references
            </p>
          </div>
        </div>
      </div>

      {/* Source Citation Slide-Over Drawer */}
      {activeCitation && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-labelledby="source-drawer-title"
        >
          <div
            className="fixed inset-0 bg-on-surface/40 ml-modal-backdrop"
            onClick={() => setActiveCitationId(null)}
            aria-hidden="true"
          />
          <aside className="ml-drawer-right relative z-10 w-[380px] max-w-[92vw] bg-surface-container-lowest border-l border-outline-variant h-full shadow-xl p-6 flex flex-col gap-4 overflow-y-auto">
            <div className="flex items-start justify-between gap-3 pb-3 border-b border-outline-variant">
              <div>
                <span className="font-mono text-mono-sm px-2 py-0.5 rounded bg-secondary-container text-on-secondary-container">
                  Source [{activeCitation.id}]
                </span>
                <h2
                  id="source-drawer-title"
                  className="font-headline text-headline-sm text-on-surface mt-2"
                >
                  {activeCitation.title}
                </h2>
                <p className="font-body text-body-sm text-on-surface-variant mt-0.5">
                  {activeCitation.meta}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveCitationId(null)}
                aria-label="Close source preview"
                className="w-8 h-8 rounded border border-outline-variant flex items-center justify-center text-on-surface-variant shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="rounded-md border border-outline-variant bg-surface p-4">
              <p className="font-label text-label-sm text-on-surface-variant mb-2">
                Excerpt
              </p>
              <p className="font-body text-body-md text-on-surface leading-relaxed">
                {activeCitation.excerpt}
              </p>
            </div>

            <div className="mt-auto pt-3 border-t border-outline-variant flex flex-col gap-2">
              <button
                type="button"
                onClick={() => {
                  const courseId = activeCitation.courseId;
                  setActiveCitationId(null);
                  onOpenCourse(courseId);
                }}
                className="w-full py-2.5 rounded bg-primary text-on-primary font-label text-label-md hover:bg-secondary"
              >
                Open Course Material
              </button>
              <button
                type="button"
                onClick={() => setActiveCitationId(null)}
                className="w-full py-2 rounded border border-outline-variant font-label text-label-md text-on-surface hover:bg-surface-container-low"
              >
                Close Preview
              </button>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
