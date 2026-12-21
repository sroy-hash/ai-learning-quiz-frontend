import { Link } from 'react-router-dom';
import { Icon } from '@/components/common/Icon';
import { useAppData } from '@/context/AppDataContext';
import { useAuth } from '@/context/AuthContext';

export function AdminDashboard() {
  const { data, activeOrg } = useAppData();
  const { currentUser } = useAuth();

  const totalLearners = Math.max(128, data.members.filter((m) => m.role === 'learner').length + 122);
  const totalTrainers = data.members.filter((m) => m.role === 'trainer').length;
  const publishedQuizzes = data.quizzes.filter((q) => q.status === 'Published').length;
  const avgScore =
    data.attempts.length > 0
      ? Math.round(data.attempts.reduce((s, a) => s + a.scorePercent, 0) / data.attempts.length)
      : 84;
  const estCost = ((data.aiInputTokens / 1_000_000) * 12 + (data.aiOutputTokens / 1_000_000) * 20.5).toFixed(2);
  const pendingInvites = data.invitations.filter((i) => i.status === 'Pending').length;

  return (
    <div className="meridian-enter max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-8 flex flex-col gap-6">
      <section className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="font-label text-label-sm text-secondary uppercase tracking-wider">
            {activeOrg.name}
          </span>
          <h1 className="font-headline text-headline-md md:text-headline-lg text-on-surface mt-0.5">
            Welcome back, {currentUser?.name.split(' ')[0] ?? 'Admin'}
          </h1>
          <p className="font-body text-body-md text-on-surface-variant">
            Organisation overview across courses, team members, assessments, and AI consumption.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            to="/settings/team?tab=invitations"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded border border-outline-variant bg-surface-container-lowest font-label text-label-md text-on-surface hover:border-primary hover:text-primary"
          >
            <Icon name="person_add" className="text-[18px]" />
            Invite Member
          </Link>
          <Link
            to="/courses"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-primary text-on-primary font-label text-label-md hover:bg-on-primary-container"
          >
            <Icon name="menu_book" className="text-[18px]" />
            Manage Courses
          </Link>
        </div>
      </section>

      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {[
          { label: 'Active Courses', value: String(data.courses.length), meta: `${data.courses.filter((c) => c.status === 'Active').length} active`, icon: 'menu_book', tone: 'bg-primary-container text-on-primary-container', to: '/courses' },
          { label: 'Total Learners', value: String(totalLearners), meta: `${totalTrainers} trainers`, icon: 'group', tone: 'bg-secondary-container text-on-secondary-container', to: '/settings/team' },
          { label: 'Published Quizzes', value: String(publishedQuizzes), meta: `${avgScore}% avg score`, icon: 'quiz', tone: 'bg-success-container text-on-success-container', to: '/quizzes' },
          { label: 'Est. AI Spend (MTD)', value: `$${estCost}`, meta: `${data.aiRequestsCount.toLocaleString()} requests`, icon: 'token', tone: 'bg-warning-container text-on-warning-container', to: '/settings/usage' },
        ].map((kpi) => (
          <Link
            key={kpi.label}
            to={kpi.to}
            className="meridian-card-hover bg-surface-container-lowest border border-outline-variant rounded-md p-5 flex flex-col gap-3"
          >
            <div className="flex items-center justify-between">
              <span className="font-label text-label-md text-on-surface-variant">{kpi.label}</span>
              <span className={`w-9 h-9 rounded flex items-center justify-center ${kpi.tone}`}>
                <Icon name={kpi.icon} className="text-[20px]" />
              </span>
            </div>
            <p className="font-display text-headline-lg text-on-surface tabular-nums">{kpi.value}</p>
            <p className="font-body text-body-sm text-on-surface-variant">{kpi.meta}</p>
          </Link>
        ))}
      </section>

      <section className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-8 bg-surface-container-lowest border border-outline-variant rounded-md overflow-hidden">
          <div className="px-5 py-4 border-b border-outline-variant flex items-center justify-between gap-2">
            <div>
              <h2 className="font-headline text-headline-sm text-on-surface">Courses Overview</h2>
              <p className="font-body text-body-sm text-on-surface-variant">Click any course to inspect curriculum and details.</p>
            </div>
            <Link to="/courses" className="font-label text-label-md text-primary hover:underline">
              View all
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-left border-collapse">
              <thead>
                <tr className="bg-surface-container-low/70 border-b border-outline-variant font-label text-label-sm text-on-surface-variant">
                  <th className="px-5 py-3">Course</th>
                  <th className="px-5 py-3">Instructor</th>
                  <th className="px-5 py-3">Learners</th>
                  <th className="px-5 py-3">Avg Score</th>
                  <th className="px-5 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant">
                {data.courses.slice(0, 5).map((course) => (
                  <tr key={course.id} className="hover:bg-surface-container-low/40">
                    <td className="px-5 py-3.5">
                      <Link to={`/courses/${course.id}`} className="font-label text-label-md text-primary hover:underline">
                        {course.title}
                      </Link>
                      <span className="block font-mono text-[11px] text-on-surface-variant">{course.code}</span>
                    </td>
                    <td className="px-5 py-3.5 font-body text-body-sm text-on-surface">{course.creator}</td>
                    <td className="px-5 py-3.5 font-body text-body-sm text-on-surface tabular-nums">{course.enrolledCount}</td>
                    <td className="px-5 py-3.5 font-label text-label-md text-on-surface tabular-nums">
                      {course.avgScore > 0 ? `${course.avgScore}%` : '—'}
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`px-2 py-0.5 rounded-full font-label text-[11px] ${
                          course.status === 'Active'
                            ? 'bg-success-container text-on-success-container'
                            : 'bg-surface-container-high text-on-surface-variant'
                        }`}
                      >
                        {course.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="xl:col-span-4 flex flex-col gap-5">
          <div className="bg-surface-container-lowest border border-outline-variant rounded-md p-5 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h2 className="font-title text-title-md text-on-surface">Pending Invitations</h2>
              <span className="px-2 py-0.5 rounded-full bg-warning-container text-on-warning-container font-label text-[11px] tabular-nums">
                {pendingInvites} pending
              </span>
            </div>
            <p className="font-body text-body-sm text-on-surface-variant">
              Track onboarding invites sent to trainers and learners across {activeOrg.name}.
            </p>
            <Link
              to="/settings/team?tab=invitations"
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded border border-outline-variant font-label text-label-md text-on-surface hover:border-primary hover:text-primary"
            >
              Manage Invitations
            </Link>
          </div>

          <div className="bg-surface-container-lowest border border-outline-variant rounded-md p-5 flex flex-col gap-3">
            <h2 className="font-title text-title-md text-on-surface">Recent Workspace Activity</h2>
            <ul className="flex flex-col gap-3">
              {data.activities.slice(0, 5).map((act) => (
                <li key={act.id} className="flex items-start gap-2.5">
                  <span className="mt-0.5 w-7 h-7 rounded-full bg-surface-container-low text-primary flex items-center justify-center shrink-0">
                    <Icon name={act.icon} className="text-[16px]" />
                  </span>
                  <div className="min-w-0">
                    <p className="font-body text-body-sm text-on-surface">{act.text}</p>
                    <p className="font-body text-[11px] text-on-surface-variant">{act.timeAgo}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}
