import {
  AssignmentItem,
  CourseItem,
  LearnerProfile,
  NotificationItem,
  QuizAttemptSummary,
  QuizQuestion,
  QuizReviewQuestion,
  SourceCitation,
  StrongTopicItem,
  TutorConversation,
  WeakTopicItem,
} from '../types';
import { NavRoute } from '../types';

export const DEFAULT_PROFILE: LearnerProfile = {
  fullName: 'Asha Kulkarni',
  firstName: 'Asha',
  initials: 'AK',
  cohort: 'Applied AI Cohort',
  email: 'asha.kulkarni@meridianlearn.edu',
  weeklyGoalSessions: 10,
  emailReminders: true,
  autosaveQuizzes: true,
};

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'notif-1',
    title: 'Assignment due in 5 days',
    subtitle: 'Async HTTP Rate-Limited Fetcher · Python Async Programming',
    read: false,
    targetRoute: NavRoute.Assignments,
  },
  {
    id: 'notif-2',
    title: 'Quiz graded: 88%',
    subtitle: 'Week 3 Quiz — AsyncIO · View feedback',
    read: false,
    targetRoute: NavRoute.QuizResult,
  },
];

export const INITIAL_COURSES: CourseItem[] = [
  {
    id: 'course-python-async',
    title: 'Python Async Programming',
    shortTitle: 'Python Async',
    instructor: 'Dr. Elena Vance',
    description:
      'Master event loops, non-blocking I/O, structured TaskGroups, and resilient rate-limited concurrency.',
    lastModuleLabel: 'Module 04 · Lesson 4.2',
    lastLesson: 'Structured Cancellation with asyncio.TaskGroup',
    progress: 68,
    iconKey: 'code',
    accentClass: 'bg-primary-container text-primary',
    modules: [
      {
        id: 'm1',
        title: 'Module 1: Event Loop Fundamentals',
        lessons: [
          { id: 'l1-1', title: 'Cooperative multitasking vs threads', duration: '14 min', completed: true },
          { id: 'l1-2', title: 'Coroutines, Tasks, and Futures', duration: '18 min', completed: true },
          { id: 'l1-3', title: 'Where await is syntactically valid', duration: '11 min', completed: true },
        ],
      },
      {
        id: 'm2',
        title: 'Module 2: Gathering & Exception Semantics',
        lessons: [
          { id: 'l2-1', title: 'Using asyncio.gather() concurrently', duration: '16 min', completed: true },
          { id: 'l2-2', title: 'return_exceptions & error propagation', duration: '21 min', completed: true },
        ],
      },
      {
        id: 'm3',
        title: 'Module 3: Blocking I/O & Rate Limits',
        lessons: [
          { id: 'l3-1', title: 'Offloading blocking calls with to_thread()', duration: '19 min', completed: true },
          { id: 'l3-2', title: 'Bounding throughput with asyncio.Semaphore', duration: '17 min', completed: false },
        ],
      },
      {
        id: 'm4',
        title: 'Module 4: Concurrency & TaskGroups',
        lessons: [
          { id: 'l4-1', title: 'Introducing Python 3.11+ TaskGroup', duration: '15 min', completed: true },
          { id: 'l4-2', title: 'Structured Cancellation with asyncio.TaskGroup', duration: '22 min', completed: false },
          { id: 'l4-3', title: 'Handling ExceptionGroup with except*', duration: '20 min', completed: false },
        ],
      },
    ],
  },
  {
    id: 'course-genai',
    title: 'GenAI Engineering Foundations',
    shortTitle: 'GenAI Engineering',
    instructor: 'Prof. Marcus Lin',
    description: 'Prompt evals, structured outputs, latency tracking, and reliable LLM orchestration pipelines.',
    lastModuleLabel: 'Module 05 · Lesson 5.1',
    lastLesson: 'Deterministic JSON Schema Assertions',
    progress: 82,
    iconKey: 'sparkles',
    accentClass: 'bg-secondary-container text-on-secondary-container',
    modules: [
      {
        id: 'g1',
        title: 'Module 1: Structured Generation',
        lessons: [
          { id: 'g1-1', title: 'Designing resilient JSON schemas', duration: '16 min', completed: true },
          { id: 'g1-2', title: 'Validating tool-call outputs', duration: '19 min', completed: true },
        ],
      },
      {
        id: 'g2',
        title: 'Module 2: Evaluation Harnesses',
        lessons: [
          { id: 'g2-1', title: 'Regression suites & golden datasets', duration: '24 min', completed: true },
          { id: 'g2-2', title: 'Measuring p95 latency and token cost', duration: '18 min', completed: false },
        ],
      },
    ],
  },
  {
    id: 'course-rag',
    title: 'RAG & Vector Retrieval Systems',
    shortTitle: 'RAG Retrieval',
    instructor: 'Priya Nair',
    description: 'Chunking strategies, dense & sparse hybrid search, reranking, and recall@k benchmarks.',
    lastModuleLabel: 'Module 02 · Lesson 2.3',
    lastLesson: 'Evaluating 512 vs 1024-token Overlap Windows',
    progress: 45,
    iconKey: 'database',
    accentClass: 'bg-surface-container text-on-surface',
    modules: [
      {
        id: 'r1',
        title: 'Module 1: Document Ingestion',
        lessons: [
          { id: 'r1-1', title: 'Structural chunking for technical manuals', duration: '20 min', completed: true },
          { id: 'r1-2', title: 'Metadata enrichment and filtering', duration: '15 min', completed: false },
        ],
      },
      {
        id: 'r2',
        title: 'Module 2: Hybrid Retrieval & Benchmarks',
        lessons: [
          { id: 'r2-1', title: 'Combining BM25 with vector similarity', duration: '23 min', completed: false },
          { id: 'r2-2', title: 'Computing recall@5 and MRR', duration: '19 min', completed: false },
        ],
      },
    ],
  },
];

