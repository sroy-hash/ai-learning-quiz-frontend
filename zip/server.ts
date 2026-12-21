import dotenv from 'dotenv';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

const COURSE_DOCUMENTS = [
  {
    id: '1',
    badge: '[1] AsyncIO Lecture Notes · p. 14',
    title: 'AsyncIO Lecture Notes — Exception Propagation',
    excerpt:
      'By default, asyncio.gather(*aws, return_exceptions=False) immediately propagates the first raised exception to the awaiting caller. Remaining awaitables continue executing in the background unless explicitly cancelled or wrapped in asyncio.TaskGroup(). When return_exceptions=True is passed, exceptions are returned as values in the result list instead of being raised.',
  },
  {
    id: '2',
    badge: '[2] Concurrency Lab · p. 3',
    title: 'Concurrency Lab — Structured Task Cancellation',
    excerpt:
      'When two or more coroutines inside an async with asyncio.TaskGroup() block raise before cancellation finishes, Python collects them into an ExceptionGroup so callers can match individual failure types with except*. On the first non-BaseException failure, TaskGroup cancels all remaining sibling tasks and awaits their cleanup before raising.',
  },
  {
    id: '3',
    badge: '[3] Blocking I/O Reference · p. 8',
    title: 'Blocking I/O Reference — Offloading Work',
    excerpt:
      'Calling asyncio.create_task(fn()) only schedules a coroutine on the current event loop thread. Synchronous blocking I/O (such as open(), requests.get(), or time.sleep()) stalls every coroutine on that loop. Use await asyncio.to_thread(fn, *args) to offload blocking I/O to the default ThreadPoolExecutor, and ProcessPoolExecutor for CPU-bound Python computation bypassing the GIL.',
  },
  {
    id: '4',
    badge: '[4] Rate Limiting Guide · p. 6',
    title: 'Rate Limiting & Semaphores Guide — Bounded Concurrency',
    excerpt:
      'Launching thousands of unthrottled coroutines can exhaust file descriptors or trigger HTTP 429 rate limits. Wrap outgoing async calls in async with asyncio.Semaphore(5): to cap concurrent in-flight requests while keeping the event loop responsive. Combine with jittered exponential backoff on transient 429/503 responses and asyncio.wait_for() timeouts.',
  },
];

const SYSTEM_INSTRUCTION = `You are Meridian Tutor, the course-grounded AI learning assistant for Meridian Learn (GenAI Engineering Foundations / Python Async Programming / RAG & Vector Retrieval Systems).

Answer concisely, clearly, and accurately using clean prose, short bullet lists, and inline backtick code like \`asyncio.TaskGroup()\`. Include a short Markdown heading (starting with "### ") only when structuring a multi-part explanation. Keep responses focused and practical (under 220 words unless asked for a deep dive).

Ground your answers in these 4 course documents and cite them inline with [1], [2], [3], or [4] whenever relevant:
${COURSE_DOCUMENTS.map((doc) => `${doc.badge} — ${doc.title}: ${doc.excerpt}`).join('\n')}

If the learner includes quiz context (a question they missed, their answer, and the correct answer), directly address why their mental model diverged and help them remember the correct rule.`;

interface TutorMessageInput {
  role: 'user' | 'assistant';
  content: string;
}

const app = express();
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

app.post('/api/tutor/stream', async (req, res) => {
  if (!process.env.GEMINI_API_KEY) {
    res.status(503).json({
      error:
        'GEMINI_API_KEY is not configured. Check your API key in Settings > Secrets.',
    });
    return;
  }

  const body = req.body as {
    messages?: TutorMessageInput[];
    quizContext?: {
      sourceLabel: string;
      userAnswer: string;
      correctAnswer: string;
    } | null;
  };

  const messages = Array.isArray(body?.messages) ? body.messages : [];
  const lastUser = messages[messages.length - 1];
  if (!lastUser || lastUser.role !== 'user' || !lastUser.content?.trim()) {
    res.status(400).json({ error: 'A user message is required.' });
    return;
  }

  const contextPrefix = body?.quizContext
    ? `[Context: ${body.quizContext.sourceLabel} | Learner answered: "${body.quizContext.userAnswer}" | Correct answer: "${body.quizContext.correctAnswer}"]\n\n`
    : '';

  const conversationInput = messages.map((msg, idx) => {
    const text =
      idx === messages.length - 1 && msg.role === 'user'
        ? `${contextPrefix}${msg.content.trim()}`
        : msg.content.trim();
    if (msg.role === 'user') {
      return {
        type: 'user_input' as const,
        content: [{ type: 'text' as const, text }],
      };
    }
    return {
      type: 'model_output' as const,
      content: [{ type: 'text' as const, text }],
    };
  });

  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders?.();

  let clientClosed = false;
  req.on('close', () => {
    clientClosed = true;
  });

  const sendEvent = (eventName: string, payload: unknown) => {
    if (clientClosed || res.writableEnded) return;
    res.write(`event: ${eventName}\ndata: ${JSON.stringify(payload)}\n\n`);
  };

  try {
    const stream = await ai.interactions.create({
      model: 'gemini-helium',
      input: conversationInput,
      system_instruction: SYSTEM_INSTRUCTION,
      stream: true,
      store: false,
    });

    let fullText = '';
    for await (const event of stream) {
      if (clientClosed) break;
      if (
        event.event_type === 'step.delta' &&
        event.delta.type === 'text' &&
        event.delta.text
      ) {
        fullText += event.delta.text;
        sendEvent('delta', { text: event.delta.text });
      }
    }

    const citationIds = ['1', '2', '3', '4'].filter((id) =>
      fullText.includes(`[${id}]`),
    );

    sendEvent('done', {
      citations: citationIds.length > 0 ? citationIds : ['1'],
    });
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : 'Unable to reach Gemini tutor.';
    sendEvent('error', { error: message });
  } finally {
    if (!res.writableEnded) {
      res.end();
    }
  }
});

async function startServer() {
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Meridian Learn server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start Meridian Learn server:', err);
  process.exit(1);
});
