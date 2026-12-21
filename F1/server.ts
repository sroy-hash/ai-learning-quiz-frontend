import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json({ limit: '1mb' }));

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured in the server environment.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

app.post('/api/tutor', async (req, res) => {
  try {
    const { courseTitle, materials, history, question } = req.body as {
      courseTitle?: string;
      materials?: Array<{ title: string; summary: string; pages?: number }>;
      history?: Array<{ role: 'user' | 'assistant'; text: string }>;
      question?: string;
    };

    if (!question || typeof question !== 'string' || !question.trim()) {
      res.status(400).json({ error: 'Question is required.' });
      return;
    }

    const ai = getGeminiClient();

    const materialContext = (materials ?? [])
      .map(
        (m, idx) =>
          `[${idx + 1}] ${m.title}${m.pages ? ` (${m.pages} pages)` : ''}: ${m.summary}`
      )
      .join('\n');

    const systemInstruction = [
      `You are the Meridian Learn AI Tutor for the course "${courseTitle || 'Course'}".`,
      'Answer learners clearly, concisely, and accurately using the provided course materials.',
      'Always cite at least one source document and approximate page number if relevant materials are provided.',
      materialContext ? `\nCourse materials:\n${materialContext}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    const conversationSummary = (history ?? [])
      .slice(-6)
      .map((msg) => `${msg.role === 'user' ? 'Learner' : 'Tutor'}: ${msg.text}`)
      .join('\n');

    const prompt = conversationSummary
      ? `Previous conversation:\n${conversationSummary}\n\nLearner question: ${question.trim()}`
      : question.trim();

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: prompt,
      system_instruction: systemInstruction,
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            answer: {
              type: 'string',
              description: 'Helpful, clear, grounded explanation answering the learner question.',
            },
            citation: {
              type: 'string',
              description: 'Short citation string such as "rag_architecture_guide.pdf · p. 14".',
            },
          },
          required: ['answer', 'citation'],
        },
      },
    });

    const raw = interaction.output_text?.trim();
    if (!raw) {
      res.status(502).json({ error: 'Empty response received from the AI Tutor model.' });
      return;
    }

    const parsed = JSON.parse(raw) as { answer: string; citation: string };
    res.json({
      answer: parsed.answer,
      citation: parsed.citation,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unable to reach AI Tutor service.';
    res.status(500).json({ error: message });
  }
});

app.post('/api/generate-quiz', async (req, res) => {
  try {
    const { courseTitle, topicTitle, difficulty, questionCount, materials } = req.body as {
      courseTitle?: string;
      topicTitle?: string;
      difficulty?: string;
      questionCount?: number;
      materials?: Array<{ title: string; summary: string }>;
    };

    if (!courseTitle || typeof courseTitle !== 'string') {
      res.status(400).json({ error: 'courseTitle is required.' });
      return;
    }

    const count = Math.min(Math.max(Number(questionCount) || 4, 1), 10);
    const ai = getGeminiClient();

    const materialContext = (materials ?? [])
      .map((m) => `- ${m.title}: ${m.summary}`)
      .join('\n');

    const prompt = [
      `Generate ${count} multiple-choice quiz questions for the course "${courseTitle}".`,
      topicTitle ? `Focus topic: "${topicTitle}".` : 'Cover key topics across the course.',
      `Difficulty level: ${difficulty || 'Medium'}.`,
      materialContext ? `Reference materials:\n${materialContext}` : '',
      'Each question must have exactly 4 distinct options, a 0-based correctIndex, a concise explanation, and a source citation.',
    ]
      .filter(Boolean)
      .join('\n');

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: prompt,
      system_instruction:
        'You are an expert instructional designer creating accurate, unambiguous multiple-choice assessment questions.',
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            title: { type: 'string', description: 'Short quiz title.' },
            questions: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  question: { type: 'string' },
                  options: {
                    type: 'array',
                    items: { type: 'string' },
                  },
                  correctIndex: { type: 'integer' },
                  explanation: { type: 'string' },
                  source: { type: 'string' },
                },
                required: ['question', 'options', 'correctIndex', 'explanation', 'source'],
              },
            },
          },
          required: ['title', 'questions'],
        },
      },
    });

    const raw = interaction.output_text?.trim();
    if (!raw) {
      res.status(502).json({ error: 'Empty response received from the quiz generator.' });
      return;
    }

    const parsed = JSON.parse(raw);
    res.json(parsed);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unable to generate quiz.';
    res.status(500).json({ error: message });
  }
});

async function startServer() {
  const port = Number(process.env.PORT) || 3000;
  const isProd = process.env.NODE_ENV === 'production';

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

  app.listen(port, '0.0.0.0', () => {
    console.log(`Meridian Learn server listening on http://localhost:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