export const INITIAL_ASSIGNMENTS: AssignmentItem[] = [
  {
    id: 'assign-1',
    code: 'Assignment 01',
    title: 'Async HTTP Rate-Limited Fetcher',
    courseName: 'Python Async Programming',
    courseTopic: 'GenAI Engineering Foundations · AsyncIO',
    summary:
      'Build an async batch fetcher using asyncio.Semaphore(5), exponential backoff on HTTP 429, and clean TaskGroup cancellation.',
    dueLabel: 'Due Dec 22, 11:59 PM',
    dueShort: '5 days left',
    dueDetail: 'Due Dec 22, 11:59 PM · 5 days remaining',
    daysLeftLabel: '5 days left',
    marks: 100,
    category: 'pending',
    statusBadge: 'Due soon',
    secondaryBadge: 'Draft',
    dueOrder: 1,
    recentOrder: 3,
    statusOrder: 1,
    instructions:
      'Implement an async batch HTTP fetcher in Python using asyncio.Semaphore(5) to cap concurrent requests, exponential backoff with jitter on HTTP 429 responses, and structured TaskGroup cancellation on fatal errors.',
    requirements:
      'Provide either a GitHub repository URL or upload a .py, .zip, or .pdf deliverable (max 25 MB).',
    rubric: [
      { criterion: 'Bounded concurrency with Semaphore(5)', points: 35 },
      { criterion: 'Exponential backoff & jitter on HTTP 429', points: 35 },
      { criterion: 'TaskGroup cancellation & unit tests', points: 30 },
    ],
    resubmittable: true,
    notesDraft:
      'Implemented Semaphore(5) concurrency guard with jittered exponential backoff on HTTP 429 and pytest-asyncio coverage.',
    repoDraft: 'https://github.com/asha-k/async-rate-limited-fetcher',
    fileNameDraft: 'rate_limited_fetcher.py',
    fileSizeDraft: '(18.4 KB)',
  },
  {
    id: 'assign-2',
    code: 'Assignment 02',
    title: 'RAG Chunking Benchmark',
    courseName: 'RAG & Vector Retrieval Systems',
    courseTopic: 'GenAI Engineering Foundations · RAG',
    summary:
      'Compare 512-token vs 1024-token overlapping chunks on recall@5 across the sample technical manual.',
    dueLabel: 'Submitted Dec 14',
    dueShort: 'Submitted',
    dueDetail: 'Submitted Dec 14, 5:10 PM',
    daysLeftLabel: 'Under review',
    marks: 100,
    category: 'submitted',
    statusBadge: 'Submitted',
    secondaryBadge: 'Under Review',
    dueOrder: 2,
    recentOrder: 2,
    statusOrder: 2,
    instructions:
      'Compare 512-token vs 1024-token overlapping chunks on recall@5 across the sample technical manual and summarize latency vs retrieval quality.',
    requirements:
      'Provide a repository URL or PDF benchmark report (max 25 MB). Resubmission allowed while under review.',
    rubric: [
      { criterion: 'Reproducible chunking & index script', points: 35 },
      { criterion: 'Recall@5 and MRR benchmark table', points: 40 },
      { criterion: 'Latency vs quality trade-off memo', points: 25 },
    ],
    resubmittable: true,
    submittedAt: 'Submitted Dec 14, 2026 at 5:10 PM',
    artifact: 'Repository: https://github.com/asha-k/rag-chunking-bench',
    notesDraft:
      'Benchmarked 512/64 and 1024/128 chunk configurations using 60 curated technical queries.',
    repoDraft: 'https://github.com/asha-k/rag-chunking-bench',
  },
  {
    id: 'assign-3',
    code: 'Assignment 03',
    title: 'Prompt Evaluation Harness',
    courseName: 'GenAI Engineering Foundations',
    courseTopic: 'GenAI Engineering Foundations · Evaluation',
    summary:
      'Build an automated prompt regression suite with deterministic JSON schema assertions and latency tracking.',
    dueLabel: 'Graded Dec 8',
    dueShort: '11 days left',
    dueDetail: 'Graded Dec 8, 2026',
    daysLeftLabel: 'Graded',
    marks: 100,
    category: 'graded',
    statusBadge: '92 / 100',
    secondaryBadge: 'Graded',
    dueOrder: 3,
    recentOrder: 1,
    statusOrder: 3,
    instructions:
      'Build an automated prompt regression suite with deterministic JSON schema assertions and p95 latency tracking.',
    requirements: 'Python test suite (.py/.zip) or repository URL.',
    rubric: [
      { criterion: 'Deterministic JSON schema validation', points: 40 },
      { criterion: 'p50 / p95 latency instrumentation', points: 30 },
      { criterion: 'Edge-case & empty-call fixtures', points: 30 },
    ],
    resubmittable: false,
    score: 92,
    gradedDates: 'Submitted Dec 6 · Graded Dec 8, 2026',
    feedback:
      'Strong schema assertions and clean latency percentiles. Adding edge-case fixtures for empty tool calls would cover the remaining 8 points.',
  },
];

