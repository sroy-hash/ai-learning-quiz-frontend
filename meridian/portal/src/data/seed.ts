import type {
  ActivityItem,
  Assignment,
  Course,
  DeadlineItem,
  EvaluationRun,
  MaterialItem,
  NotificationItem,
  PendingTaskItem,
  ProfileData,
  QuizItem,
  TutorMessage,
} from '../types';

export const INITIAL_PROFILE: ProfileData = {
  name: 'Roshmi',
  initials: 'RO',
  email: 'roshmi@meridianlearn.edu',
  phone: '+91 98204 11420',
  role: 'Trainer',
  designation: 'Lead AI Curriculum Trainer',
  organisation: 'Meridian Learn — Applied AI Academy',
  joinedDate: 'August 14, 2025',
  timezone: 'Asia/Kolkata (IST, UTC+05:30)',
  twoFactorEnabled: true,
  preferences: {
    docProcessing: true,
    quizCompletions: true,
    assignmentSubmissions: true,
    aiQualityReports: true,
  },
};

export const INITIAL_COURSES: Course[] = [
  {
    id: 'CRS-101',
    title: 'GenAI Engineering Foundations',
    desc: 'Async Python, structured outputs, and production LLM integration patterns.',
    learnersCount: 26,
    topics: 8,
    materialsIndexed: 14,
    status: 'Active',
    quizzes: 3,
    pendingGrading: 7,
    avgScore: 86,
    learners: [
      { uid: 'UID-ML-8492', name: 'Asha Kulkarni', email: 'asha.k@meridian.edu', progress: 88, status: 'On track', lastActive: '18 mins ago', quizAvg: 89 },
      { uid: 'UID-ML-3107', name: 'Rohan Mehta', email: 'rohan.m@meridian.edu', progress: 92, status: 'Ahead', lastActive: '1 hr ago', quizAvg: 91 },
      { uid: 'UID-ML-5521', name: 'Neha Verma', email: 'neha.v@meridian.edu', progress: 76, status: 'On track', lastActive: '3 hrs ago', quizAvg: 82 },
      { uid: 'UID-ML-1940', name: 'Vikram Iyer', email: 'vikram.i@meridian.edu', progress: 54, status: 'Needs review', lastActive: '2 days ago', quizAvg: 67 },
    ],
  },
  {
    id: 'CRS-102',
    title: 'Applied LLM Systems',
    desc: 'Hybrid retrieval, chunking benchmarks, and citation-grounded AI tutors.',
    learnersCount: 22,
    topics: 6,
    materialsIndexed: 11,
    status: 'Active',
    quizzes: 2,
    pendingGrading: 4,
    avgScore: 81,
    learners: [
      { uid: 'UID-ML-6634', name: 'Siddharth Rao', email: 'siddharth.r@meridian.edu', progress: 81, status: 'On track', lastActive: '3 hrs ago', quizAvg: 84 },
      { uid: 'UID-ML-7782', name: 'Meera Nair', email: 'meera.n@meridian.edu', progress: 95, status: 'Ahead', lastActive: '42 mins ago', quizAvg: 94 },
      { uid: 'UID-ML-4019', name: 'Kabir Sen', email: 'kabir.s@meridian.edu', progress: 68, status: 'On track', lastActive: 'Yesterday', quizAvg: 75 },
    ],
  },
  {
    id: 'CRS-103',
    title: 'Production Python & Async',
    desc: 'Bounded worker pools, backpressure, and resilient API clients.',
    learnersCount: 24,
    topics: 7,
    materialsIndexed: 9,
    status: 'Active',
    quizzes: 1,
    pendingGrading: 0,
    avgScore: 85,
    learners: [
      { uid: 'UID-ML-2290', name: 'Ananya Das', email: 'ananya.d@meridian.edu', progress: 84, status: 'On track', lastActive: '10 mins ago', quizAvg: 87 },
      { uid: 'UID-ML-9104', name: 'Devansh Patel', email: 'devansh.p@meridian.edu', progress: 79, status: 'On track', lastActive: '5 hrs ago', quizAvg: 83 },
    ],
  },
];

