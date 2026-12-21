import React, { useState } from 'react';
import { WorkspaceShell } from '../components/WorkspaceShell';
import { Icon } from '../components/Icon';
import { useApp } from '../context/AppContext';
import { Quiz, UserRole } from '../types';
import { QuizPlayerModal } from '../components/QuizPlayerModal';
import { GenerateQuizModal } from '../components/GenerateQuizModal';

export function TeamMembersScreen() {
  const { data, navigate, updateMemberRole } = useApp();

  return (
    <WorkspaceShell breadcrumbs={[{ label: 'Workspace' }, { label: 'Team Members' }]}>
      <section className="flex flex-wrap items-center justify-between gap-gutter-md">
        <div>
          <h1 className="font-headline text-headline-lg text-on-surface">Team Members</h1>
          <p className="font-body text-body-md text-on-surface-variant">
            Manage organisation members and role permissions.
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('invitations')}
          className="inline-flex items-center gap-gutter-xs rounded bg-primary text-on-primary px-gutter-md py-gutter-sm font-label text-label-lg hover:bg-on-primary-container"
        >
          <Icon name="person_add" className="text-title-md" />
          <span>Invite Member</span>
        </button>
      </section>

      <section className="bg-surface-container-lowest border border-outline-variant rounded-md shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] text-left border-collapse">
            <thead>
              <tr className="bg-surface-container-low border-b border-outline-variant">
                <th className="px-gutter-lg py-gutter-sm font-label text-label-md text-on-surface-variant">
                  Member
                </th>
                <th className="px-gutter-md py-gutter-sm font-label text-label-md text-on-surface-variant">
                  Email
                </th>
                <th className="px-gutter-md py-gutter-sm font-label text-label-md text-on-surface-variant">
                  Role
                </th>
                <th className="px-gutter-md py-gutter-sm font-label text-label-md text-on-surface-variant">
                  Status
                </th>
                <th className="px-gutter-lg py-gutter-sm font-label text-label-md text-on-surface-variant text-right">
                  Joined
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {data.members.map((m) => (
                <tr key={m.id} className="hover:bg-surface-container-low/40">
                  <td className="px-gutter-lg py-gutter-md">
                    <div className="flex items-center gap-gutter-sm">
                      <span className="w-9 h-9 rounded-full bg-primary text-on-primary flex items-center justify-center font-label text-label-sm shrink-0">
                        {m.initials}
                      </span>
                      <span className="font-title text-title-md text-on-surface">{m.name}</span>
                    </div>
                  </td>
                  <td className="px-gutter-md py-gutter-md font-body text-body-sm text-on-surface-variant">
                    {m.email}
                  </td>
                  <td className="px-gutter-md py-gutter-md">
                    <select
                      aria-label={`Role for ${m.name}`}
                      value={m.role}
                      onChange={(e) => updateMemberRole(m.id, e.target.value as UserRole)}
                      className="rounded border border-outline-variant bg-surface px-gutter-sm py-1 font-label text-label-sm focus:border-primary focus:outline-none"
                    >
                      <option value="admin">Admin</option>
                      <option value="trainer">Trainer</option>
                      <option value="learner">Learner</option>
                    </select>
                  </td>
                  <td className="px-gutter-md py-gutter-md">
                    <span className="inline-flex items-center rounded-full bg-success-container text-on-success-container px-gutter-sm py-0.5 font-label text-label-sm">
                      {m.status}
                    </span>
                  </td>
                  <td className="px-gutter-lg py-gutter-md font-mono text-mono-sm text-on-surface-variant text-right">
                    {m.joinedAt}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </WorkspaceShell>
  );
}

export function QuizzesHubScreen() {
  const { data, currentUser, toggleQuizStatus, navigate } = useApp();
  const isStaff = (currentUser?.role ?? 'admin') !== 'learner';
  const [activeQuiz, setActiveQuiz] = useState<Quiz | null>(null);
  const [genOpen, setGenOpen] = useState(false);

  const visible = isStaff
    ? data.quizzes
    : data.quizzes.filter((q) => q.status === 'Published');

  return (
    <WorkspaceShell breadcrumbs={[{ label: 'Workspace' }, { label: 'Quizzes' }]}>
      <section className="flex flex-wrap items-center justify-between gap-gutter-md">
        <div>
          <h1 className="font-headline text-headline-lg text-on-surface">Quizzes</h1>
          <p className="font-body text-body-md text-on-surface-variant">
            Browse assessments across all courses, review drafts, or generate new MCQs with AI.
          </p>
        </div>
        {isStaff && data.courses[0] && (
          <button
            type="button"
            onClick={() => setGenOpen(true)}
            className="inline-flex items-center gap-gutter-xs rounded bg-secondary text-on-secondary px-gutter-md py-gutter-sm font-label text-label-lg hover:bg-on-secondary-container"
          >
            <Icon name="auto_awesome" className="text-title-md" />
            <span>Generate AI Quiz</span>
          </button>
        )}
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
        {visible.map((q) => {
          const course = data.courses.find((c) => c.id === q.courseId);
          return (
            <article
              key={q.id}
              className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-md"
            >
              <div className="flex flex-col gap-gutter-xs">
                <div className="flex flex-wrap items-center justify-between gap-gutter-xs">
                  <button
                    type="button"
                    onClick={() => navigate('course-detail', { courseId: q.courseId })}
                    className="font-label text-label-sm text-primary hover:underline"
                  >
                    {course?.title ?? 'Course'}
                  </button>
                  <span
                    className={`rounded-full px-gutter-sm py-0.5 font-label text-label-sm ${
                      q.status === 'Published'
                        ? 'bg-success-container text-on-success-container'
                        : 'bg-secondary-container text-on-secondary-container'
                    }`}
                  >
                    {q.status}
                  </span>
                </div>
                <h2 className="font-headline text-headline-sm text-on-surface">{q.title}</h2>
                <p className="font-body text-body-sm text-on-surface-variant">
                  {q.difficulty} · {q.questions.length} questions · {q.timeLimitMin} min · Due {q.dueDate}
                </p>
              </div>
              <div className="flex items-center justify-between gap-gutter-sm pt-gutter-sm border-t border-outline-variant">
                <button
                  type="button"
                  onClick={() => setActiveQuiz(q)}
                  className="px-gutter-md py-gutter-xs rounded bg-primary text-on-primary font-label text-label-md hover:bg-on-primary-container"
                >
                  {q.attempts.length > 0 ? 'Retake Quiz' : 'Start Quiz'}
                </button>
                {isStaff && (
                  <button
                    type="button"
                    onClick={() => toggleQuizStatus(q.id)}
                    className="font-label text-label-sm text-on-surface-variant hover:text-primary"
                  >
                    {q.status === 'Published' ? 'Move to Draft' : 'Publish'}
                  </button>
                )}
              </div>
            </article>
          );
        })}
      </section>

      {activeQuiz && <QuizPlayerModal quiz={activeQuiz} onClose={() => setActiveQuiz(null)} />}
      {genOpen && data.courses[0] && (
        <GenerateQuizModal course={data.courses[0]} onClose={() => setGenOpen(false)} />
      )}
    </WorkspaceShell>
  );
}

export function AssignmentsScreen() {
  const { data, submitAssignment, navigate } = useApp();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [text, setText] = useState('');

  return (
    <WorkspaceShell breadcrumbs={[{ label: 'Workspace' }, { label: 'Assignments' }]}>
      <section>
        <h1 className="font-headline text-headline-lg text-on-surface">Assignments</h1>
        <p className="font-body text-body-md text-on-surface-variant">
          Track deadlines and submit deliverables across your courses.
        </p>
      </section>

      <section className="flex flex-col gap-gutter-md">
        {data.assignments.map((a) => {
          const course = data.courses.find((c) => c.id === a.courseId);
          return (
            <article
              key={a.id}
              className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg shadow-sm flex flex-col gap-gutter-sm"
            >
              <div className="flex flex-wrap items-start justify-between gap-gutter-sm">
                <div className="flex flex-col gap-1">
                  <button
                    type="button"
                    onClick={() => navigate('course-detail', { courseId: a.courseId, tab: 'assignments' })}
                    className="self-start font-label text-label-sm text-primary hover:underline"
                  >
                    {course?.title ?? 'Course'}
                  </button>
                  <div className="flex flex-wrap items-center gap-gutter-xs">
                    <h2 className="font-headline text-headline-sm text-on-surface">{a.title}</h2>
                    <span
                      className={`rounded-full px-gutter-sm py-0.5 font-label text-label-sm ${
                        a.submittedByMe
                          ? 'bg-success-container text-on-success-container'
                          : a.status === 'Overdue'
                          ? 'bg-error-container text-on-error-container'
                          : 'bg-warning-container text-on-warning-container'
                      }`}
                    >
                      {a.submittedByMe ? 'Submitted' : a.status}
                    </span>
                  </div>
                  <p className="font-body text-body-sm text-on-surface-variant">{a.description}</p>
                </div>
                <span className="font-mono text-mono-sm text-on-surface-variant">Due {a.dueDate}</span>
              </div>

              {editingId === a.id ? (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!text.trim()) return;
                    submitAssignment(a.id, text);
                    setEditingId(null);
                    setText('');
                  }}
                  className="flex flex-col gap-gutter-xs pt-gutter-xs border-t border-outline-variant"
                >
                  <textarea
                    rows={3}
                    required
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    placeholder="Enter your solution summary..."
                    className="rounded border border-outline-variant bg-surface px-gutter-sm py-gutter-xs font-body text-body-sm"
                  />
                  <div className="flex justify-end gap-gutter-xs">
                    <button
                      type="button"
                      onClick={() => setEditingId(null)}
                      className="px-gutter-sm py-1 rounded border border-outline-variant font-label text-label-sm"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-gutter-md py-1 rounded bg-primary text-on-primary font-label text-label-sm"
                    >
                      Submit
                    </button>
                  </div>
                </form>
              ) : (
                <div className="flex items-center justify-between pt-gutter-xs border-t border-outline-variant">
                  <span className="font-label text-label-sm text-on-surface-variant">
                    {a.submissionsCount} submissions
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(a.id);
                      setText(a.submissionText ?? '');
                    }}
                    className="font-label text-label-md text-primary hover:underline"
                  >
                    {a.submittedByMe ? 'Update Submission' : 'Submit Assignment'}
                  </button>
                </div>
              )}
            </article>
          );
        })}
      </section>
    </WorkspaceShell>
  );
}