export const INITIAL_QUIZ_ATTEMPTS: QuizAttemptSummary[] = [
  {
    id: 'attempt-week3',
    title: 'Week 3 Quiz — AsyncIO',
    course: 'Python Async Programming',
    date: 'Dec 14',
    scorePct: 88,
    correctCount: 22,
    totalCount: 25,
    incorrectCount: 3,
    unansweredCount: 0,
    timeTaken: '13m 04s',
    status: 'Passed',
  },
  {
    id: 'attempt-week2',
    title: 'Week 2 Quiz — Concurrency',
    course: 'Python Async Programming',
    date: 'Dec 12',
    scorePct: 85,
    correctCount: 17,
    totalCount: 20,
    incorrectCount: 3,
    unansweredCount: 0,
    timeTaken: '11m 18s',
    status: 'Passed',
  },
  {
    id: 'attempt-rag',
    title: 'RAG Retrieval Lab',
    course: 'RAG & Vector Retrieval',
    date: 'Dec 9',
    scorePct: 74,
    correctCount: 14,
    totalCount: 19,
    incorrectCount: 5,
    unansweredCount: 0,
    timeTaken: '16m 42s',
    status: 'Passed',
  },
];

export const DASHBOARD_QUIZ_TREND = [
  { label: 'Week 1 Quiz', short: 'Week 1', date: 'Nov 18', score: 82, color: 'secondary' as const },
  { label: 'Week 2 Quiz', short: 'Week 2', date: 'Nov 25', score: 85, color: 'primary' as const },
  { label: 'RAG Lab', short: 'RAG Lab', date: 'Dec 2', score: 74, color: 'secondary' as const },
  { label: 'Week 3 Quiz', short: 'Week 3', date: 'Dec 9', score: 81, color: 'primary' as const },
  { label: 'Midterm Check', short: 'Midterm', date: 'Dec 14', score: 88, color: 'primary' as const },
];

export const WEEKLY_ACTIVITY = [
  { day: 'Mon', sessions: 1, heightPct: 40, tone: 'bg-secondary/40' },
  { day: 'Tue', sessions: 2, heightPct: 80, tone: 'bg-secondary' },
  { day: 'Wed', sessions: 1, heightPct: 40, tone: 'bg-secondary/40' },
  { day: 'Thu', sessions: 3, heightPct: 100, tone: 'bg-primary' },
  { day: 'Fri', sessions: 1, heightPct: 60, tone: 'bg-secondary/70' },
  { day: 'Sat', sessions: 0, heightPct: 18, tone: 'bg-surface-container' },
  { day: 'Sun', sessions: 1, heightPct: 40, tone: 'bg-secondary/40' },
];

export const PROGRESS_RANGE_DATA: Record<
  '7d' | '30d' | '90d',
  {
    avg: string;
    trend: string;
    total: string;
    tag: string;
    weak: string;
    latest: string;
    latestName: string;
    latestDate: string;
    countLabel: string;
    bars: { quiz: string; date: string; score: number; color: 'primary' | 'secondary' }[];
  }