export const INITIAL_ASSIGNMENTS: Assignment[] = [
  {
    id: 'a-rag',
    courseId: 'CRS-101',
    courseTitle: 'GenAI Engineering Foundations',
    title: 'RAG Chunking Benchmark',
    dueLabel: 'Dec 22, 11:59 PM',
    daysLeft: 3,
    totalMarks: 100,
    enrolled: 24,
    submittedBase: 18,
    gradedBase: 11,
    status: 'Open',
    submissions: [
      {
        id: 'ak',
        initials: 'AK',
        name: 'Asha Kulkarni',
        status: 'Submitted',
        submittedAt: 'Dec 14, 5:10 PM',
        marks: null,
        draftMarks: null,
        aiMarks: 88,
        aiFeedback:
          'Strong empirical comparison with clear Recall@5 and MRR metrics. Next time, include a hybrid 768-token test or semantic boundary split to address the procedural context loss you noted.',
        trainerFeedback: '',
        summaryNotes:
          'Evaluated 512-token (64 overlap) vs 1024-token (128 overlap) chunks across 40 queries using bge-small-en-v1.5. 512-token chunks achieved 0.84 Recall@5 compared to 0.76 for 1024-token chunks, though 1024-token chunks reduced cross-section splits on multi-step procedures.',
        fileName: 'rag_chunking_eval.py',
        fileMeta: '18 KB · Python script',
        fileContent: `from sentence_transformers import SentenceTransformer
import numpy as np

CONFIGS = [
    {"chunk_size": 512, "overlap": 64},
    {"chunk_size": 1024, "overlap": 128},
]

def evaluate_config(corpus, queries, cfg, model):
    chunks = split_sliding_window(corpus, cfg["chunk_size"], cfg["overlap"])
    embeddings = model.encode(chunks, normalize_embeddings=True)
    recall_5, mrr, latencies = [], [], []
    for q in queries:
        ranked, dt_ms = search_top_k(q["embedding"], embeddings, k=5)
        latencies.append(dt_ms)
        recall_5.append(hit_at_k(ranked, q["gold_doc_ids"]))
        mrr.append(reciprocal_rank(ranked, q["gold_doc_ids"]))
    return {
        "recall@5": round(float(np.mean(recall_5)), 2),
        "mrr": round(float(np.mean(mrr)), 2),
        "p95_ms": round(float(np.percentile(latencies, 95)), 1),
    }`,
        benchmarkOutput: `chunk_size=512  overlap=64   recall@5=0.84  mrr=0.79  p95=41ms
chunk_size=1024 overlap=128  recall@5=0.76  mrr=0.71  p95=46ms`,
        rubric: [
          { label: 'Methodology & overlap setup', score: 38, max: 40 },
          { label: 'Recall@5 & MRR analysis', score: 32, max: 35 },
          { label: 'Code clarity & reproducibility', score: 18, max: 25 },
        ],
      },
      {
        id: 'mc',
        initials: 'MC',
        name: 'Marcus Chen',
        status: 'Graded',
        submittedAt: 'Dec 14, 3:42 PM',
        marks: 94,
        draftMarks: null,
        aiMarks: 92,
        aiFeedback: 'Clean benchmark harness with reproducible seeds and clear latency percentiles.',
        trainerFeedback: 'Excellent benchmark methodology and clear trade-off summary.',
        summaryNotes:
          'Implemented deterministic chunking harness covering 256, 512, and 768-token windows with BM25 + dense reciprocal rank fusion. 512-token chunks paired with RRF achieved 0.89 Recall@5 while staying under 45ms p95.',
        fileName: 'benchmark_rrf_harness.py',
        fileMeta: '24 KB · Python script',
        fileContent: `import random, time
import numpy as np

random.seed(42)
np.random.seed(42)

def reciprocal_rank_fusion(bm25_ranks, dense_ranks, k=60):
    scores = {}
    for rank, doc_id in enumerate(bm25_ranks):
        scores[doc_id] = scores.get(doc_id, 0.0) + 1.0 / (k + rank + 1)
    for rank, doc_id in enumerate(dense_ranks):
        scores[doc_id] = scores.get(doc_id, 0.0) + 1.0 / (k + rank + 1)
    return sorted(scores.items(), key=lambda x: x[1], reverse=True)`,
        benchmarkOutput: `chunk_size=256  mode=hybrid  recall@5=0.82  mrr=0.77  p95=39ms
chunk_size=512  mode=hybrid  recall@5=0.89  mrr=0.85  p95=44ms
chunk_size=768  mode=hybrid  recall@5=0.86  mrr=0.81  p95=49ms`,
        rubric: [
          { label: 'Methodology & overlap setup', score: 39, max: 40 },
          { label: 'Recall@5 & MRR analysis', score: 33, max: 35 },
          { label: 'Code clarity & reproducibility', score: 22, max: 25 },
        ],
      },
      {
        id: 'pn',
        initials: 'PN',
        name: 'Priya Nair',
        status: 'Submitted',
        submittedAt: 'Dec 14, 6:15 PM',
        marks: null,
        draftMarks: null,
        aiMarks: 81,
        aiFeedback: 'Good Recall@5 evaluation; add MRR breakdown per query category for full credit.',
        trainerFeedback: '',
        summaryNotes:
          'Tested fixed-size vs sentence-boundary chunking on 40 evaluation queries. Sentence-boundary chunking lowered broken citations by 31% and reached 0.81 Recall@5.',
        fileName: 'sentence_chunk_eval.py',
        fileMeta: '14 KB · Python script',
        fileContent: `import re

def split_sentences(text: str, max_tokens: int = 512):
    sents = re.split(r'(?<=[.!?])\\s+', text.strip())
    chunks, buf, count = [], [], 0
    for s in sents:
        toks = len(s.split())
        if count + toks > max_tokens and buf:
            chunks.append(" ".join(buf))
            buf, count = [], 0
        buf.append(s)
        count += toks
    if buf:
        chunks.append(" ".join(buf))
    return chunks`,
        benchmarkOutput: `mode=fixed      max_tokens=512  recall@5=0.75  mrr=0.69  broken_cites=16
mode=sentence   max_tokens=512  recall@5=0.81  mrr=0.74  broken_cites=11`,
        rubric: [
          { label: 'Methodology & overlap setup', score: 34, max: 40 },
          { label: 'Recall@5 & MRR analysis', score: 28, max: 35 },
          { label: 'Code clarity & reproducibility', score: 19, max: 25 },
        ],
      },
      {
        id: 'er',
        initials: 'ER',
        name: 'Elena Rostova',
        status: 'Not submitted',
        submittedAt: '—',
        marks: null,
        draftMarks: null,
        aiMarks: null,
        aiFeedback: '',
        trainerFeedback: '',
        summaryNotes: '',
        fileName: '',
        fileMeta: '',
        fileContent: '',
        benchmarkOutput: '',
        rubric: [],
      },
    ],
  },
  {
    id: 'a-async',
    courseId: 'CRS-101',
    courseTitle: 'GenAI Engineering Foundations',
    title: 'Async HTTP Rate-Limited Fetcher',
    dueLabel: 'Dec 22, 11:59 PM',
    daysLeft: 6,
    totalMarks: 100,
    enrolled: 26,
    submittedBase: 20,
    gradedBase: 13,
    status: 'Open',
    submissions: [
      {
        id: 'ak2',
        initials: 'AK',
        name: 'Asha Kulkarni',
        status: 'Submitted',
        submittedAt: 'Dec 16, 4:02 PM',
        marks: null,
        draftMarks: null,
        aiMarks: 91,
        aiFeedback: 'Clean semaphore bounding and exponential backoff with jitter. Consider handling Retry-After HTTP headers explicitly.',
        trainerFeedback: '',
        summaryNotes:
          'Built an asyncio TaskGroup fetcher enforcing 5 concurrent connections and token-bucket throttling at 10 req/s with full jitter retries on 429/503 responses.',
        fileName: 'rate_limited_fetcher.py',
        fileMeta: '12 KB · Python script',
        fileContent: `import asyncio, random, httpx

async def fetch_with_retry(client, url, sem, max_retries=3):
    async with sem:
        for attempt in range(max_retries):
            resp = await client.get(url, timeout=8.0)
            if resp.status_code not in (429, 503):
                return resp.json()
            delay = (2 ** attempt) * random.uniform(0.5, 1.0)
            await asyncio.sleep(delay)
        raise RuntimeError(f"Exhausted retries for {url}")`,
        benchmarkOutput: `requests=120  concurrency=5  errors=0  retries=4  wall_time=12.4s`,
        rubric: [
          { label: 'Concurrency & TaskGroup safety', score: 37, max: 40 },
          { label: 'Retry & backoff strategy', score: 31, max: 35 },
          { label: 'Code clarity & tests', score: 23, max: 25 },
        ],
      },
      {
        id: 'rm2',
        initials: 'RM',
        name: 'Rohan Mehta',
        status: 'Graded',
        submittedAt: 'Dec 15, 8:20 PM',
        marks: 95,
        draftMarks: null,
        aiMarks: 94,
        aiFeedback: 'Comprehensive Retry-After header parsing and structured telemetry logging.',
        trainerFeedback: 'Great work on cancellation cleanup and error isolation.',
        summaryNotes:
          'Implemented async client with bounded queue, Retry-After header support, and graceful cancellation across TaskGroup siblings.',
        fileName: 'async_pool_client.py',
        fileMeta: '15 KB · Python script',
        fileContent: `import asyncio

class TokenBucket:
    def __init__(self, rate: float, capacity: int):
        self.rate = rate
        self.tokens = capacity
        self.capacity = capacity
        self._lock = asyncio.Lock()`,
        benchmarkOutput: `requests=120  concurrency=5  errors=0  retries=2  wall_time=11.9s`,
        rubric: [
          { label: 'Concurrency & TaskGroup safety', score: 39, max: 40 },
          { label: 'Retry & backoff strategy', score: 33, max: 35 },
          { label: 'Code clarity & tests', score: 23, max: 25 },
        ],
      },
    ],
  },
  {
    id: 'a-pool',
    courseId: 'CRS-103',
    courseTitle: 'Production Python & Async',
    title: 'Bounded Async Worker Pool',
    dueLabel: 'Dec 28, 11:59 PM',
    daysLeft: 12,
    totalMarks: 100,
    enrolled: 24,
    submittedBase: 0,
    gradedBase: 0,
    status: 'Draft',
    submissions: [],
  },
];

