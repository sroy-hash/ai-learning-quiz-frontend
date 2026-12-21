import 'dotenv/config';
import express from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: '5mb' }));

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured in the server environment.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

// Generate Quiz via Gemini Interactions API
app.post('/api/generate-quiz', async (req, res) => {
  try {
    const {
      title,
      description,
      sourceDocs,
      topics,
      mcqCount,
      fibCount,
      difficulty,
    } = req.body as {
      title?: string;
      description?: string;
      sourceDocs?: Array<{ name: string; contentPreview?: string }>;
      topics?: string[];
      mcqCount?: number;
      fibCount?: number;
      difficulty?: string;
    };

    const safeMcq = Math.max(0, Math.min(20, Number(mcqCount) || 0));
    const safeFib = Math.max(0, Math.min(10, Number(fibCount) || 0));
    const totalRequested = safeMcq + safeFib;

    if (!title || !topics?.length || !sourceDocs?.length || totalRequested < 1) {
      res.status(400).json({
        error: 'Please provide a quiz title, at least 1 document, 1 topic, and 1 question.',
      });
      return;
    }

    // Cap generated batch size to keep response fast & focused (display count can match requested)
    const genMcq = Math.min(safeMcq, 6);
    const genFib = Math.min(safeFib, 4);

    const docContext = sourceDocs
      .map((d) => `- ${d.name}${d.contentPreview ? `\n  Excerpt: ${d.contentPreview.slice(0, 800)}` : ''}`)
      .join('\n');

    const prompt = `Generate a high-quality ${difficulty || 'Medium'} difficulty technical quiz titled "${title}".
${description ? `Context: ${description}` : ''}
Topics to cover: ${topics.join(', ')}
Source documents:
${docContext}

Requirements:
- Create exactly ${genMcq} multiple-choice questions (type: "mcq") with 4 realistic answer choices and 1 correctIndex (0-3).
- Create exactly ${genFib} fill-in-the-blank questions (type: "fib") containing "______" in the prompt and 2-4 acceptedAnswers (including case/format variants).
- Every question must include a concise explanation, a topic label (drawn from the topics list), a sourceCitation (e.g., "${sourceDocs[0].name}, page 4"), and a short grounded sourcePassage quote.
Return valid JSON matching the requested schema.`;

    const ai = getAiClient();
    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      store: false,
      system_instruction:
        'You are an expert technical curriculum designer for Meridian Learn. Produce accurate, unambiguous, well-grounded assessment questions in strict JSON.',
      input: prompt,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            questions: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  type: { type: 'string', enum: ['mcq', 'fib'] },
                  topic: { type: 'string' },
                  prompt: { type: 'string' },
                  options: { type: 'array', items: { type: 'string' } },
                  correctIndex: { type: 'integer' },
                  acceptedAnswers: { type: 'array', items: { type: 'string' } },
                  explanation: { type: 'string' },
                  sourceCitation: { type: 'string' },
                  sourcePassage: { type: 'string' },
                },
                required: ['type', 'topic', 'prompt', 'explanation', 'sourceCitation', 'sourcePassage'],
              },
            },
          },
          required: ['questions'],
        },
      },
    });

    const raw = interaction.output_text;
    if (!raw) {
      throw new Error('Model returned an empty response.');
    }
    const parsed = JSON.parse(raw) as { questions?: unknown[] };
    res.json({ questions: Array.isArray(parsed.questions) ? parsed.questions : [] });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to generate quiz with AI.';
    console.error('generate-quiz error:', message);
    res.status(500).json({ error: message });
  }
});