> = {
  '7d': {
    avg: '86%',
    trend: '+4% last 7d',
    total: '2',
    tag: 'Last 7 days',
    weak: '3',
    latest: '88%',
    latestName: 'Midterm Check',
    latestDate: 'Completed Dec 14',
    countLabel: 'Last 2 quizzes',
    bars: [
      { quiz: 'Week 3 Quiz', date: 'Dec 9', score: 81, color: 'secondary' },
      { quiz: 'Midterm Check', date: 'Dec 14', score: 88, color: 'primary' },
    ],
  },
  '30d': {
    avg: '84%',
    trend: '+6% last 14d',
    total: '5',
    tag: 'Last 30 days',
    weak: '3',
    latest: '88%',
    latestName: 'Midterm Check',
    latestDate: 'Completed Dec 14',
    countLabel: 'Last 5 quizzes',
    bars: [
      { quiz: 'Week 1 Quiz', date: 'Nov 18', score: 92, color: 'secondary' },
      { quiz: 'Week 2 Quiz', date: 'Nov 25', score: 85, color: 'primary' },
      { quiz: 'RAG Lab', date: 'Dec 2', score: 74, color: 'secondary' },
      { quiz: 'Week 3 Quiz', date: 'Dec 9', score: 81, color: 'primary' },
      { quiz: 'Midterm Check', date: 'Dec 14', score: 88, color: 'primary' },
    ],
  },
  '90d': {
    avg: '82%',
    trend: '+9% last 90d',
    total: '8',
    tag: 'Last 90 days',
    weak: '3',
    latest: '88%',
    latestName: 'Midterm Check',
    latestDate: 'Completed Dec 14',
    countLabel: 'Last 8 quizzes',
    bars: [
      { quiz: 'Setup Check', date: 'Oct 12', score: 76, color: 'secondary' },
      { quiz: 'Loop Basics', date: 'Oct 24', score: 79, color: 'primary' },
      { quiz: 'Tasks Quiz', date: 'Nov 4', score: 83, color: 'secondary' },
      { quiz: 'Week 1 Quiz', date: 'Nov 18', score: 92, color: 'primary' },
      { quiz: 'Week 2 Quiz', date: 'Nov 25', score: 85, color: 'secondary' },
      { quiz: 'RAG Lab', date: 'Dec 2', score: 74, color: 'primary' },
      { quiz: 'Week 3 Quiz', date: 'Dec 9', score: 81, color: 'secondary' },
      { quiz: 'Midterm Check', date: 'Dec 14', score: 88, color: 'primary' },
    ],
  },
};

export const WEAK_TOPICS: WeakTopicItem[] = [
  {
    id: 'wt-1',
    name: 'asyncio.gather & ExceptionGroup',
    mastery: 38,
    missedCount: 5,
    severity: 'error',
    description:
      'Review ExceptionGroup error handling in Module 3 before your next timed quiz.',
    quizTopicFilter: 'asyncio',
  },
  {
    id: 'wt-2',
    name: 'Blocking I/O & asyncio.to_thread()',
    mastery: 46,
    missedCount: 4,
    severity: 'warning',
    description:
      'Revisit offloading blocking file and network calls without stalling the event loop.',
    quizTopicFilter: 'concurrency',
  },
  {
    id: 'wt-3',
    name: 'Task Cancellation & Timeouts',
    mastery: 54,
    missedCount: 3,
    severity: 'warning',
    description:
      'Practice structured cancellation cleanup and asyncio.wait_for() timeouts.',
    quizTopicFilter: 'event-loop',
  },
];

export const STRONG_TOPICS: StrongTopicItem[] = [
  { id: 'st-1', name: 'TaskGroup Basics', mastery: 91, missedLabel: '1 missed' },
  { id: 'st-2', name: 'Async Generators', mastery: 88, missedLabel: '1 missed' },
];

export const INITIAL_REVIEW_QUESTIONS: QuizReviewQuestion[] = [
  {
    id: 'rq-1',
    number: 1,
    topic: 'asyncio.gather',
    question:
      'What happens by default when one coroutine passed to asyncio.gather() raises an exception?',
    learnerAnswer: 'All other running tasks are immediately cancelled',
    correctAnswer:
      'The exception propagates immediately while sibling tasks keep running',
    isCorrect: false,
    explanation:
      'With return_exceptions=False (the default), gather() raises the first exception to the caller right away, but does not cancel the remaining awaitables. Use asyncio.TaskGroup when you want structured cancellation of siblings.',
  },
  {
    id: 'rq-2',
    number: 2,
    topic: 'Event Loop',
    question: 'Where is the await keyword syntactically valid in Python?',
    learnerAnswer: 'Only inside an async def coroutine body',
    correctAnswer: 'Only inside an async def coroutine body',
    isCorrect: true,
    explanation:
      'await suspends execution of the enclosing coroutine until the awaited object resolves. Calling await outside an async def function raises a SyntaxError at compile time.',
  },
  {
    id: 'rq-3',
    number: 3,
    topic: 'Blocking I/O',
    question:
      'Which helper offloads a synchronous CPU- or I/O-blocking function from an async coroutine without stalling the event loop?',
    learnerAnswer: 'asyncio.create_task(fn())',
    correctAnswer: 'await asyncio.to_thread(fn)',
    isCorrect: false,
    explanation:
      'create_task() only schedules coroutines on the same event loop thread. asyncio.to_thread() runs a blocking callable in the default ThreadPoolExecutor and returns an awaitable.',
  },
  {
    id: 'rq-4',
    number: 4,
    topic: 'Concurrency Limits',
    question:
      'Why should an async HTTP scraper wrap requests in an asyncio.Semaphore?',
    learnerAnswer: 'To cap the maximum number of concurrent in-flight requests',
    correctAnswer: 'To cap the maximum number of concurrent in-flight requests',
    isCorrect: true,
    explanation:
      'Launching thousands of unthrottled coroutines can exhaust file descriptors or trigger rate limits. A semaphore bounds active coroutines while keeping the event loop responsive.',
  },
];