export const INITIAL_EVAL_RUNS: EvaluationRun[] = [
  { runNumber: 24, timestamp: 'Dec 14, 9:00 PM', promptsCount: 120, faithfulness: 96.4, distractorQuality: 91.8, hallucinationRate: 1.4, meanLatency: 1.18, p95Latency: 2.04, compositeScore: 96 },
  { runNumber: 23, timestamp: 'Dec 10, 9:00 PM', promptsCount: 120, faithfulness: 95.2, distractorQuality: 91.0, hallucinationRate: 1.6, meanLatency: 1.24, p95Latency: 2.15, compositeScore: 95 },
  { runNumber: 22, timestamp: 'Dec 6, 9:00 PM', promptsCount: 120, faithfulness: 94.0, distractorQuality: 90.2, hallucinationRate: 1.9, meanLatency: 1.31, p95Latency: 2.28, compositeScore: 94 },
  { runNumber: 21, timestamp: 'Dec 2, 9:00 PM', promptsCount: 110, faithfulness: 92.4, distractorQuality: 89.4, hallucinationRate: 2.1, meanLatency: 1.38, p95Latency: 2.42, compositeScore: 92 },
  { runNumber: 20, timestamp: 'Nov 28, 9:00 PM', promptsCount: 110, faithfulness: 91.1, distractorQuality: 88.2, hallucinationRate: 2.4, meanLatency: 1.45, p95Latency: 2.55, compositeScore: 91 },
  { runNumber: 19, timestamp: 'Nov 24, 9:00 PM', promptsCount: 100, faithfulness: 89.6, distractorQuality: 87.0, hallucinationRate: 2.7, meanLatency: 1.52, p95Latency: 2.68, compositeScore: 89 },
];

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  { id: 'n1', kind: 'enrollment', tone: 'primary', title: 'New learner enrolled in a course', desc: 'Ananya Das enrolled in CRS-101 GenAI Engineering Foundations.', time: '10 mins ago', read: false, actionLabel: 'View Learners', targetRoute: 'learners' },
  { id: 'n2', kind: 'ready', tone: 'success', title: 'Document processing completed', desc: 'Week_03_AsyncIO_Concurrency.pdf is Ready for quiz generation.', time: '25 mins ago', read: false, actionLabel: 'Open Materials', targetRoute: 'materials' },
  { id: 'n3', kind: 'error', tone: 'error', title: 'Document processing failed', desc: 'pydantic_v2_recording.vtt timed out during chunking.', time: '42 mins ago', read: false, actionLabel: 'Retry Upload', targetRoute: 'materials' },
  { id: 'n4', kind: 'quiz_ai', tone: 'secondary', title: 'AI-generated quiz is ready for review', desc: 'Week 4 Tool Calling Check (25 questions) awaits your review.', time: '1 hr ago', read: false, actionLabel: 'Review Quiz', targetRoute: 'quizzes' },
  { id: 'n5', kind: 'publish', tone: 'success', title: 'Quiz published successfully', desc: 'Week 3 Quiz — Set A is now live for CRS-101 learners.', time: '2 hrs ago', read: true, actionLabel: 'View Quiz List', targetRoute: 'quizzes' },
  { id: 'n6', kind: 'quiz_done', tone: 'primary', title: 'Learner completed a quiz', desc: 'Rohan Mehta scored 91% on Week 2 Quiz in CRS-101.', time: '3 hrs ago', read: true, actionLabel: 'View Results', targetRoute: 'analytics' },
  { id: 'n7', kind: 'submission', tone: 'primary', title: 'New assignment submission received', desc: 'Asha Kulkarni submitted Async HTTP Rate-Limited Fetcher.', time: '4 hrs ago', read: false, actionLabel: 'Grade Submission', targetRoute: 'grade' },
  { id: 'n8', kind: 'pending', tone: 'warning', title: 'Pending assignments require grading', desc: '7 submissions are awaiting your review in CRS-101.', time: '5 hrs ago', read: false, actionLabel: 'Grade Submissions', targetRoute: 'grade' },
  { id: 'n9', kind: 'deadline', tone: 'warning', title: 'Assignment deadline approaching', desc: 'RAG Chunking Benchmark (CRS-102) is due in 3 days.', time: 'Yesterday', read: true, actionLabel: 'Open Assignments', targetRoute: 'assignments' },
  { id: 'n10', kind: 'quality', tone: 'secondary', title: 'AI quality evaluation completed', desc: 'CRS-101 faithfulness & citation grounding scored 96.4%.', time: 'Yesterday', read: true, actionLabel: 'View AI Quality', targetRoute: 'quality' },
];

