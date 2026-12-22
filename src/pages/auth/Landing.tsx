import { Link } from 'react-router-dom';
import { Icon } from '@/components/common/Icon';

const FEATURES = [
  {
    icon: 'quiz',
    title: 'AI Quiz Studio',
    desc: 'Generate, review, edit, and publish curriculum-grounded assessments in seconds.',
  },
  {
    icon: 'auto_awesome',
    title: 'Grounded AI Tutor',
    desc: 'Learners chat directly with indexed course documents and receive cited explanations.',
  },
  {
    icon: 'assignment',
    title: 'Assignments & Grading',
    desc: 'Streamline submissions, rubric scoring, AI-assisted feedback drafts, and grade publishing.',
  },
  {
    icon: 'insights',
    title: 'Role-Based Analytics',
    desc: 'Dedicated dashboards for Admins, Trainers, and Learners tracking progress and mastery.',
  },
];

export function Landing() {
  return (
    <div className="min-h-screen bg-surface text-on-surface flex flex-col">
      <header className="sticky top-0 z-30 bg-surface-container-lowest/90 backdrop-blur border-b border-outline-variant">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <Link to="/welcome" className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded bg-primary text-on-primary flex items-center justify-center">
              <Icon name="school" className="text-[20px]" />
            </span>
            <span className="font-headline text-headline-sm text-on-surface">Meridian Learn</span>
          </Link>

          <nav className="hidden md:flex items-center gap-6 font-label text-label-md text-on-surface-variant">
            <a href="#features" className="hover:text-primary">Platform</a>
            <a href="#roles" className="hover:text-primary">Roles</a>
            <Link to="/invite/inv-demo-learner-2026" className="hover:text-primary">Accept Invite</Link>
          </nav>

          <div className="flex items-center gap-2.5">
            <Link
              to="/login"
              className="px-4 py-2 rounded border border-outline-variant bg-surface-container-lowest font-label text-label-md text-on-surface hover:border-primary hover:text-primary"
            >
              Log in
            </Link>
            <Link
              to="/signup"
              className="px-4 py-2 rounded bg-primary text-on-primary font-label text-label-md hover:bg-on-primary-container"
            >
              Get started
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        <section className="signup-bg-design border-b border-outline-variant">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 flex flex-col gap-6 meridian-enter">
              <span className="inline-flex items-center gap-2 self-start px-3 py-1 rounded-full bg-secondary-container text-on-secondary-container font-label text-label-sm">
                <Icon name="auto_awesome" className="text-[16px]" />
                AI-Powered Learning &amp; Quiz Platform
              </span>
              <h1 className="font-display text-display-lg-mobile md:text-display-lg text-on-surface text-balance">
                Train faster, assess deeper, and guide every learner with grounded AI.
              </h1>
              <p className="font-body text-body-lg text-on-surface-variant max-w-2xl text-pretty">
                Meridian Learn unifies organisation administration, trainer quiz authoring, assignment grading, and a citation-backed AI Tutor in one calm, focused workspace.
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  to="/login"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded bg-primary text-on-primary font-label text-label-lg hover:bg-on-primary-container shadow-sm"
                >
                  <span>Sign in to workspace</span>
                  <Icon name="arrow_forward" className="text-[18px]" />
                </Link>
                <Link
                  to="/signup"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded border border-outline-variant bg-surface-container-lowest text-on-surface font-label text-label-lg hover:border-primary hover:text-primary"
                >
                  Create workspace account
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="bg-surface-container-lowest border border-outline-variant rounded-lg p-6 shadow-md flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <span className="font-label text-label-md text-on-surface-variant">Live Cohort Snapshot</span>
                  <span className="px-2 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-[11px]">
                    94.2% Faithful
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-md bg-surface-container-low p-4">
                    <p className="font-display text-headline-lg text-primary tabular-nums">6</p>
                    <p className="font-body text-body-sm text-on-surface-variant">Active Courses</p>
                  </div>
                  <div className="rounded-md bg-surface-container-low p-4">
                    <p className="font-display text-headline-lg text-secondary tabular-nums">86%</p>
                    <p className="font-body text-body-sm text-on-surface-variant">Cohort Quiz Avg</p>
                  </div>
                  <div className="rounded-md bg-surface-container-low p-4">
                    <p className="font-display text-headline-lg text-on-surface tabular-nums">128+</p>
                    <p className="font-body text-body-sm text-on-surface-variant">Active Learners</p>
                  </div>
                  <div className="rounded-md bg-surface-container-low p-4">
                    <p className="font-display text-headline-lg text-success tabular-nums">1.4s</p>
                    <p className="font-body text-body-sm text-on-surface-variant">Mean AI Latency</p>
                  </div>
                </div>
                <p className="font-body text-body-sm text-on-surface-variant">
                  Frontend demonstration using shared mock data persisted locally in your browser.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section id="features" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="mb-10">
            <h2 className="font-headline text-headline-lg text-on-surface">Everything in one unified platform</h2>
            <p className="font-body text-body-md text-on-surface-variant mt-1">
              Designed with Google Stitch tokens for clarity, speed, and accessibility.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {FEATURES.map((f) => (
              <article
                key={f.title}
                className="meridian-card-hover bg-surface-container-lowest border border-outline-variant rounded-md p-6 flex flex-col gap-3"
              >
                <span className="w-10 h-10 rounded bg-primary-container text-on-primary-container flex items-center justify-center">
                  <Icon name={f.icon} className="text-[22px]" />
                </span>
                <h3 className="font-title text-title-md text-on-surface">{f.title}</h3>
                <p className="font-body text-body-md text-on-surface-variant">{f.desc}</p>
              </article>
            ))}
          </div>
        </section>

        <section id="roles" className="bg-surface-container-low/50 border-t border-outline-variant py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { role: 'Admin', name: 'Sana Tiwari', icon: 'admin_panel_settings', desc: 'Manage courses, team members, invitations, analytics, and AI usage budgets.' },
              { role: 'Trainer', name: 'Rohan Mehta', icon: 'co_present', desc: 'Upload materials, generate quizzes, grade submissions, and inspect AI quality runs.' },
              { role: 'Learner', name: 'Asha Kulkarni', icon: 'school', desc: 'Complete lessons, take quizzes, submit assignments, track weak topics, and chat with AI Tutor.' },
            ].map((item) => (
              <article key={item.role} className="bg-surface-container-lowest border border-outline-variant rounded-md p-6 flex flex-col gap-3">
                <div className="flex items-center gap-2.5">
                  <span className="w-9 h-9 rounded bg-secondary-container text-on-secondary-container flex items-center justify-center">
                    <Icon name={item.icon} className="text-[20px]" />
                  </span>
                  <h3 className="font-title text-title-md text-on-surface">{item.role} Portal</h3>
                </div>
                <p className="font-body text-body-sm text-on-surface-variant flex-1">{item.desc}</p>
                <Link to="/login" className="font-label text-label-md text-primary hover:underline inline-flex items-center gap-1">
                  Try as {item.role} <Icon name="arrow_forward" className="text-[16px]" />
                </Link>
              </article>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-outline-variant bg-surface-container-lowest">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-5 flex flex-col gap-3">
              <Link to="/welcome" className="inline-flex items-center gap-2.5 self-start">
                <span className="w-9 h-9 rounded bg-primary text-on-primary flex items-center justify-center">
                  <Icon name="school" className="text-[20px]" />
                </span>
                <span className="font-headline text-headline-sm text-on-surface">Meridian Learn</span>
              </Link>
              <p className="font-body text-body-sm text-on-surface-variant max-w-sm">
                Unified AI learning and quiz platform for organisation admins, trainers, and learners—built around grounded, citation-backed AI.
              </p>
            </div>

            <div className="lg:col-span-2 flex flex-col gap-3">
              <h3 className="font-label text-label-md text-on-surface">Platform</h3>
              <ul className="flex flex-col gap-2 font-body text-body-sm text-on-surface-variant">
                <li><a href="#features" className="hover:text-primary">Features</a></li>
                <li><a href="#roles" className="hover:text-primary">Roles</a></li>
                <li><Link to="/invite/inv-demo-learner-2026" className="hover:text-primary">Accept Invite</Link></li>
              </ul>
            </div>

            <div className="lg:col-span-2 flex flex-col gap-3">
              <h3 className="font-label text-label-md text-on-surface">Portals</h3>
              <ul className="flex flex-col gap-2 font-body text-body-sm text-on-surface-variant">
                <li><Link to="/login" className="hover:text-primary">Admin Portal</Link></li>
                <li><Link to="/login" className="hover:text-primary">Trainer Portal</Link></li>
                <li><Link to="/login" className="hover:text-primary">Learner Portal</Link></li>
              </ul>
            </div>

            <div className="lg:col-span-3 flex flex-col gap-3">
              <h3 className="font-label text-label-md text-on-surface">Get Started</h3>
              <ul className="flex flex-col gap-2 font-body text-body-sm text-on-surface-variant">
                <li><Link to="/login" className="hover:text-primary">Log in to workspace</Link></li>
                <li><Link to="/signup" className="hover:text-primary">Create workspace account</Link></li>
                <li><a href="#" className="hover:text-primary">Back to top</a></li>
              </ul>
            </div>
          </div>

          <div className="mt-10 pt-6 border-t border-outline-variant flex flex-col sm:flex-row items-center justify-between gap-3 font-body text-body-sm text-on-surface-variant">
            <p>&copy; {new Date().getFullYear()} Meridian Learn. All rights reserved.</p>
            <p>Unified AI Learning &amp; Quiz Platform</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
