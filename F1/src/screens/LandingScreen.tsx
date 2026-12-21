import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Icon } from '../components/Icon';

export function LandingScreen() {
  const { navigate, session } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const scrollTo = (id: string) => {
    setMobileMenuOpen(false);
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface">
      {/* Public Navigation Header */}
      <header className="sticky top-0 z-30 bg-surface-container-lowest/95 backdrop-blur border-b border-outline-variant">
        <div className="max-w-[1280px] w-full mx-auto px-gutter-md md:px-gutter-lg py-gutter-sm md:py-gutter-md flex items-center justify-between gap-gutter-md">
          <button
            type="button"
            onClick={() => scrollTo('hero')}
            className="flex items-center gap-gutter-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded"
          >
            <span className="inline-flex items-center justify-center w-8 h-8 md:w-9 md:h-9 rounded bg-primary text-on-primary">
              <Icon name="school" className="text-title-md" />
            </span>
            <span className="font-headline text-headline-sm text-on-surface">
              Meridian Learn
            </span>
          </button>

          <nav aria-label="Public navigation" className="hidden md:flex items-center gap-gutter-lg">
            <button
              type="button"
              onClick={() => scrollTo('hero')}
              className="font-label text-label-lg text-on-surface-variant hover:text-primary"
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => scrollTo('features')}
              className="font-label text-label-lg text-on-surface-variant hover:text-primary"
            >
              Features
            </button>
            <button
              type="button"
              onClick={() => scrollTo('how-it-works')}
              className="font-label text-label-lg text-on-surface-variant hover:text-primary"
            >
              How It Works
            </button>
            <button
              type="button"
              onClick={() => scrollTo('teams')}
              className="font-label text-label-lg text-on-surface-variant hover:text-primary"
            >
              For Teams
            </button>
          </nav>

          {session?.isAuthenticated ? (
            <button
              type="button"
              onClick={() => navigate('dashboard')}
              className="px-gutter-md py-gutter-xs rounded bg-primary text-on-primary font-label text-label-md md:text-label-lg hover:bg-on-primary-container"
            >
              Go to Dashboard
            </button>
          ) : (
            <div className="flex items-center gap-gutter-xs md:gap-gutter-sm">
              <button
                type="button"
                onClick={() => navigate('login')}
                className="hidden sm:inline-flex px-gutter-md py-gutter-xs rounded border border-outline-variant bg-surface-container-lowest text-primary font-label text-label-lg hover:bg-surface-container-low"
              >
                Log In
              </button>
              <button
                type="button"
                onClick={() => navigate('signup')}
                className="px-gutter-sm sm:px-gutter-md py-1.5 sm:py-gutter-xs rounded bg-primary text-on-primary font-label text-label-sm sm:text-label-lg hover:bg-on-primary-container"
              >
                Get It Started
              </button>
              <button
                type="button"
                aria-label="Open menu"
                aria-expanded={mobileMenuOpen}
                onClick={() => setMobileMenuOpen((v) => !v)}
                className="md:hidden inline-flex items-center justify-center w-9 h-9 rounded border border-outline-variant text-on-surface"
              >
                <Icon name={mobileMenuOpen ? 'close' : 'menu'} className="text-title-md" />
              </button>
            </div>
          )}
        </div>

        {mobileMenuOpen && (
          <nav
            aria-label="Mobile navigation"
            className="md:hidden bg-surface-container-lowest border-t border-outline-variant px-gutter-md py-gutter-md flex flex-col gap-gutter-xs"
          >
            <button
              type="button"
              onClick={() => scrollTo('hero')}
              className="text-left py-1 font-label text-label-md text-on-surface"
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => scrollTo('features')}
              className="text-left py-1 font-label text-label-md text-on-surface-variant"
            >
              Features
            </button>
            <button
              type="button"
              onClick={() => scrollTo('how-it-works')}
              className="text-left py-1 font-label text-label-md text-on-surface-variant"
            >
              How It Works
            </button>
            <button
              type="button"
              onClick={() => scrollTo('teams')}
              className="text-left py-1 font-label text-label-md text-on-surface-variant"
            >
              For Teams
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                navigate('login');
              }}
              className="text-left py-1 font-label text-label-md text-on-surface-variant"
            >
              Log In
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                navigate('signup');
              }}
              className="text-left py-1 font-label text-label-md text-primary"
            >
              Get It Started
            </button>
          </nav>
        )}
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section
          id="hero"
          className="max-w-[1280px] w-full mx-auto px-gutter-md md:px-gutter-lg py-gutter-xl md:py-section grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center"
        >
          <div className="lg:col-span-6 flex flex-col gap-gutter-md">
            <span className="self-start inline-flex items-center gap-gutter-xs rounded-full bg-primary-container text-on-primary-container px-gutter-sm py-1 font-label text-label-sm">
              <Icon name="auto_awesome" className="text-label-md" />
              <span>AI-Powered Learning Platform</span>
            </span>
            <h1 className="font-headline text-display-lg-mobile md:text-display-lg text-on-surface text-balance">
              Transform learning materials into smarter learning experiences.
            </h1>
            <p className="font-body text-body-md md:text-body-lg text-on-surface-variant text-pretty max-w-xl">
              Create AI-powered quizzes, learn with an intelligent tutor and manage your entire
              training team in one workspace.
            </p>
            <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-gutter-sm pt-gutter-xs">
              <button
                type="button"
                onClick={() => navigate('login')}
                className="inline-flex items-center justify-center rounded border border-outline-variant bg-surface-container-lowest text-primary px-gutter-lg py-gutter-sm font-label text-label-lg hover:bg-surface-container-low"
              >
                <span>Log In</span>
              </button>
              <button
                type="button"
                onClick={() => navigate('signup')}
                className="inline-flex items-center justify-center gap-gutter-xs rounded bg-primary text-on-primary px-gutter-lg py-gutter-sm font-label text-label-lg hover:bg-on-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
              >
                <span>Get It Started</span>
                <Icon name="arrow_forward" className="text-title-md" />
              </button>
            </div>
            <p className="font-label text-label-sm md:text-label-md text-on-surface-variant text-center sm:text-left">
              Built for Admins, Trainers and Learners.
            </p>
          </div>

          {/* Right Column: Realistic UI Preview */}
          <div className="lg:col-span-6">
            <div className="bg-surface-container-lowest border border-outline-variant rounded-md shadow-sm p-gutter-md md:p-gutter-lg flex flex-col gap-gutter-md">
              <div className="flex items-center justify-between gap-gutter-sm pb-gutter-sm border-b border-outline-variant">
                <span className="font-label text-label-md text-on-surface">
                  Generative AI Training — Preview
                </span>
                <span className="inline-flex items-center rounded-full bg-surface-container-low border border-outline-variant px-gutter-sm py-0.5 font-label text-label-sm text-on-surface-variant">
                  Illustrative Preview
                </span>
              </div>

              <div className="rounded bg-surface-container-low border border-outline-variant p-gutter-sm flex items-center justify-between gap-gutter-sm">
                <div className="flex items-center gap-gutter-sm min-w-0">
                  <span className="inline-flex items-center justify-center w-8 h-8 rounded bg-primary-container text-primary shrink-0">
                    <Icon name="description" className="text-title-md" />
                  </span>
                  <div className="min-w-0">
                    <p className="font-label text-label-md text-on-surface truncate">
                      rag_architecture_guide.pdf
                    </p>
                    <p className="font-body text-body-sm text-on-surface-variant">
                      38 chunks indexed
                    </p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-success-container text-on-success-container px-gutter-sm py-0.5 font-label text-label-sm shrink-0">
                  <Icon name="check_circle" className="text-label-md" />
                  <span>Processed</span>
                </span>
              </div>

              <div className="rounded border border-outline-variant p-gutter-md flex flex-col gap-gutter-xs">
                <div className="flex items-center justify-between">
                  <span className="font-label text-label-sm text-primary uppercase tracking-wider">
                    AI Quiz Generator
                  </span>
                  <span className="font-mono text-mono-sm text-on-surface-variant">Sample MCQ</span>
                </div>
                <p className="font-label text-label-md text-on-surface">
                  Why does hybrid search combine dense vectors with BM25?
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-xs pt-1 text-body-sm">
                  <div className="rounded border border-primary bg-primary-container/40 px-gutter-sm py-1 text-on-surface font-medium">
                    A. Balances semantic + exact match
                  </div>
                  <div className="rounded border border-outline-variant bg-surface px-gutter-sm py-1 text-on-surface-variant">
                    B. Reduces token size only
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-sm">
                <div className="sm:col-span-2 rounded border border-outline-variant bg-surface p-gutter-sm flex flex-col gap-gutter-xs">
                  <div className="flex items-center gap-1 text-secondary font-label text-label-sm">
                    <Icon name="auto_awesome" className="text-label-md" />
                    <span>AI Tutor Citation</span>
                  </div>
                  <p className="font-body text-body-sm text-on-surface">
                    Chunk overlap preserves boundary context across retrieved passages.
                  </p>
                  <span className="font-mono text-mono-sm text-primary">
                    Source: rag_architecture_guide.pdf · p. 14
                  </span>
                </div>
                <div className="rounded border border-outline-variant bg-surface-container-low p-gutter-sm flex flex-col justify-between">
                  <span className="font-label text-label-sm text-on-surface-variant">
                    Sample Quiz Score
                  </span>
                  <p className="font-headline text-headline-lg text-primary tabular-nums">88%</p>
                  <span className="font-body text-body-sm text-success">Completed</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section
          id="features"
          className="bg-surface-container-lowest border-y border-outline-variant py-gutter-xl md:py-section"
        >
          <div className="max-w-[1280px] w-full mx-auto px-gutter-md md:px-gutter-lg flex flex-col gap-gutter-xl">
            <header className="flex flex-col gap-gutter-xs max-w-2xl">
              <h2 className="font-headline text-headline-md md:text-headline-lg text-on-surface">
                Everything your learning team needs.
              </h2>
              <p className="font-body text-body-md md:text-body-lg text-on-surface-variant">
                Create, manage and deliver intelligent learning experiences from one connected
                platform.
              </p>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-md items-stretch">
              {[
                {
                  icon: 'upload_file',
                  accent: 'bg-primary-container text-primary',
                  title: 'Smart Material Upload',
                  desc: 'Upload learning documents and turn them into searchable course content.',
                },
                {
                  icon: 'auto_awesome',
                  accent: 'bg-secondary-container text-secondary',
                  title: 'AI Quiz Generation',
                  desc: 'Generate course-based questions, review them and publish assessments.',
                },
                {
                  icon: 'chat',
                  accent: 'bg-primary-container text-primary',
                  title: 'Intelligent AI Tutor',
                  desc: 'Ask questions about course materials and receive answers supported by source citations.',
                },
                {
                  icon: 'bar_chart',
                  accent: 'bg-secondary-container text-secondary',
                  title: 'Performance Analytics',
                  desc: 'Understand learner scores, assessment results and areas for improvement.',
                },
                {
                  icon: 'group',
                  accent: 'bg-primary-container text-primary',
                  title: 'Team Management',
                  desc: 'Manage organisation members, assign roles and invite Trainers and Learners.',
                  badge: 'Active',
                },
                {
                  icon: 'assignment',
                  accent: 'bg-secondary-container text-secondary',
                  title: 'AI Assignments',
                  desc: 'Create assignments, collect learner submissions and review progress.',
                  badge: 'Workspace',
                },
              ].map((feat) => (
                <article
                  key={feat.title}
                  className="bg-surface border border-outline-variant rounded-md p-gutter-md md:p-gutter-lg flex flex-col gap-gutter-sm"
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`inline-flex items-center justify-center w-10 h-10 rounded ${feat.accent}`}
                    >
                      <Icon name={feat.icon} className="text-title-md" />
                    </span>
                    {feat.badge && (
                      <span className="rounded-full bg-surface-container-low border border-outline-variant px-gutter-sm py-0.5 font-label text-label-sm text-on-surface-variant">
                        {feat.badge}
                      </span>
                    )}
                  </div>
                  <h3 className="font-title text-title-md text-on-surface">{feat.title}</h3>
                  <p className="font-body text-body-md text-on-surface-variant">{feat.desc}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Teams & Role-Based Section */}
        <section
          id="teams"
          className="max-w-[1280px] w-full mx-auto px-gutter-md md:px-gutter-lg py-gutter-xl md:py-section flex flex-col gap-gutter-xl"
        >
          <header className="flex flex-col gap-gutter-xs max-w-2xl">
            <h2 className="font-headline text-headline-md md:text-headline-lg text-on-surface">
              One platform. Three powerful experiences.
            </h2>
            <p className="font-body text-body-md md:text-body-lg text-on-surface-variant">
              Purpose-built tools for every member of your learning organisation.
            </p>
          </header>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-gutter-md items-stretch">
            {/* Admin Card */}
            <article className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-lg">
              <div className="flex flex-col gap-gutter-md">
                <div className="flex items-center gap-gutter-sm">
                  <span className="inline-flex items-center justify-center w-10 h-10 rounded bg-primary-container text-primary">
                    <Icon name="admin_panel_settings" className="text-title-md" />
                  </span>
                  <div>
                    <h3 className="font-headline text-headline-sm text-on-surface">For Admins</h3>
                    <p className="font-body text-body-sm text-on-surface-variant">
                      Manage your organisation.
                    </p>
                  </div>
                </div>
                <ul className="flex flex-col gap-gutter-xs text-body-md text-on-surface">
                  {[
                    'Manage organisation members.',
                    'Assign membership roles.',
                    'Invite Trainers and Learners.',
                    'Create and manage courses.',
                    'Access organisation-level management tools.',
                  ].map((item) => (
                    <li key={item} className="flex items-center gap-gutter-xs">
                      <Icon name="check" className="text-title-md text-primary shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <button
                type="button"
                onClick={() => navigate('login')}
                className="w-full inline-flex items-center justify-center rounded border border-outline-variant bg-surface-container-lowest text-primary px-gutter-md py-gutter-sm font-label text-label-lg hover:bg-surface-container-low"
              >
                Admin Login
              </button>
            </article>

            {/* Trainer Card */}
            <article className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-lg">
              <div className="flex flex-col gap-gutter-md">
                <div className="flex items-center gap-gutter-sm">
                  <span className="inline-flex items-center justify-center w-10 h-10 rounded bg-secondary-container text-secondary">
                    <Icon name="school" className="text-title-md" />
                  </span>
                  <div>
                    <h3 className="font-headline text-headline-sm text-on-surface">For Trainers</h3>
                    <p className="font-body text-body-sm text-on-surface-variant">
                      Create better learning experiences.
                    </p>
                  </div>
                </div>
                <ul className="flex flex-col gap-gutter-xs text-body-md text-on-surface">
                  {[
                    'Create and manage courses.',
                    'Upload learning materials.',
                    'Organise course topics.',
                    'Generate, review and publish quizzes.',
                    'Create assignments for cohorts.',
                    'Analyse learner performance.',
                  ].map((item) => (
                    <li key={item} className="flex items-center gap-gutter-xs">
                      <Icon name="check" className="text-title-md text-secondary shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <button
                type="button"
                onClick={() => navigate('login')}
                className="w-full inline-flex items-center justify-center rounded border border-outline-variant bg-surface-container-lowest text-primary px-gutter-md py-gutter-sm font-label text-label-lg hover:bg-surface-container-low"
              >
                Trainer Login
              </button>
            </article>

            {/* Learner Card */}
            <article className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-lg">
              <div className="flex flex-col gap-gutter-md">
                <div className="flex items-center gap-gutter-sm">
                  <span className="inline-flex items-center justify-center w-10 h-10 rounded bg-primary-container text-primary">
                    <Icon name="person" className="text-title-md" />
                  </span>
                  <div>
                    <h3 className="font-headline text-headline-sm text-on-surface">For Learners</h3>
                    <p className="font-body text-body-sm text-on-surface-variant">
                      Learn smarter with AI.
                    </p>
                  </div>
                </div>
                <ul className="flex flex-col gap-gutter-xs text-body-md text-on-surface">
                  {[
                    'Access enrolled courses.',
                    'Take interactive quizzes.',
                    'Ask questions using the AI Tutor.',
                    'Receive quiz results and explanations.',
                    'Submit course assignments.',
                    'Track learning progress.',
                  ].map((item) => (
                    <li key={item} className="flex items-center gap-gutter-xs">
                      <Icon name="check" className="text-title-md text-primary shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <button
                type="button"
                onClick={() => navigate('login')}
                className="w-full inline-flex items-center justify-center rounded border border-outline-variant bg-surface-container-lowest text-primary px-gutter-md py-gutter-sm font-label text-label-lg hover:bg-surface-container-low"
              >
                Learner Login
              </button>
            </article>
          </div>
        </section>

        {/* How It Works */}
        <section
          id="how-it-works"
          className="bg-surface-container-lowest border-y border-outline-variant py-gutter-xl md:py-section"
        >
          <div className="max-w-[1280px] w-full mx-auto px-gutter-md md:px-gutter-lg flex flex-col gap-gutter-xl">
            <h2 className="font-headline text-headline-md md:text-headline-lg text-on-surface">
              From learning material to learning outcomes.
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-md">
              {[
                { num: '01', tone: 'text-primary', title: 'Build Your Team', desc: 'Invite Trainers and Learners to join your organisation.' },
                { num: '02', tone: 'text-primary', title: 'Upload Materials', desc: 'Create courses and upload learning documents.' },
                { num: '03', tone: 'text-secondary', title: 'Generate Assessments', desc: 'Generate AI-powered quizzes, review questions and publish assessments.' },
                { num: '04', tone: 'text-secondary', title: 'Learn and Interact', desc: 'Take quizzes and ask the AI Tutor questions about course materials.' },
                { num: '05', tone: 'text-secondary', title: 'Measure Performance', desc: 'Review assessment results and identify learning gaps.' },
              ].map((step) => (
                <div
                  key={step.num}
                  className="rounded-md border border-outline-variant bg-surface p-gutter-lg flex flex-col gap-gutter-xs"
                >
                  <span className={`font-mono text-mono-md ${step.tone}`}>{step.num}</span>
                  <h3 className="font-title text-title-md text-on-surface">{step.title}</h3>
                  <p className="font-body text-body-sm text-on-surface-variant">{step.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* AI Tutor Showcase */}
        <section className="max-w-[1280px] w-full mx-auto px-gutter-md md:px-gutter-lg py-gutter-xl md:py-section grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
          <div className="lg:col-span-5 flex flex-col gap-gutter-md">
            <h2 className="font-headline text-headline-md md:text-headline-lg text-on-surface">
              Your course material. Your intelligent tutor.
            </h2>
            <p className="font-body text-body-md md:text-body-lg text-on-surface-variant">
              Help learners understand course content with contextual AI responses and source-backed
              explanations.
            </p>
            <span className="self-start rounded-full bg-surface-container-low border border-outline-variant px-gutter-sm py-1 font-label text-label-sm text-on-surface-variant">
              Illustrative preview only
            </span>
          </div>

          <div className="lg:col-span-7 bg-surface-container-lowest border border-outline-variant rounded-md shadow-sm p-gutter-md md:p-gutter-lg flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between pb-gutter-sm border-b border-outline-variant">
              <div className="flex items-center gap-gutter-sm">
                <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-secondary-container text-secondary">
                  <Icon name="auto_awesome" className="text-title-md" />
                </span>
                <span className="font-title text-title-md text-on-surface">
                  AI Tutor · RAG &amp; LLM Applications
                </span>
              </div>
              <span className="font-label text-label-sm text-on-surface-variant">
                Read-only Preview
              </span>
            </div>

            <div className="flex flex-col gap-gutter-sm">
              <div className="self-end max-w-lg rounded-md bg-primary text-on-primary px-gutter-md py-gutter-sm font-body text-body-md">
                What is the difference between keyword search and semantic search?
              </div>
              <div className="self-start max-w-xl rounded-md bg-surface-container-low border border-outline-variant px-gutter-md py-gutter-sm flex flex-col gap-gutter-xs">
                <p className="font-body text-body-md text-on-surface">
                  Keyword search matches specific words in a document, while semantic search finds
                  relevant content based on meaning. Hybrid retrieval combines both approaches.
                </p>
                <span className="inline-flex items-center gap-1 font-mono text-mono-sm text-primary">
                  <Icon name="description" className="text-label-md" />
                  <span>retrieval_foundations.pdf · p. 6</span>
                </span>
              </div>
            </div>

            <div className="pt-gutter-sm border-t border-outline-variant flex items-center justify-between gap-gutter-sm">
              <input
                type="text"
                readOnly
                value="Log in to continue asking questions..."
                aria-label="Read-only tutor preview input"
                className="flex-1 rounded border border-outline-variant bg-surface-container-low text-on-surface-variant px-gutter-md py-gutter-xs font-body text-body-sm"
              />
              <button
                type="button"
                onClick={() => navigate('login')}
                className="px-gutter-md py-gutter-xs rounded bg-primary text-on-primary font-label text-label-md hover:bg-on-primary-container"
              >
                Log In
              </button>
            </div>
          </div>
        </section>

        {/* Security and Invitation Guidance */}
        <section className="bg-surface-container-lowest border-y border-outline-variant py-gutter-xl md:py-section">
          <div className="max-w-[1280px] w-full mx-auto px-gutter-md md:px-gutter-lg flex flex-col gap-gutter-xl">
            <h2 className="font-headline text-headline-md md:text-headline-lg text-on-surface">
              Designed for organised and secure learning.
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
              <article className="rounded-md border border-outline-variant bg-surface p-gutter-lg flex flex-col gap-gutter-xs">
                <Icon name="apartment" className="text-headline-md text-primary" />
                <h3 className="font-title text-title-md text-on-surface">
                  Organisation Workspaces
                </h3>
                <p className="font-body text-body-sm text-on-surface-variant">
                  Keep courses, members and learning materials within your organisation.
                </p>
              </article>
              <article className="rounded-md border border-outline-variant bg-surface p-gutter-lg flex flex-col gap-gutter-xs">
                <Icon name="shield" className="text-headline-md text-secondary" />
                <h3 className="font-title text-title-md text-on-surface">Role-Based Access</h3>
                <p className="font-body text-body-sm text-on-surface-variant">
                  Provide appropriate permissions for Admins, Trainers and Learners.
                </p>
              </article>
              <article className="rounded-md border border-outline-variant bg-surface p-gutter-lg flex flex-col gap-gutter-xs">
                <Icon name="description" className="text-headline-md text-primary" />
                <h3 className="font-title text-title-md text-on-surface">Grounded AI</h3>
                <p className="font-body text-body-sm text-on-surface-variant">
                  Receive AI Tutor responses based on course materials with source citations.
                </p>
              </article>
            </div>

            <div className="rounded-md border border-outline-variant bg-surface-container-low p-gutter-md flex flex-wrap items-center justify-between gap-gutter-sm">
              <div className="flex items-center gap-gutter-sm">
                <Icon name="mail" className="text-title-md text-primary" />
                <div>
                  <p className="font-title text-title-md text-on-surface">
                    Already invited to a learning team?
                  </p>
                  <p className="font-body text-body-sm text-on-surface-variant">
                    Open the invitation link shared by your organisation Admin to set up your
                    account.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => navigate('accept-invite', { inviteToken: 'ravi-learner-2026' })}
                className="px-gutter-md py-gutter-xs rounded border border-outline-variant bg-surface-container-lowest text-primary font-label text-label-md hover:bg-primary-container/40"
              >
                Open Sample Invite
              </button>
            </div>
          </div>
        </section>

        {/* Final CTA */}
        <section className="max-w-[1280px] w-full mx-auto px-gutter-md md:px-gutter-lg py-gutter-xl md:py-section">
          <div className="rounded-md bg-primary text-on-primary p-gutter-lg md:p-gutter-xl flex flex-col items-center text-center gap-gutter-md">
            <h2 className="font-headline text-headline-md md:text-headline-lg text-on-primary">
              Ready to transform your team&apos;s learning?
            </h2>
            <p className="font-body text-body-md md:text-body-lg text-on-primary/90 max-w-2xl">
              Bring your courses, assessments and AI-powered learning tools together in one
              workspace.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-gutter-sm pt-gutter-xs">
              <button
                type="button"
                onClick={() => navigate('login')}
                className="px-gutter-lg py-gutter-sm rounded bg-pure-white text-primary font-label text-label-lg hover:bg-primary-container"
              >
                Log In
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-surface-container-lowest border-t border-outline-variant py-gutter-xl">
        <div className="max-w-[1280px] w-full mx-auto px-gutter-md md:px-gutter-lg flex flex-wrap items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-sm">
            <span className="inline-flex items-center justify-center w-8 h-8 rounded bg-primary text-on-primary">
              <Icon name="school" className="text-title-md" />
            </span>
            <div>
              <span className="font-headline text-headline-sm text-on-surface block">
                Meridian Learn
              </span>
              <span className="font-body text-body-sm text-on-surface-variant">
                AI-powered Learning &amp; Quiz Platform
              </span>
            </div>
          </div>

          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap items-center gap-gutter-md font-label text-label-md text-on-surface-variant"
          >
            <button type="button" onClick={() => scrollTo('hero')} className="hover:text-primary">
              Home
            </button>
            <button
              type="button"
              onClick={() => scrollTo('features')}
              className="hover:text-primary"
            >
              Features
            </button>
            <button
              type="button"
              onClick={() => scrollTo('how-it-works')}
              className="hover:text-primary"
            >
              How It Works
            </button>
            <button type="button" onClick={() => scrollTo('teams')} className="hover:text-primary">
              For Teams
            </button>
            <button type="button" onClick={() => navigate('login')} className="hover:text-primary">
              Log In
            </button>
          </nav>

          <p className="font-body text-body-sm text-on-surface-variant">© 2026 Meridian Learn</p>
        </div>
      </footer>
    </div>
  );
}