export const INITIAL_MATERIALS: MaterialItem[] = [
  { id: 'm1', courseId: 'CRS-101', name: 'Week_03_AsyncIO_Concurrency.pdf', type: 'PDF', size: '4.2 MB', topics: 5, status: 'Ready', uploadedAt: '25 mins ago' },
  { id: 'm2', courseId: 'CRS-101', name: 'pydantic_v2_recording.vtt', type: 'VTT', size: '1.8 MB', topics: 0, status: 'Timeout', uploadedAt: '42 mins ago' },
  { id: 'm3', courseId: 'CRS-102', name: 'rag_architecture_slides.pdf', type: 'PDF', size: '6.8 MB', topics: 6, status: 'Ready', uploadedAt: 'Yesterday' },
  { id: 'm4', courseId: 'CRS-102', name: 'hybrid_bm25_eval_notes.md', type: 'MD', size: '420 KB', topics: 3, status: 'Ready', uploadedAt: 'Dec 13' },
  { id: 'm5', courseId: 'CRS-103', name: 'worker_pool_patterns.ipynb', type: 'IPYNB', size: '1.1 MB', topics: 4, status: 'Ready', uploadedAt: 'Dec 11' },
];

export const INITIAL_QUIZZES: QuizItem[] = [
  { id: 'q1', courseId: 'CRS-101', title: 'Week 3 Quiz — Set A', questionsCount: 20, attempts: 21, avgScore: 86, status: 'Published', dueLabel: 'Due Dec 20' },
  { id: 'q2', courseId: 'CRS-101', title: 'Week 2 Structured Outputs Quiz', questionsCount: 15, attempts: 26, avgScore: 88, status: 'Published', dueLabel: 'Closed Dec 12' },
  { id: 'q3', courseId: 'CRS-101', title: 'Week 4 Tool Calling Check', questionsCount: 25, attempts: 0, avgScore: null, status: 'Draft', dueLabel: 'Unpublished draft' },
  { id: 'q4', courseId: 'CRS-102', title: 'Retrieval & Chunking Checkpoint', questionsCount: 18, attempts: 19, avgScore: 81, status: 'Published', dueLabel: 'Due Dec 21' },
  { id: 'q5', courseId: 'CRS-102', title: 'Citation Grounding Foundations', questionsCount: 12, attempts: 22, avgScore: 84, status: 'Published', dueLabel: 'Closed Dec 10' },
  { id: 'q6', courseId: 'CRS-103', title: 'AsyncIO Concurrency Check', questionsCount: 16, attempts: 20, avgScore: 85, status: 'Published', dueLabel: 'Due Dec 23' },
];

