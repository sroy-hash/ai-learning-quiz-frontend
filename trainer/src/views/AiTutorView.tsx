import { useEffect, useRef, useState } from 'react';
import { useApp } from '../context/AppContext';

const SUGGESTED_PROMPTS = [
  'Explain asyncio.gather() vs TaskGroup cancellation.',
  'When should I use asyncio.to_thread() for blocking I/O?',
  'How does Pydantic v2 enforce strict JSON validation?',
  'Why combine BM25 with dense vector search in RAG?',
];

export function AiTutorView() {
  const { tutorContext, tutorMessages, setTutorMessages, showToast } = useApp();
  const [input, setInput] = useState('');
  const [isSending, setIsSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const lastContextRef = useRef<string>('');

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [tutorMessages, isSending]);

  const sendMessage = async (text: string, contextLabel?: string) => {
    const trimmed = text.trim();
    if (!trimmed || isSending) return;

    const userMsg = {
      id: `tm-u-${Date.now()}`,
      role: 'user' as const,
      text: trimmed,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      contextLabel,
    };

    const nextHistory = [...tutorMessages, userMsg];
    setTutorMessages(nextHistory);
    setInput('');
    setIsSending(true);

    try {
      const res = await fetch('/api/ask-tutor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: trimmed,
          context: tutorContext || undefined,
          history: tutorMessages.slice(-6).map((m) => ({ role: m.role, text: m.text })),
        }),
      });

      const data = (await res.json()) as { answer?: string; error?: string };
      if (!res.ok) {
        throw new Error(data.error || 'Failed to reach AI Tutor.');
      }

      setTutorMessages((prev) => [
        ...prev,
        {
          id: `tm-a-${Date.now()}`,
          role: 'assistant',
          text: data.answer || 'I could not generate a response right now.',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to reach AI Tutor.';
      showToast(msg, 'error');
      setTutorMessages((prev) => [
        ...prev,
        {
          id: `tm-e-${Date.now()}`,
          role: 'assistant',
          text: `Sorry — I ran into an error: ${msg}`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } finally {
      setIsSending(false);
    }
  };

  useEffect(() => {
    if (tutorContext && tutorContext !== lastContextRef.current) {
      lastContextRef.current = tutorContext;
      void sendMessage(tutorContext, 'From Quiz Result');
    }
  }, [tutorContext]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendMessage(input);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-4rem)] min-h-[540px] meridian-enter">
      {/* Header */}
      <div className="bg-surface-container-lowest border-b border-outline-variant px-gutter-md lg:px-gutter-xl py-gutter-md flex flex-wrap items-center justify-between gap-2 shrink-0">
        <div>
          <h1 className="font-display text-display-sm text-on-surface tracking-tight flex items-center gap-2">
            <span className="material-symbols-outlined text-secondary">chat</span>
            AI Tutor
          </h1>
          <p className="font-body text-body-sm text-on-surface-variant">
            Course-grounded explanations for GenAI Engineering Foundations
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            setTutorMessages([
              {
                id: 'tm-welcome',
                role: 'assistant',
                text: 'Conversation cleared. What topic from CS-204 would you like to explore?',
                timestamp: 'Ready',
              },
            ])
          }
          className="rounded-md border border-outline-variant px-3 py-1.5 font-label text-label-sm text-on-surface-variant hover:bg-surface-container-low cursor-pointer"
        >
          Clear chat
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-gutter-md lg:px-gutter-xl py-gutter-lg space-y-gutter-md max-w-4xl w-full mx-auto">
        {tutorContext && (
          <div className="rounded-md border border-secondary/30 bg-secondary/[0.06] px-gutter-md py-2 flex items-start gap-2 font-body text-body-sm text-on-surface-variant">
            <span className="material-symbols-outlined text-[18px] text-secondary shrink-0 mt-0.5">
              quiz
            </span>
            <span className="line-clamp-2">
              <strong className="font-label text-secondary mr-1">Active context:</strong>
              {tutorContext}
            </span>
          </div>
        )}

        {tutorMessages.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[85%] sm:max-w-[75%] rounded-lg px-gutter-md py-gutter-sm space-y-1 ${
                msg.role === 'user'
                  ? 'bg-primary text-on-primary'
                  : 'bg-surface-container-lowest border border-outline-variant text-on-surface'
              }`}
            >
              {msg.contextLabel && (
                <div className="font-label text-[11px] uppercase tracking-wider opacity-80">
                  {msg.contextLabel}
                </div>
              )}
              <p className="font-body text-body-md whitespace-pre-wrap">{msg.text}</p>
              <div
                className={`font-mono text-[10px] ${
                  msg.role === 'user' ? 'text-on-primary/70 text-right' : 'text-on-surface-variant'
                }`}
              >
                {msg.timestamp}
              </div>
            </div>
          </div>
        ))}

        {isSending && (
          <div className="flex justify-start">
            <div className="rounded-lg border border-outline-variant bg-surface-container-lowest px-gutter-md py-gutter-sm flex items-center gap-2 text-on-surface-variant font-body text-body-sm">
              <span className="material-symbols-outlined text-[18px] animate-spin text-secondary">
                progress_activity
              </span>
              Thinking…
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Composer */}
      <div className="bg-surface-container-lowest border-t border-outline-variant px-gutter-md lg:px-gutter-xl py-gutter-md shrink-0">
        <div className="max-w-4xl mx-auto space-y-gutter-xs">
          <div className="flex gap-2 overflow-x-auto pb-1">
            {SUGGESTED_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                disabled={isSending}
                onClick={() => void sendMessage(prompt)}
                className="rounded-sm border border-outline-variant bg-surface px-2.5 py-1 font-label text-label-sm text-on-surface-variant hover:border-secondary hover:text-primary whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
              >
                {prompt}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="flex items-center gap-gutter-sm">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about a quiz question or course concept…"
              aria-label="Message AI Tutor"
              className="flex-1 rounded-md border border-outline-variant bg-surface px-gutter-md py-2.5 font-body text-body-md text-on-surface focus:outline-none focus:border-primary"
            />
            <button
              type="submit"
              disabled={isSending || !input.trim()}
              className="inline-flex items-center gap-1.5 rounded-md bg-primary text-on-primary px-gutter-md py-2.5 font-label text-label-md hover:bg-primary-container disabled:opacity-50 cursor-pointer whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-[18px]">send</span>
              Send
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