// Regenerate a single quiz question
app.post('/api/regenerate-question', async (req, res) => {
  try {
    const { topic, type, difficulty, existingPrompt, sourceCitation } = req.body as {
      topic?: string;
      type?: 'mcq' | 'fib';
      difficulty?: string;
      existingPrompt?: string;
      sourceCitation?: string;
    };

    const ai = getAiClient();
    const qType = type === 'fib' ? 'fib' : 'mcq';
    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      store: false,
      system_instruction:
        'You are an expert assessment author for Meridian Learn. Return a single fresh replacement question in strict JSON.',
      input: `Write a fresh ${difficulty || 'Medium'} difficulty ${qType === 'mcq' ? 'multiple-choice' : 'fill-in-the-blank'} question on topic "${topic || 'AsyncIO'}".
Avoid repeating this previous question: "${existingPrompt || ''}".
Source reference: "${sourceCitation || 'asyncio_notes.pdf, page 4'}".
Include explanation, sourceCitation, and sourcePassage.`,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            type: { type: 'string', enum: ['mcq', 'fib'] },
            topic: { type: 'string' },
            prompt: { type: 'string' },
            options: { type: 'array', items: { type: 'string' } },
            correctIndex: { type: 'integer' },
            acceptedAnswers: { type: 'array', items: { type: 'string' } },
            explanation: { type: 'string' },
            sourceCitation: { type: 'string' },
            sourcePassage: { type: 'string' },
          },
          required: ['type', 'topic', 'prompt', 'explanation', 'sourceCitation', 'sourcePassage'],
        },
      },
    });

    const raw = interaction.output_text;
    if (!raw) throw new Error('Empty response from model.');
    res.json({ question: JSON.parse(raw) });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to regenerate question.';
    console.error('regenerate-question error:', message);
    res.status(500).json({ error: message });
  }
});

// Generate Assignment Draft via Gemini Interactions API
app.post('/api/generate-assignment', async (req, res) => {
  try {
    const { course, topic, sourceDoc } = req.body as {
      course?: string;
      topic?: string;
      sourceDoc?: string;
    };

    const ai = getAiClient();
    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      store: false,
      system_instruction:
        'You are an engineering educator creating practical hands-on coding assignments for Meridian Learn. Return strict JSON.',
      input: `Create a practical, realistic assignment draft for course "${course || 'GenAI Engineering Foundations'}", topic "${topic || 'AsyncIO & Structured Concurrency'}", based on source document "${sourceDoc || 'Week_03_AsyncIO_Concurrency.pdf'}".`,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            title: { type: 'string' },
            description: { type: 'string' },
            rubric: { type: 'string' },
            instructions: { type: 'string' },
          },
          required: ['title', 'description', 'rubric', 'instructions'],
        },
      },
    });

    const raw = interaction.output_text;
    if (!raw) throw new Error('Empty response from model.');
    res.json(JSON.parse(raw));
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to generate assignment draft.';
    console.error('generate-assignment error:', message);
    res.status(500).json({ error: message });
  }
});

// Ask the AI Tutor
app.post('/api/ask-tutor', async (req, res) => {
  try {
    const { question, context, history } = req.body as {
      question?: string;
      context?: string;
      history?: Array<{ role: 'user' | 'assistant'; text: string }>;
    };

    if (!question || !question.trim()) {
      res.status(400).json({ error: 'Please enter a question for the tutor.' });
      return;
    }

    const ai = getAiClient();
    const historyBlock = (history || [])
      .slice(-6)
      .map((m) => `${m.role === 'user' ? 'Learner' : 'Tutor'}: ${m.text}`)
      .join('\n');

    const prompt = `${context ? `Quiz / Course Context:\n${context}\n\n` : ''}${historyBlock ? `Recent Conversation:\n${historyBlock}\n\n` : ''}Learner question: ${question}`;

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      store: false,
      system_instruction:
        'You are the Meridian Learn AI Tutor for GenAI Engineering Foundations (AsyncIO, Pydantic v2, Hybrid RAG, Tool Calling). Give concise, encouraging, technically accurate explanations with small code snippets where helpful. Keep answers under 200 words.',
      input: prompt,
    });

    const answer = interaction.output_text;
    if (!answer) throw new Error('Empty response from tutor.');
    res.json({ answer });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to reach AI Tutor.';
    console.error('ask-tutor error:', message);
    res.status(500).json({ error: message });
  }
});

async function startServer() {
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
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Meridian Learn server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