export const UPCOMING_DEADLINES: DeadlineItem[] = [
  { id: 'd1', title: 'RAG Chunking Benchmark', courseLabel: 'Applied LLM Systems (CRS-102)', dueDate: 'Due Dec 19', daysLeft: 3, tone: 'warning', targetRoute: 'grade', assignmentId: 'a-rag' },
  { id: 'd2', title: 'Week 3 Quiz — Set A', courseLabel: 'GenAI Engineering (CRS-101)', dueDate: 'Due Dec 20', daysLeft: 4, tone: 'secondary', targetRoute: 'quizzes' },
  { id: 'd3', title: 'Async HTTP Rate-Limited Fetcher', courseLabel: 'GenAI Engineering (CRS-101)', dueDate: 'Due Dec 22', daysLeft: 6, tone: 'primary', targetRoute: 'grade', assignmentId: 'a-async' },
];

export const INITIAL_PENDING_TASKS: PendingTaskItem[] = [
  { id: 't1', title: '7 submissions awaiting grading', subtitle: 'Async HTTP Rate-Limited Fetcher · CRS-101', ctaLabel: 'Grade', variant: 'primary', targetRoute: 'grade', assignmentId: 'a-async' },
  { id: 't2', title: 'Quiz draft awaiting publication', subtitle: 'Week 4 Tool Calling Check · 25 questions', ctaLabel: 'Review Quiz', variant: 'outline', targetRoute: 'quizzes' },
  { id: 't3', title: 'Material parse timeout', subtitle: 'pydantic_v2_recording.vtt · CRS-101', ctaLabel: 'Retry Upload', variant: 'outline', isError: true, targetRoute: 'materials' },
  { id: 't4', title: 'Draft assignment ready', subtitle: 'Bounded Async Worker Pool · CRS-103', ctaLabel: 'Open', variant: 'outline', targetRoute: 'assignments', assignmentId: 'a-pool' },
];