const CURATED_QUESTIONS: Omit<QuizQuestion, 'num'>[] = [
  {
    topic: 'asyncio',
    prompt: 'What happens by default when one coroutine passed to asyncio.gather() raises an exception?',
    options: [
      'All sibling tasks are immediately cancelled',
      'The first exception propagates while sibling tasks keep running',
      'The exception is silently swallowed as None',
      'The event loop shuts down cleanly',
    ],
    correctIndex: 1,
    explanation:
      'By default return_exceptions=False raises the first exception to the caller immediately without cancelling sibling awaitables.',
  },
  {
    topic: 'asyncio',
    prompt: 'Which parameter makes asyncio.gather() return exceptions inside the results list?',
    options: [
      'suppress_errors=True',
      'catch_all=True',
      'return_exceptions=True',
      'safe_mode=True',
    ],
    correctIndex: 2,
    explanation:
      'Passing return_exceptions=True treats raised exceptions as successful results placed at their corresponding indices.',
  },
  {
    topic: 'asyncio',
    prompt: 'What exception wrapper does asyncio.TaskGroup raise when tasks fail?',
    options: [
      'AggregateError',
      'ExceptionGroup',
      'MultiTaskError',
      'GatherException',
    ],
    correctIndex: 1,
    explanation:
      'Python 3.11+ TaskGroup bundles one or more child exceptions into an ExceptionGroup handled with except*.',
  },
  {
    topic: 'asyncio',
    prompt: 'Which syntax selectively handles exception types inside an ExceptionGroup?',
    options: ['try / catch*', 'except group:', 'except* ValueError:', 'match error:'],
    correctIndex: 2,
    explanation:
      'PEP 654 introduced except* to match and extract specific exception subtypes from an ExceptionGroup.',
  },
  {
    topic: 'asyncio',
    prompt: 'What happens if you call a coroutine function without await or create_task()?',
    options: [
      'It runs immediately on a background thread',
      'It creates a coroutine object that never executes',
      'It blocks the main thread until finished',
      'It raises a RuntimeError immediately',
    ],
    correctIndex: 1,
    explanation:
      'Calling an async def function returns a coroutine object; it only runs when scheduled or awaited.',
  },
  {
    topic: 'asyncio',
    prompt: 'Which function runs the top-level entry coroutine and manages the event loop lifecycle?',
    options: [
      'asyncio.exec()',
      'asyncio.start()',
      'asyncio.run()',
      'asyncio.dispatch()',
    ],
    correctIndex: 2,
    explanation:
      'asyncio.run(main()) creates a new event loop, executes the coroutine, closes async generators, and tears down the loop.',
  },
  {
    topic: 'asyncio',
    prompt: 'Where is await allowed?',
    options: [
      'Anywhere in a script',
      'Only in an async def body',
      'Only in a class body',
      'Only in static methods',
    ],
    correctIndex: 1,
    explanation:
      'await is only syntactically valid inside an async def coroutine function body (outside nested sync functions).',
  },
  {
    topic: 'asyncio',
    prompt: 'What does task.cancel() do to a running asyncio Task?',
    options: [
      'Terminates the OS thread abruptly',
      'Requests that CancelledError be thrown at the next await point',
      'Immediately deletes the coroutine from memory',
      'Pauses execution until task.resume() is called',
    ],
    correctIndex: 1,
    explanation:
      'Cancellation is cooperative: asyncio raises CancelledError inside the task at its next yield/await point.',
  },
  {
    topic: 'asyncio',
    prompt: 'Why should cleanup logic run inside a finally block when handling cancellation?',
    options: [
      'Because finally skips CancelledError silently',
      'Because finally ensures resources close even when CancelledError is raised',
      'Because except blocks cannot catch BaseException',
      'Because asyncio ignores try/except inside TaskGroup',
    ],
    correctIndex: 1,
    explanation:
      'CancelledError derives from BaseException; finally blocks always execute to release sockets, files, and locks.',
  },
  {
    topic: 'asyncio',
    prompt: 'Which helper protects an inner coroutine from being cancelled when an outer task is cancelled?',
    options: ['asyncio.lock()', 'asyncio.shield()', 'asyncio.protect()', 'asyncio.pin()'],
    correctIndex: 1,
    explanation:
      'asyncio.shield() prevents the outer cancellation from propagating to the wrapped task directly.',
  },
  {
    topic: 'concurrency',
    prompt: 'Which helper offloads a synchronous blocking I/O function without stalling the event loop?',
    options: [
      'asyncio.create_task(fn())',
      'await asyncio.to_thread(fn)',
      'await asyncio.sleep(0, fn())',
      'asyncio.gather(fn())',
    ],
    correctIndex: 1,
    explanation:
      'asyncio.to_thread() executes the blocking callable in the default ThreadPoolExecutor and returns an awaitable.',
  },
  {
    topic: 'concurrency',
    prompt: 'Why should an async HTTP scraper wrap requests in asyncio.Semaphore(5)?',
    options: [
      'To make Python run on 5 CPU cores',
      'To cap concurrent in-flight requests to 5 at a time',
      'To retry failed requests 5 times automatically',
      'To encrypt outgoing TLS connections',
    ],
    correctIndex: 1,
    explanation:
      'A semaphore bounds the number of coroutines inside a critical section, preventing rate limits and socket exhaustion.',
  },
  {
    topic: 'concurrency',
    prompt: 'What happens if you call time.sleep(2) inside an async coroutine?',
    options: [
      'Only that coroutine pauses for 2 seconds',
      'The entire event loop blocks for 2 seconds',
      'Python converts it into asyncio.sleep(2)',
      'It raises a BlockingIOError',
    ],
    correctIndex: 1,
    explanation:
      'time.sleep() blocks the event loop thread so no other tasks can advance during those 2 seconds.',
  },
  {
    topic: 'concurrency',
    prompt: 'When is ProcessPoolExecutor preferred over asyncio.to_thread()?',
    options: [
      'For waiting on HTTP API responses',
      'For CPU-bound Python work affected by the GIL',
      'For reading small JSON files from SSD',
      'For scheduling simple timers',
    ],
    correctIndex: 1,
    explanation:
      'Separate processes bypass the GIL for heavy Python numerical or parsing workloads.',
  },
  {
    topic: 'concurrency',
    prompt: 'Which backoff strategy best mitigates synchronized HTTP 429 retry storms?',
    options: [
      'Immediate tight retry loop',
      'Constant 100ms delay',
      'Exponential backoff with random jitter',
      'Disabling timeouts completely',
    ],
    correctIndex: 2,
    explanation:
      'Jittered exponential backoff spreads retries across time so clients do not hammer the server simultaneously.',
  },
  {
    topic: 'concurrency',
    prompt: 'What is the purpose of asyncio.Queue in producer-consumer pipelines?',
    options: [
      'To sort coroutines alphabetically',
      'To pass items asynchronously between tasks with optional backpressure',
      'To replace HTTP connection pools',
      'To persist task state to SQLite',
    ],
    correctIndex: 1,
    explanation:
      'A bounded asyncio.Queue(maxsize=N) suspends fast producers when consumers fall behind.',
  },
  {
    topic: 'concurrency',
    prompt: 'How do you keep a strong reference to fire-and-forget tasks created via create_task()?',
    options: [
      'Store them in a set and remove them with add_done_callback',
      'Wrap them in a print() statement',
      'Run them inside a list comprehension without saving',
      'Use lambda expressions',
    ],
    correctIndex: 0,
    explanation:
      'The event loop only holds weak references to tasks, so saving references avoids premature garbage collection.',
  },
  {
    topic: 'concurrency',
    prompt: 'Which asyncio primitive allows only one coroutine to enter a critical section at a time?',
    options: ['asyncio.Barrier', 'asyncio.Lock', 'asyncio.Event', 'asyncio.Future'],
    correctIndex: 1,
    explanation:
      'asyncio.Lock provides mutual exclusion across await points within the same event loop.',
  },
  {
    topic: 'concurrency',
    prompt: 'What does asyncio.wait(..., return_when=FIRST_COMPLETED) return?',
    options: [
      'Only the winning value',
      'A tuple of (done, pending) task sets',
      'A boolean indicating success',
      'A merged ExceptionGroup',
    ],
    correctIndex: 1,
    explanation:
      'asyncio.wait() returns two sets: tasks that finished and tasks that remain pending.',
  },
  {
    topic: 'concurrency',
    prompt: 'What benefit does structured concurrency via TaskGroup provide over loose create_task() calls?',
    options: [
      'Zero memory usage',
      'Guaranteed task completion or cancellation before leaving the async with block',
      'Automatic GPU acceleration',
      'Built-in HTTP caching',
    ],
    correctIndex: 1,
    explanation:
      'Exiting an async with TaskGroup() waits for all spawned tasks and cancels siblings if one fails.',
  },
  {
    topic: 'event-loop',
    prompt: 'What is the modern Python 3.11+ context manager for enforcing timeouts?',
    options: [
      'async with asyncio.timeout(5):',
      'with asyncio.timer(5):',
      'async with asyncio.deadline_ms(5):',
      'asyncio.halt_after(5)',
    ],
    correctIndex: 0,
    explanation:
      'asyncio.timeout() cancels the wrapped block after the deadline and raises TimeoutError.',
  },
  {
    topic: 'event-loop',
    prompt: 'Which statement best describes cooperative multitasking on an asyncio event loop?',
    options: [
      'Tasks execute on separate OS processes by default',
      'Coroutines yield control at await points on the event loop',
      'Blocking I/O calls automatically switch to async mode',
      'Event loops require manual thread locking for every await',
    ],
    correctIndex: 1,
    explanation:
      'Single-threaded event loops switch tasks cooperatively whenever a coroutine hits an await expression.',
  },
  {
    topic: 'event-loop',
    prompt: 'How do you iterate over results as soon as each coroutine finishes regardless of order?',
    options: [
      'asyncio.gather()',
      'asyncio.as_completed()',
      'asyncio.reverse()',
      'asyncio.sequential()',
    ],
    correctIndex: 1,
    explanation:
      'asyncio.as_completed() yields awaitables in completion order rather than input order.',
  },
  {
    topic: 'event-loop',
    prompt: 'What does asyncio.wait_for(coro, timeout=2.0) raise when the timeout expires?',
    options: ['CancelledError to the caller', 'TimeoutError', 'KeyError', 'StopAsyncIteration'],
    correctIndex: 1,
    explanation:
      'wait_for() cancels the inner task, waits for cleanup, and raises TimeoutError to the awaiting caller.',
  },
  {
    topic: 'event-loop',
    prompt: 'Which exception ends an async for loop cleanly?',
    options: ['StopIteration', 'StopAsyncIteration', 'GeneratorExit', 'EOFError'],
    correctIndex: 1,
    explanation:
      'Asynchronous iterators signal exhaustion by raising StopAsyncIteration from __anext__().',
  },
  {
    topic: 'event-loop',
    prompt: 'What happens if you accidentally swallow CancelledError inside an inner try/except BaseException?',
    options: [
      'Nothing happens; task exits immediately',
      'Structured cancellation can hang because the task ignores the cancel signal',
      'The event loop doubles the task priority',
      'Python converts it to ValueError',
    ],
    correctIndex: 1,
    explanation:
      'Always re-raise CancelledError unless you have a very specific low-level cancellation boundary.',
  },
  {
    topic: 'event-loop',
    prompt: 'Which primitive lets one coroutine signal multiple waiting coroutines that an event occurred?',
    options: ['asyncio.Event', 'asyncio.Semaphore', 'asyncio.Lock', 'asyncio.TimerHandle'],
    correctIndex: 0,
    explanation:
      'Calling event.set() wakes every coroutine currently awaiting event.wait().',
  },
  {
    topic: 'event-loop',
    prompt: 'What does asyncio.sleep(0) accomplish inside a long coroutine loop?',
    options: [
      'Blocks for one millisecond',
      'Yields control to let other scheduled tasks run on the event loop',
      'Restarts the event loop',
      'Flushes stdout automatically',
    ],
    correctIndex: 1,
    explanation:
      'await asyncio.sleep(0) acts as a cooperative yield point without delaying execution.',
  },
  {
    topic: 'event-loop',
    prompt: 'How do you access the currently running event loop inside an async function?',
    options: [
      'asyncio.new_event_loop()',
      'asyncio.get_running_loop()',
      'asyncio.current_thread()',
      'asyncio.root_loop()',
    ],
    correctIndex: 1,
    explanation:
      'asyncio.get_running_loop() is preferred in modern Python because it raises cleanly if no loop is active.',
  },
  {
    topic: 'event-loop',
    prompt: 'Why should async HTTP clients (like aiohttp/httpx.AsyncClient) be reused across requests?',
    options: [
      'To reuse TCP/TLS connections and avoid ephemeral port exhaustion',
      'Because Python forbids creating two clients in one file',
      'To automatically disable rate limits',
      'To skip JSON decoding',
    ],
    correctIndex: 0,
    explanation:
      'Session connection pooling dramatically lowers handshake latency and prevents socket exhaustion.',
  },
];