export function AnalyticsScreen() {
  const { data } = useApp();
  const attempts = data.quizzes.flatMap((q) => q.attempts);
  const avgScore =
    attempts.length > 0
      ? Math.round(attempts.reduce((s, a) => s + a.scorePercent, 0) / attempts.length)
      : 84;

  const topicScores = [
    { topic: 'Introduction to Generative AI', score: 92 },
    { topic: 'Prompt Engineering', score: 87 },
    { topic: 'Embeddings & Vector Databases', score: 78 },
    { topic: 'Retrieval-Augmented Generation', score: 74 },
    { topic: 'AI Evaluation & Guardrails', score: 69 },
  ];

  return (
    <WorkspaceShell breadcrumbs={[{ label: 'Workspace' }, { label: 'Analytics' }]}>
      <section>
        <h1 className="font-headline text-headline-lg text-on-surface">
          Performance Analytics &amp; AI Quality
        </h1>
        <p className="font-body text-body-md text-on-surface-variant">
          Review learner score trends, groundedness evaluation metrics, and topic mastery.
        </p>
      </section>

      <section className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md">
        {[
          { label: 'Average Quiz Score', value: `${avgScore}%`, sub: 'Across all submissions' },
          { label: 'Groundedness Rate', value: '96.4%', sub: 'AI Tutor citation coverage' },
          { label: 'Completion Rate', value: '81%', sub: 'Active learner cohorts' },
        ].map((kpi) => (
          <article
            key={kpi.label}
            className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg shadow-sm"
          >
            <span className="font-label text-label-md text-on-surface-variant">{kpi.label}</span>
            <p className="font-headline text-headline-lg text-primary tabular-nums mt-1">
              {kpi.value}
            </p>
            <span className="font-body text-body-sm text-on-surface-variant">{kpi.sub}</span>
          </article>
        ))}
      </section>

      <section className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
        <h2 className="font-headline text-headline-sm text-on-surface">Mastery by Topic</h2>
        <div className="flex flex-col gap-gutter-md">
          {topicScores.map((row) => (
            <div key={row.topic} className="flex flex-col gap-1">
              <div className="flex items-center justify-between font-label text-label-md">
                <span className="text-on-surface">{row.topic}</span>
                <span className="font-mono text-primary tabular-nums">{row.score}%</span>
              </div>
              <div className="h-2.5 w-full rounded-full bg-surface-container-low overflow-hidden">
                <div
                  className={`h-full rounded-full ${
                    row.score >= 85 ? 'bg-secondary' : row.score >= 75 ? 'bg-primary' : 'bg-warning'
                  }`}
                  style={{ width: `${row.score}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </section>
    </WorkspaceShell>
  );
}

export function InvitationsScreen() {
  const { data, createInvitation, deleteInvitation, navigate } = useApp();
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<UserRole>('learner');

  const handleInvite = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !email.includes('@')) return;
    createInvitation(email, role);
    setEmail('');
  };

  return (
    <WorkspaceShell breadcrumbs={[{ label: 'Administration' }, { label: 'Invitations' }]}>
      <section>
        <h1 className="font-headline text-headline-lg text-on-surface">Team Invitations</h1>
        <p className="font-body text-body-md text-on-surface-variant">
          Invite Trainers and Learners to join your organisation workspace.
        </p>
      </section>

      <section className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg shadow-sm">
        <form onSubmit={handleInvite} className="grid grid-cols-1 md:grid-cols-12 gap-gutter-sm items-end">
          <div className="md:col-span-6 flex flex-col gap-1">
            <label htmlFor="inv-email" className="font-label text-label-md text-on-surface">
              Work email
            </label>
            <input
              id="inv-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="colleague@company.com"
              className="rounded border border-outline-variant bg-surface px-gutter-md py-gutter-sm font-body text-body-md focus:border-primary focus:outline-none"
            />
          </div>
          <div className="md:col-span-3 flex flex-col gap-1">
            <label htmlFor="inv-role" className="font-label text-label-md text-on-surface">
              Role
            </label>
            <select
              id="inv-role"
              value={role}
              onChange={(e) => setRole(e.target.value as UserRole)}
              className="rounded border border-outline-variant bg-surface px-gutter-md py-gutter-sm font-body text-body-md focus:border-primary focus:outline-none"
            >
              <option value="learner">Learner</option>
              <option value="trainer">Trainer</option>
              <option value="admin">Admin</option>
            </select>
          </div>
          <button
            type="submit"
            className="md:col-span-3 rounded bg-primary text-on-primary px-gutter-md py-gutter-sm font-label text-label-lg hover:bg-on-primary-container"
          >
            Send Invitation
          </button>
        </form>
      </section>

      <section className="bg-surface-container-lowest border border-outline-variant rounded-md shadow-sm overflow-hidden">
        <header className="px-gutter-lg py-gutter-md border-b border-outline-variant">
          <h2 className="font-headline text-headline-sm text-on-surface">
            Invitations ({data.invitations.length})
          </h2>
        </header>
        <ul className="divide-y divide-outline-variant">
          {data.invitations.map((inv) => (
            <li
              key={inv.id}
              className="px-gutter-lg py-gutter-md flex flex-wrap items-center justify-between gap-gutter-sm"
            >
              <div className="flex flex-col gap-1">
                <span className="font-title text-title-md text-on-surface">{inv.email}</span>
                <span className="font-body text-body-sm text-on-surface-variant">
                  Role: {inv.role} · Invited by {inv.invitedBy} · {inv.createdAt}
                </span>
              </div>
              <div className="flex items-center gap-gutter-sm">
                <span
                  className={`rounded-full px-gutter-sm py-0.5 font-label text-label-sm ${
                    inv.status === 'Accepted'
                      ? 'bg-success-container text-on-success-container'
                      : 'bg-warning-container text-on-warning-container'
                  }`}
                >
                  {inv.status}
                </span>
                <button
                  type="button"
                  onClick={() => navigate('accept-invite', { inviteToken: inv.token })}
                  className="font-label text-label-sm text-primary hover:underline"
                >
                  Preview Invite
                </button>
                <button
                  type="button"
                  onClick={() => deleteInvitation(inv.id)}
                  className="font-label text-label-sm text-error hover:underline"
                >
                  Revoke
                </button>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </WorkspaceShell>
  );
}

export function UsageCostScreen() {
  const { data } = useApp();
  const estCost = ((data.aiInputTokens / 1000000) * 12 + (data.aiOutputTokens / 1000000) * 20.588).toFixed(2);
  const materials = data.courses.flatMap((c) =>
    c.materials.map((m) => ({ ...m, courseTitle: c.title }))
  );

  return (
    <WorkspaceShell breadcrumbs={[{ label: 'Administration' }, { label: 'AI Usage & Cost' }]}>
      <section>
        <h1 className="font-headline text-headline-lg text-on-surface">AI Usage &amp; Cost</h1>
        <p className="font-body text-body-md text-on-surface-variant">
          Monitor token consumption, estimated spend, and document indexing status.
        </p>
      </section>

      <section className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md">
        <article className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg shadow-sm">
          <span className="font-label text-label-md text-on-surface-variant">Total AI Requests</span>
          <p className="font-headline text-headline-lg text-on-surface tabular-nums mt-1">
            {data.aiRequestsCount.toLocaleString()}
          </p>
        </article>
        <article className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg shadow-sm">
          <span className="font-label text-label-md text-on-surface-variant">Token Volume</span>
          <p className="font-mono text-mono-md text-on-surface tabular-nums mt-2">
            {(data.aiInputTokens / 1000000).toFixed(2)}M in · {Math.round(data.aiOutputTokens / 1000)}K out
          </p>
        </article>
        <article className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg shadow-sm">
          <span className="font-label text-label-md text-on-surface-variant">Est. Monthly Cost</span>
          <p className="font-headline text-headline-lg text-primary tabular-nums mt-1">
            ${estCost} USD
          </p>
        </article>
      </section>

      <section className="bg-surface-container-lowest border border-outline-variant rounded-md shadow-sm overflow-hidden">
        <header className="px-gutter-lg py-gutter-md border-b border-outline-variant">
          <h2 className="font-headline text-headline-sm text-on-surface">
            Document Indexing Pipeline
          </h2>
        </header>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[540px] text-left border-collapse">
            <thead>
              <tr className="bg-surface-container-low border-b border-outline-variant">
                <th className="px-gutter-lg py-gutter-sm font-label text-label-md text-on-surface-variant">
                  Document
                </th>
                <th className="px-gutter-md py-gutter-sm font-label text-label-md text-on-surface-variant">
                  Course
                </th>
                <th className="px-gutter-md py-gutter-sm font-label text-label-md text-on-surface-variant text-right">
                  Chunks
                </th>
                <th className="px-gutter-lg py-gutter-sm font-label text-label-md text-on-surface-variant text-right">
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {materials.map((m) => (
                <tr key={m.id}>
                  <td className="px-gutter-lg py-gutter-md font-title text-title-md text-on-surface">
                    {m.title}
                  </td>
                  <td className="px-gutter-md py-gutter-md font-body text-body-sm text-on-surface-variant">
                    {m.courseTitle}
                  </td>
                  <td className="px-gutter-md py-gutter-md font-mono text-mono-sm text-right tabular-nums">
                    {m.chunks}
                  </td>
                  <td className="px-gutter-lg py-gutter-md text-right">
                    <span
                      className={`inline-flex rounded-full px-gutter-sm py-0.5 font-label text-label-sm ${
                        m.status === 'Processed'
                          ? 'bg-success-container text-on-success-container'
                          : m.status === 'Processing'
                          ? 'bg-warning-container text-on-warning-container'
                          : 'bg-error-container text-on-error-container'
                      }`}
                    >
                      {m.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </WorkspaceShell>
  );
}

export function SettingsScreen() {
  const { activeOrg, updateOrgSettings } = useApp();
  const [name, setName] = useState(activeOrg.name);
  const [workspace, setWorkspace] = useState(activeOrg.workspace);

  return (
    <WorkspaceShell breadcrumbs={[{ label: 'Administration' }, { label: 'Organisation Settings' }]}>
      <section>
        <h1 className="font-headline text-headline-lg text-on-surface">Organisation Settings</h1>
        <p className="font-body text-body-md text-on-surface-variant">
          Update your organisation identity and active workspace label.
        </p>
      </section>

      <section className="max-w-xl bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg shadow-sm">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!name.trim()) return;
            updateOrgSettings(name, workspace);
          }}
          className="flex flex-col gap-gutter-md"
        >
          <div className="flex flex-col gap-1">
            <label htmlFor="org-set-name" className="font-label text-label-md text-on-surface">
              Organisation name
            </label>
            <input
              id="org-set-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="rounded border border-outline-variant bg-surface px-gutter-md py-gutter-sm font-body text-body-md focus:border-primary focus:outline-none"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label htmlFor="org-set-ws" className="font-label text-label-md text-on-surface">
              Workspace label
            </label>
            <input
              id="org-set-ws"
              type="text"
              value={workspace}
              onChange={(e) => setWorkspace(e.target.value)}
              className="rounded border border-outline-variant bg-surface px-gutter-md py-gutter-sm font-body text-body-md focus:border-primary focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="self-start rounded bg-primary text-on-primary px-gutter-lg py-gutter-sm font-label text-label-lg hover:bg-on-primary-container"
          >
            Save Changes
          </button>
        </form>
      </section>
    </WorkspaceShell>
  );
}