export const WEAK_TOPICS = [
  { topic: 'TaskGroup cancellation', score: 61, tone: 'warning' as const },
  { topic: 'Hybrid BM25 reranking', score: 64, tone: 'warning' as const },
  { topic: 'Structured JSON retries', score: 73, tone: 'secondary' as const },
];

export const RECENT_ACTIVITIES: ActivityItem[] = [
  { id: 'act1', kind: 'submission', actor: 'Asha Kulkarni', action: 'submitted', target: 'Async HTTP Fetcher', meta: 'CRS-101 · 18 mins ago' },
  { id: 'act2', kind: 'quiz', actor: 'Rohan Mehta', action: 'completed', target: 'Week 2 Quiz (91%)', meta: 'CRS-101 · 1 hr ago' },
  { id: 'act3', kind: 'enrollment', actor: 'Siddharth Rao', action: 'enrolled in', target: 'Applied LLM Systems', meta: 'CRS-102 · 3 hrs ago' },
  { id: 'act4', kind: 'upload', action: 'Uploaded', target: 'rag_architecture_slides.pdf', meta: 'CRS-102 · Yesterday' },
];

export const INITIAL_TUTOR_MESSAGES: TutorMessage[] = [
  {
    id: 'tm1',
    role: 'user',
    content: 'Why are learners scoring lower on TaskGroup cancellation in Week 3?',
    time: '9:14 AM',
  },
  {
    id: 'tm2',
    role: 'assistant',
    content:
      'Across 21 quiz attempts in CRS-101, 39% missed the distinction between cancelling an individual task versus raising an unhandled exception inside an asyncio.TaskGroup. When one task raises a non-CancelledError exception, the group automatically cancels sibling tasks and wraps failures in an ExceptionGroup.',
    citations: ['Week_03_AsyncIO_Concurrency.pdf §4.2', 'Week 3 Quiz — Set A (Q11, Q14)'],
    time: '9:14 AM',
  },
];