export const QUIZ_QUESTIONS: QuizQuestion[] = CURATED_QUESTIONS.map((q, idx) => ({
  num: idx + 1,
  ...q,
}));

export const SOURCE_CITATIONS: Record<string, SourceCitation> = {
  '1': {
    id: '1',
    badge: '[1] AsyncIO Lecture Notes · p. 14',
    title: 'AsyncIO Lecture Notes — Exception Propagation',
    meta: 'Week 2 · Section 3.2 · Page 14',
    excerpt:
      'By default, asyncio.gather(*aws, return_exceptions=False) immediately propagates the first raised exception to the awaiting caller. Remaining awaitables continue executing in the background unless explicitly cancelled or wrapped in asyncio.TaskGroup().',
    courseId: 'course-python-async',
  },
  '2': {
    id: '2',
    badge: '[2] Concurrency Lab · p. 3',
    title: 'Concurrency Lab — Structured Task Cancellation',
    meta: 'Lab 02 · Exercise 4 · Page 3',
    excerpt:
      'When two or more coroutines inside an async with asyncio.TaskGroup() block raise before cancellation finishes, Python collects them into an ExceptionGroup so callers can match individual failure types with except*.',
    courseId: 'course-python-async',
  },
  '3': {
    id: '3',
    badge: '[3] Blocking I/O Reference · p. 8',
    title: 'Blocking I/O Reference — Offloading Work',
    meta: 'Week 3 · Section 2.1 · Page 8',
    excerpt:
      'Calling asyncio.create_task(fn()) only schedules a coroutine on the current event loop thread. Synchronous blocking calls stall every task on that loop; use await asyncio.to_thread(fn) to offload I/O-bound work cleanly.',
    courseId: 'course-python-async',
  },
  '4': {
    id: '4',
    badge: '[4] Rate Limiting Guide · p. 6',
    title: 'Rate Limiting & Semaphores Guide',
    meta: 'Lab 04 · Appendix A · Page 6',
    excerpt:
      'Wrap outgoing async API calls inside async with asyncio.Semaphore(5): to bound concurrent in-flight requests and pair with jittered exponential backoff on HTTP 429 responses.',
    courseId: 'course-genai',
  },
};

export const INITIAL_CONVERSATIONS: TutorConversation[] = [
  {
    id: 'conv-1',
    title: 'gather() vs TaskGroup',
    metaDate: 'Just now',
    citationCount: 2,
    messages: [
      {
        id: 'm-1',
        role: 'user',
        timestamp: '2:14 PM',
        content:
          "Why didn't asyncio.gather() cancel the other tasks when my first coroutine raised ValueError?",
      },
      {
        id: 'm-2',
        role: 'assistant',
        timestamp: '2:14 PM',
        citations: ['1', '2'],
        content:
          "### How gather() handles exceptions\nBy default, `asyncio.gather()` runs with `return_exceptions=False`:\n- It propagates the first `ValueError` to the caller immediately.\n- Sibling tasks are **not cancelled** and continue running in the background.\n- Use `asyncio.TaskGroup` when you need structured cancellation on failure. [1] [2]",
      },
      {
        id: 'm-3',
        role: 'user',
        timestamp: '2:15 PM',
        content: 'How does TaskGroup handle multiple exceptions if two tasks fail together?',
      },
      {
        id: 'm-4',
        role: 'assistant',
        timestamp: '2:15 PM',
        citations: ['2'],
        content:
          'When multiple tasks inside an `async with asyncio.TaskGroup()` block raise errors before cancellation completes, Python bundles them into an `ExceptionGroup` so you can handle each failure type with `except*` without losing any error context. [2]',
      },
    ],
  },
  {
    id: 'conv-2',
    title: 'Offloading blocking I/O',
    metaDate: 'Dec 12',
    citationCount: 3,
    messages: [
      {
        id: 'm-20',
        role: 'user',
        timestamp: '4:02 PM',
        content: 'When should I use asyncio.to_thread() vs a ProcessPoolExecutor?',
      },
      {
        id: 'm-21',
        role: 'assistant',
        timestamp: '4:02 PM',
        citations: ['3'],
        content:
          '### Choosing the right executor\n- Use `await asyncio.to_thread(fn)` for **blocking I/O** (legacy file APIs, sync HTTP clients, `time.sleep()`), which releases the GIL while waiting. [3]\n- Use `ProcessPoolExecutor` via `loop.run_in_executor()` for **CPU-bound Python code** so work runs across OS cores without GIL contention.',
      },
    ],
  },
  {
    id: 'conv-3',
    title: 'Semaphore rate limits',
    metaDate: 'Dec 10',
    citationCount: 1,
    messages: [
      {
        id: 'm-30',
        role: 'user',
        timestamp: '11:20 AM',
        content: 'How do I bound concurrent LLM API calls with asyncio.Semaphore?',
      },
      {
        id: 'm-31',
        role: 'assistant',
        timestamp: '11:20 AM',
        citations: ['4'],
        content:
          '### Bounding concurrent calls\nCreate a shared `sem = asyncio.Semaphore(5)` and wrap every outgoing request in `async with sem:`. Pair this with jittered exponential backoff when the upstream API returns HTTP `429`. [4]',
      },
    ],
  },
  {
    id: 'conv-4',
    title: 'Event loop basics',
    metaDate: 'Dec 6',
    citationCount: 4,
    messages: [
      {
        id: 'm-40',
        role: 'user',
        timestamp: '9:45 AM',
        content: 'Why is await only valid inside an async def body?',
      },
      {
        id: 'm-41',
        role: 'assistant',
        timestamp: '9:45 AM',
        citations: ['1'],
        content:
          'Python compiles `async def` functions into suspendable coroutine objects. The `await` expression yields execution back to the event loop, which only exists inside a coroutine frame managed by a loop. [1]',
      },
    ],
  },
];

export const SUGGESTED_PROMPTS = [
  'When should I use asyncio.to_thread() vs a ProcessPoolExecutor?',
  'How do I bound concurrent LLM API calls with asyncio.Semaphore?',
  'Explain why asyncio.gather() leaves sibling tasks running on failure.',
];
