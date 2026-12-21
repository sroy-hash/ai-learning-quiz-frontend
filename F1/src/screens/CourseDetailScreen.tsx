import React, { useEffect, useState } from 'react';
import { WorkspaceShell } from '../components/WorkspaceShell';
import { Icon } from '../components/Icon';
import { useApp } from '../context/AppContext';
import { CourseTab, Quiz } from '../types';
import { QuizPlayerModal } from '../components/QuizPlayerModal';
import { GenerateQuizModal } from '../components/GenerateQuizModal';

const SUGGESTED_PROMPTS = [
  'What is retrieval-augmented generation?',
  'Explain embeddings with a simple example.',
  'What is the difference between RAG and fine-tuning?',
];

export function CourseDetailScreen() {
  const {
    data,
    currentUser,
    selectedCourseId,
    selectedCourseTab,
    setSelectedCourseTab,
    tutorPrefill,
    clearTutorPrefill,
    navigate,
    updateCourse,
    deleteCourse,
    addTopic,
    deleteTopic,
    moveTopic,
    addMaterial,
    deleteMaterial,
    toggleQuizStatus,
    deleteQuiz,
    submitAssignment,
    enrollLearnerInCourse,
    removeLearnerFromCourse,
    appendTutorMessage,
    clearTutorHistory,
    trackAiRequest,
  } = useApp();

  const role = currentUser?.role ?? 'admin';
  const isStaff = role === 'admin' || role === 'trainer';

  const course =
    data.courses.find((c) => c.id === selectedCourseId) ?? data.courses[0];

  const [courseMenuOpen, setCourseMenuOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [editError, setEditError] = useState('');
  const [deleteOpen, setDeleteOpen] = useState(false);

  // Topics management state
  const [topicModalOpen, setTopicModalOpen] = useState(false);
  const [newTopicTitle, setNewTopicTitle] = useState('');
  const [newTopicSummary, setNewTopicSummary] = useState('');

  // Material upload state
  const [matTitle, setMatTitle] = useState('');
  const [matType, setMatType] = useState<'PDF' | 'DOCX' | 'MD' | 'TXT'>('PDF');
  const [matSummary, setMatSummary] = useState('');

  // Quizzes modals
  const [activeQuiz, setActiveQuiz] = useState<Quiz | null>(null);
  const [genQuizOpen, setGenQuizOpen] = useState(false);

  // Assignment submission
  const [submittingAsgId, setSubmittingAsgId] = useState<string | null>(null);
  const [submissionText, setSubmissionText] = useState('');

  // AI Tutor state
  const [tutorInput, setTutorInput] = useState('');
  const [tutorLoading, setTutorLoading] = useState(false);

  const courseQuizzes = data.quizzes.filter((q) => q.courseId === course?.id);
  const visibleQuizzes = isStaff
    ? courseQuizzes
    : courseQuizzes.filter((q) => q.status === 'Published');
  const courseAssignments = data.assignments.filter((a) => a.courseId === course?.id);
  const tutorMessages = course ? data.tutorHistory[course.id] ?? [] : [];

  useEffect(() => {
    if (tutorPrefill && selectedCourseTab === 'tutor') {
      setTutorInput(tutorPrefill);
      clearTutorPrefill();
    }
  }, [tutorPrefill, selectedCourseTab, clearTutorPrefill]);

  if (!course) {
    return (
      <WorkspaceShell breadcrumbs={[{ label: 'Courses', onClick: () => navigate('courses') }, { label: 'Not found' }]}>
        <section className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-xl text-center flex flex-col items-center gap-gutter-md">
          <Icon name="error" className="text-headline-md text-error" />
          <h1 className="font-headline text-headline-sm text-on-surface">Course not found</h1>
          <button
            type="button"
            onClick={() => navigate('courses')}
            className="px-gutter-md py-gutter-sm rounded bg-primary text-on-primary font-label text-label-md"
          >
            Back to Courses
          </button>
        </section>
      </WorkspaceShell>
    );
  }

  const tabs: Array<{ id: CourseTab; label: string; icon: string; staffOnly?: boolean }> = [
    { id: 'overview', label: 'Overview', icon: 'dashboard' },
    { id: 'material', label: 'Material', icon: 'folder_open', staffOnly: true },
    { id: 'quizzes', label: 'Quizzes', icon: 'quiz' },
    { id: 'assignments', label: 'Assignments', icon: 'assignment' },
    { id: 'tutor', label: 'Tutor', icon: 'auto_awesome' },
    { id: 'learners', label: 'Learners', icon: 'group', staffOnly: true },
  ];
  const visibleTabs = tabs.filter((t) => !(t.staffOnly && !isStaff));

  const openEditModal = () => {
    setCourseMenuOpen(false);
    setEditTitle(course.title);
    setEditDesc(course.description);
    setEditError('');
    setEditOpen(true);
  };

  const handleSaveCourse = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editTitle.trim()) {
      setEditError('Course title is required.');
      return;
    }
    updateCourse(course.id, editTitle, editDesc);
    setEditOpen(false);
  };

  const handleSendTutor = async (questionText?: string) => {
    const q = (questionText ?? tutorInput).trim();
    if (!q || tutorLoading) return;
    setTutorInput('');
    appendTutorMessage(course.id, { role: 'user', text: q });
    setTutorLoading(true);

    try {
      const response = await fetch('/api/tutor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          courseTitle: course.title,
          question: q,
          materials: course.materials.map((m) => ({
            title: m.title,
            summary: m.summary,
            pages: m.pages,
          })),
          history: tutorMessages.map((m) => ({ role: m.role, text: m.text })),
        }),
      });
      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload?.error || 'Unable to reach AI Tutor service.');
      }
      appendTutorMessage(course.id, {
        role: 'assistant',
        text: payload.answer,
        citation: payload.citation,
      });
      trackAiRequest(420, 180);
    } catch (err: unknown) {
      appendTutorMessage(course.id, {
        role: 'assistant',
        text: err instanceof Error ? err.message : 'AI Tutor request failed.',
        error: true,
      });
    } finally {
      setTutorLoading(false);
    }
  };

  const handleAddMaterial = (e: React.FormEvent) => {
    e.preventDefault();
    if (!matTitle.trim()) return;
    addMaterial(course.id, {
      title: matTitle.trim(),
      fileType: matType,
      sizeLabel: '1.8 MB',
      pages: 14,
      chunks: 22,
      status: 'Processed',
      summary:
        matSummary.trim() ||
        'Uploaded course document indexed for quiz generation and grounded AI Tutor answers.',
    });
    setMatTitle('');
    setMatSummary('');
  };

  const enrolledMembers = data.members.filter((m) => course.enrolledMemberIds.includes(m.id));
  const unenrolledLearners = data.members.filter(
    (m) => m.role === 'learner' && !course.enrolledMemberIds.includes(m.id)
  );

  return (
    <WorkspaceShell
      breadcrumbs={[
        { label: 'Courses', onClick: () => navigate('courses') },
        { label: course.title },
      ]}
    >
      {/* Back to Courses */}
      <div className="flex items-center justify-between gap-gutter-sm">
        <button
          type="button"
          onClick={() => navigate('courses')}
          className="inline-flex items-center gap-gutter-xs font-label text-label-md text-on-surface-variant hover:text-primary"
        >
          <Icon name="arrow_back" className="text-title-md" />
          <span>Back to Courses</span>
        </button>
      </div>

      {/* Course Header Card */}
      <section className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-md md:p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
        <div className="flex flex-wrap items-start justify-between gap-gutter-md">
          <div className="flex items-start gap-gutter-md flex-1 min-w-[240px]">
            <span
              className={`inline-flex items-center justify-center w-10 h-10 md:w-12 md:h-12 rounded-md shrink-0 ${
                course.accent === 'secondary'
                  ? 'bg-secondary-container text-secondary'
                  : 'bg-primary-container text-primary'
              }`}
            >
              <Icon name={course.icon} className="text-title-md md:text-headline-md" />
            </span>
            <div className="flex flex-col gap-gutter-xs min-w-0">
              <h1 className="font-headline text-display-lg-mobile md:text-headline-lg text-on-surface text-balance">
                {course.title}
              </h1>
              <p className="font-body text-body-sm md:text-body-md text-on-surface-variant text-pretty max-w-3xl">
                {course.description}
              </p>
              <p className="font-label text-label-sm text-on-surface-variant pt-1">
                Created by {course.creator}
              </p>
            </div>
          </div>

          {isStaff && (
            <div className="flex items-center gap-gutter-xs shrink-0 relative">
              <button
                type="button"
                onClick={openEditModal}
                className="inline-flex items-center gap-gutter-xs rounded bg-surface-container-lowest text-primary border border-outline-variant px-gutter-sm md:px-gutter-md py-gutter-xs font-label text-label-sm md:text-label-md hover:bg-surface-container-low"
              >
                <Icon name="edit" className="text-title-md" />
                <span>Edit Course</span>
              </button>
              <button
                type="button"
                aria-label="Course management menu"
                aria-expanded={courseMenuOpen}
                onClick={() => setCourseMenuOpen((v) => !v)}
                className="inline-flex items-center justify-center w-9 h-9 rounded border border-outline-variant bg-surface-container-lowest text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface"
              >
                <Icon name="more_vert" className="text-title-md" />
              </button>

              {courseMenuOpen && (
                <div className="absolute right-0 top-11 w-52 bg-surface-container-lowest border border-outline-variant rounded-md shadow-lg p-gutter-xs flex flex-col gap-gutter-xs z-30">
                  <button
                    type="button"
                    onClick={openEditModal}
                    className="text-left flex items-center gap-gutter-sm px-gutter-sm py-gutter-xs rounded text-body-sm text-on-surface hover:bg-surface-container-low"
                  >
                    <Icon name="edit" className="text-title-md text-on-surface-variant" />
                    <span>Edit Course</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCourseMenuOpen(false);
                      setTopicModalOpen(true);
                    }}
                    className="text-left flex items-center gap-gutter-sm px-gutter-sm py-gutter-xs rounded text-body-sm text-on-surface hover:bg-surface-container-low"
                  >
                    <Icon name="format_list_numbered" className="text-title-md text-on-surface-variant" />
                    <span>Manage Topics</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCourseMenuOpen(false);
                      setSelectedCourseTab('learners');
                    }}
                    className="text-left flex items-center gap-gutter-sm px-gutter-sm py-gutter-xs rounded text-body-sm text-on-surface hover:bg-surface-container-low"
                  >
                    <Icon name="group" className="text-title-md text-on-surface-variant" />
                    <span>Manage Learners</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCourseMenuOpen(false);
                      navigate('analytics');
                    }}
                    className="text-left flex items-center gap-gutter-sm px-gutter-sm py-gutter-xs rounded text-body-sm text-on-surface hover:bg-surface-container-low"
                  >
                    <Icon name="verified" className="text-title-md text-on-surface-variant" />
                    <span>AI Quality Report</span>
                  </button>
                  <div className="border-t border-outline-variant my-0.5" />
                  <button
                    type="button"
                    onClick={() => {
                      setCourseMenuOpen(false);
                      setDeleteOpen(true);
                    }}
                    className="text-left flex items-center gap-gutter-sm px-gutter-sm py-gutter-xs rounded text-body-sm text-error hover:bg-error-container"
                  >
                    <Icon name="delete" className="text-title-md" />
                    <span>Delete Course</span>
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* 6 Course Navigation Tabs */}
        <nav
          aria-label="Course sections"
          className="flex items-center gap-gutter-xs border-t border-outline-variant pt-gutter-sm overflow-x-auto"
        >
          {visibleTabs.map((tab) => {
            const active = selectedCourseTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedCourseTab(tab.id)}
                className={`inline-flex items-center gap-gutter-xs px-gutter-sm md:px-gutter-md py-gutter-xs rounded font-label text-label-sm md:text-label-md shrink-0 ${
                  active
                    ? 'bg-primary text-on-primary'
                    : 'text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface'
                }`}
              >
                <Icon name={tab.icon} className="text-title-md" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>
      </section>

      {/* TAB: OVERVIEW */}
      {selectedCourseTab === 'overview' && (
        <div className="flex flex-col gap-gutter-lg">
          {/* Summary Stats */}
          {isStaff ? (
            <section className="grid grid-cols-2 lg:grid-cols-4 gap-gutter-sm md:gap-gutter-md items-stretch">
              {[
                { label: 'Total Topics', value: course.topics.length, icon: 'format_list_numbered', accent: 'bg-primary-container text-primary' },
                { label: 'Training Materials', value: course.materials.length, icon: 'description', accent: 'bg-secondary-container text-secondary' },
                { label: 'Total Quizzes', value: courseQuizzes.length, icon: 'quiz', accent: 'bg-primary-container text-primary' },
                { label: 'Enrolled Learners', value: course.enrolledCount, icon: 'groups', accent: 'bg-secondary-container text-secondary' },
              ].map((stat) => (
                <article
                  key={stat.label}
                  className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-md md:p-gutter-lg shadow-sm flex items-center justify-between gap-gutter-sm"
                >
                  <div className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-sm md:text-label-md text-on-surface-variant">
                      {stat.label}
                    </span>
                    <p className="font-headline text-headline-lg text-on-surface tabular-nums">
                      {stat.value}
                    </p>
                  </div>
                  <span
                    className={`hidden sm:inline-flex items-center justify-center w-10 h-10 rounded ${stat.accent}`}
                  >
                    <Icon name={stat.icon} className="text-title-md" />
                  </span>
                </article>
              ))}
            </section>
          ) : (
            <section className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md items-stretch">
              {[
                { label: 'Course Topics', value: course.topics.length, icon: 'format_list_numbered', accent: 'bg-primary-container text-primary' },
                { label: 'Published Quizzes', value: visibleQuizzes.length, icon: 'quiz', accent: 'bg-secondary-container text-secondary' },
                { label: 'Published Assignments', value: courseAssignments.length, icon: 'assignment', accent: 'bg-primary-container text-primary' },
              ].map((stat) => (
                <article
                  key={stat.label}
                  className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg shadow-sm flex items-center justify-between gap-gutter-sm"
                >
                  <div className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-md text-on-surface-variant">
                      {stat.label}
                    </span>
                    <p className="font-headline text-headline-lg text-on-surface tabular-nums">
                      {stat.value}
                    </p>
                  </div>
                  <span
                    className={`inline-flex items-center justify-center w-10 h-10 rounded ${stat.accent}`}
                  >
                    <Icon name={stat.icon} className="text-title-md" />
                  </span>
                </article>
              ))}
            </section>
          )}

          {/* Two-Column Overview Body */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
            <div className="lg:col-span-7 flex flex-col gap-gutter-lg">
              {/* Course Topics */}
              <section className="bg-surface-container-lowest border border-outline-variant rounded-md shadow-sm overflow-hidden">
                <header className="px-gutter-md md:px-gutter-lg py-gutter-md border-b border-outline-variant flex items-center justify-between gap-gutter-sm">
                  <h2 className="font-headline text-headline-sm text-on-surface">Course topics</h2>
                  {isStaff && (
                    <button
                      type="button"
                      onClick={() => setTopicModalOpen(true)}
                      className="font-label text-label-md text-primary hover:underline"
                    >
                      Manage Topics
                    </button>
                  )}
                </header>
                {course.topics.length === 0 ? (
                  <p className="px-gutter-lg py-gutter-md font-body text-body-sm text-on-surface-variant">
                    No topics added yet.
                  </p>
                ) : (
                  <ol className="divide-y divide-outline-variant">
                    {course.topics.map((t) => (
                      <li
                        key={t.id}
                        className="px-gutter-md md:px-gutter-lg py-gutter-md flex items-center gap-gutter-md"
                      >
                        <span className="font-mono text-mono-md text-primary tabular-nums">
                          {String(t.order).padStart(2, '0')}
                        </span>
                        <div className="min-w-0">
                          <span className="font-title text-title-md text-on-surface block">
                            {t.title}
                          </span>
                        </div>
                      </li>
                    ))}
                  </ol>
                )}
              </section>

              {/* Course Assessments */}
              <section className="bg-surface-container-lowest border border-outline-variant rounded-md shadow-sm overflow-hidden">
                <header className="px-gutter-md md:px-gutter-lg py-gutter-md border-b border-outline-variant flex items-center justify-between gap-gutter-sm">
                  <h2 className="font-headline text-headline-sm text-on-surface">
                    Course assessments
                  </h2>
                  <button
                    type="button"
                    onClick={() => setSelectedCourseTab('quizzes')}
                    className="font-label text-label-md text-primary hover:underline"
                  >
                    View All Quizzes
                  </button>
                </header>
                {visibleQuizzes.length === 0 ? (
                  <p className="px-gutter-lg py-gutter-md font-body text-body-sm text-on-surface-variant">
                    No quizzes published for this course yet.
                  </p>
                ) : (
                  <ul className="divide-y divide-outline-variant">
                    {visibleQuizzes.map((q) => (
                      <li
                        key={q.id}
                        className="px-gutter-md md:px-gutter-lg py-gutter-md flex flex-wrap items-center justify-between gap-gutter-sm"
                      >
                        <div className="flex flex-col gap-gutter-xs">
                          <div className="flex flex-wrap items-center gap-gutter-sm">
                            <span className="font-title text-title-md text-on-surface">
                              {q.title}
                            </span>
                            {isStaff && (
                              <span
                                className={`inline-flex items-center rounded-full px-gutter-xs py-0.5 font-label text-label-sm ${
                                  q.status === 'Published'
                                    ? 'bg-success-container text-on-success-container'
                                    : 'bg-secondary-container text-on-secondary-container'
                                }`}
                              >
                                {q.status}
                              </span>
                            )}
                          </div>
                          <span className="font-body text-body-sm text-on-surface-variant">
                            {q.difficulty} · {q.timeLimitMin} min limit · Due {q.dueDate}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => setActiveQuiz(q)}
                          className="font-label text-label-md text-primary hover:underline"
                        >
                          {q.status === 'Draft' ? 'Preview Draft' : 'Open Quiz'}
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </div>

            <div className="lg:col-span-5 flex flex-col gap-gutter-lg">
              {/* AI Tutor Entry Point */}
              <section className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-md md:p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
                <div className="flex items-start gap-gutter-sm">
                  <span className="inline-flex items-center justify-center w-10 h-10 rounded bg-secondary-container text-secondary shrink-0">
                    <Icon name="auto_awesome" className="text-title-md" />
                  </span>
                  <div className="flex flex-col gap-gutter-xs">
                    <h2 className="font-headline text-headline-sm text-on-surface">
                      Learn with your AI Tutor
                    </h2>
                    <p className="font-body text-body-sm text-on-surface-variant">
                      Ask questions about this course and receive answers grounded in your training
                      materials with source citations.
                    </p>
                  </div>
                </div>

                <div className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-sm text-on-surface-variant">
                    Suggested questions
                  </span>
                  {SUGGESTED_PROMPTS.map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => {
                        setSelectedCourseTab('tutor');
                        setTutorInput(p);
                      }}
                      className="text-left px-gutter-sm py-gutter-xs rounded border border-outline-variant bg-surface text-body-sm text-on-surface hover:border-secondary"
                    >
                      {p}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedCourseTab('tutor')}
                  className="w-full inline-flex items-center justify-center gap-gutter-xs rounded bg-secondary text-on-secondary px-gutter-md py-gutter-sm font-label text-label-lg hover:bg-on-secondary-container"
                >
                  <Icon name="auto_awesome" className="text-title-md" />
                  <span>Open AI Tutor</span>
                </button>
              </section>

              {/* Quick Actions */}
              <section className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-md md:p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
                <h2 className="font-headline text-headline-sm text-on-surface">
                  {isStaff ? 'Quick actions' : 'Continue learning'}
                </h2>
                <div className="flex flex-col gap-gutter-xs">
                  {isStaff ? (
                    <>
                      {[
                        { icon: 'upload_file', tone: 'text-primary', title: 'Upload Material', desc: 'Add training documents to this course.', action: () => setSelectedCourseTab('material') },
                        { icon: 'auto_awesome', tone: 'text-secondary', title: 'Generate Quiz', desc: 'Create AI-powered quizzes from course content.', action: () => setGenQuizOpen(true) },
                        { icon: 'group', tone: 'text-primary', title: 'Manage Learners', desc: 'Add or remove enrolled learners.', action: () => setSelectedCourseTab('learners') },
                        { icon: 'format_list_numbered', tone: 'text-secondary', title: 'Manage Topics', desc: 'Organise the course topic structure.', action: () => setTopicModalOpen(true) },
                        { icon: 'assignment', tone: 'text-on-surface-variant', title: 'Assignments', desc: 'Create and manage course assignments.', action: () => setSelectedCourseTab('assignments'), subtle: true },
                        { icon: 'verified', tone: 'text-on-surface-variant', title: 'AI Quality Report', desc: 'Review AI evaluation metrics.', action: () => navigate('analytics'), subtle: true },
                      ].map((item) => (
                        <button
                          key={item.title}
                          type="button"
                          onClick={item.action}
                          className={`text-left flex items-center justify-between gap-gutter-sm p-gutter-sm rounded border border-outline-variant hover:border-primary ${
                            item.subtle ? 'bg-surface-container-low' : 'bg-surface'
                          }`}
                        >
                          <div className="flex items-center gap-gutter-sm">
                            <Icon name={item.icon} className={`text-title-md ${item.tone}`} />
                            <div>
                              <p className="font-label text-label-md text-on-surface">{item.title}</p>
                              <p className="font-body text-body-sm text-on-surface-variant">
                                {item.desc}
                              </p>
                            </div>
                          </div>
                          <Icon name="arrow_forward" className="text-title-md text-on-surface-variant shrink-0" />
                        </button>
                      ))}
                    </>
                  ) : (
                    <>
                      {[
                        { icon: 'quiz', tone: 'text-primary', title: 'View Quizzes', desc: 'Explore your available published quizzes.', action: () => setSelectedCourseTab('quizzes') },
                        { icon: 'assignment', tone: 'text-secondary', title: 'Assignments', desc: 'View and submit your course assignments.', action: () => setSelectedCourseTab('assignments') },
                        { icon: 'auto_awesome', tone: 'text-primary', title: 'Ask AI Tutor', desc: 'Get help understanding course concepts.', action: () => setSelectedCourseTab('tutor') },
                      ].map((item) => (
                        <button
                          key={item.title}
                          type="button"
                          onClick={item.action}
                          className="text-left flex items-center justify-between gap-gutter-sm p-gutter-sm rounded border border-outline-variant bg-surface hover:border-primary"
                        >
                          <div className="flex items-center gap-gutter-sm">
                            <Icon name={item.icon} className={`text-title-md ${item.tone}`} />
                            <div>
                              <p className="font-label text-label-md text-on-surface">{item.title}</p>
                              <p className="font-body text-body-sm text-on-surface-variant">
                                {item.desc}
                              </p>
                            </div>
                          </div>
                          <Icon name="arrow_forward" className="text-title-md text-on-surface-variant shrink-0" />
                        </button>
                      ))}
                    </>
                  )}
                </div>
              </section>
            </div>
          </div>
        </div>
      )}

      {/* TAB: MATERIAL */}
      {selectedCourseTab === 'material' && isStaff && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
          <section className="lg:col-span-8 bg-surface-container-lowest border border-outline-variant rounded-md shadow-sm overflow-hidden">
            <header className="px-gutter-lg py-gutter-md border-b border-outline-variant flex items-center justify-between">
              <h2 className="font-headline text-headline-sm text-on-surface">
                Training materials ({course.materials.length})
              </h2>
            </header>
            <div className="divide-y divide-outline-variant">
              {course.materials.map((m) => (
                <div
                  key={m.id}
                  className="px-gutter-lg py-gutter-md flex flex-wrap items-start justify-between gap-gutter-sm"
                >
                  <div className="flex items-start gap-gutter-sm min-w-0 flex-1">
                    <span className="inline-flex items-center justify-center w-9 h-9 rounded bg-primary-container text-primary shrink-0">
                      <Icon name="description" className="text-title-md" />
                    </span>
                    <div className="flex flex-col gap-1 min-w-0">
                      <span className="font-title text-title-md text-on-surface truncate">
                        {m.title}
                      </span>
                      <span className="font-body text-body-sm text-on-surface-variant">
                        {m.fileType} · {m.sizeLabel} · {m.pages} pages · {m.chunks} chunks · Uploaded by {m.uploadedBy}
                      </span>
                      <p className="font-body text-body-sm text-on-surface-variant">{m.summary}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-gutter-xs shrink-0">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-gutter-sm py-0.5 font-label text-label-sm ${
                        m.status === 'Processed'
                          ? 'bg-success-container text-on-success-container'
                          : m.status === 'Processing'
                          ? 'bg-warning-container text-on-warning-container'
                          : 'bg-error-container text-on-error-container'
                      }`}
                    >
                      {m.status}
                    </span>
                    <button
                      type="button"
                      aria-label={`Delete ${m.title}`}
                      onClick={() => deleteMaterial(course.id, m.id)}
                      className="inline-flex items-center justify-center w-8 h-8 rounded text-on-surface-variant hover:bg-error-container hover:text-error"
                    >
                      <Icon name="delete" className="text-title-md" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="lg:col-span-4 bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
            <h2 className="font-headline text-headline-sm text-on-surface">Upload material</h2>
            <form onSubmit={handleAddMaterial} className="flex flex-col gap-gutter-sm">
              <div className="flex flex-col gap-1">
                <label htmlFor="mat-title" className="font-label text-label-md text-on-surface">
                  File name
                </label>
                <input
                  id="mat-title"
                  type="text"
                  required
                  value={matTitle}
                  onChange={(e) => setMatTitle(e.target.value)}
                  placeholder="e.g. vector_indexing_notes.pdf"
                  className="rounded border border-outline-variant bg-surface px-gutter-sm py-gutter-xs font-body text-body-sm focus:border-primary focus:outline-none"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label htmlFor="mat-type" className="font-label text-label-md text-on-surface">
                  Format
                </label>
                <select
                  id="mat-type"
                  value={matType}
                  onChange={(e) => setMatType(e.target.value as 'PDF' | 'DOCX' | 'MD' | 'TXT')}
                  className="rounded border border-outline-variant bg-surface px-gutter-sm py-gutter-xs font-body text-body-sm focus:border-primary focus:outline-none"
                >
                  <option value="PDF">PDF</option>
                  <option value="DOCX">DOCX</option>
                  <option value="MD">Markdown</option>
                  <option value="TXT">Plain text</option>
                </select>
              </div>
              <div className="flex flex-col gap-1">
                <label htmlFor="mat-summary" className="font-label text-label-md text-on-surface">
                  Key topics covered
                </label>
                <textarea
                  id="mat-summary"
                  rows={3}
                  value={matSummary}
                  onChange={(e) => setMatSummary(e.target.value)}
                  placeholder="Short summary used to ground the AI Tutor and quiz generator..."
                  className="rounded border border-outline-variant bg-surface px-gutter-sm py-gutter-xs font-body text-body-sm focus:border-primary focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-gutter-xs rounded bg-primary text-on-primary px-gutter-md py-gutter-sm font-label text-label-md hover:bg-on-primary-container"
              >
                <Icon name="upload_file" className="text-title-md" />
                <span>Add Material</span>
              </button>
            </form>
          </section>
        </div>
      )}

      {/* TAB: QUIZZES */}
      {selectedCourseTab === 'quizzes' && (
        <section className="bg-surface-container-lowest border border-outline-variant rounded-md shadow-sm overflow-hidden">
          <header className="px-gutter-lg py-gutter-md border-b border-outline-variant flex flex-wrap items-center justify-between gap-gutter-sm">
            <div>
              <h2 className="font-headline text-headline-sm text-on-surface">Course quizzes</h2>
              <p className="font-body text-body-sm text-on-surface-variant">
                {isStaff
                  ? 'Generate AI-powered quizzes, review questions, and toggle published visibility.'
                  : 'Complete published assessments to view explanations and track scores.'}
              </p>
            </div>
            {isStaff && (
              <button
                type="button"
                onClick={() => setGenQuizOpen(true)}
                className="inline-flex items-center gap-gutter-xs rounded bg-secondary text-on-secondary px-gutter-md py-gutter-sm font-label text-label-md hover:bg-on-secondary-container"
              >
                <Icon name="auto_awesome" className="text-title-md" />
                <span>Generate AI Quiz</span>
              </button>
            )}
          </header>

          {visibleQuizzes.length === 0 ? (
            <div className="p-gutter-xl text-center text-on-surface-variant font-body text-body-sm">
              No quizzes available for this course yet.
            </div>
          ) : (
            <ul className="divide-y divide-outline-variant">
              {visibleQuizzes.map((q) => {
                const latestAttempt = q.attempts[0];
                return (
                  <li
                    key={q.id}
                    className="px-gutter-lg py-gutter-md flex flex-wrap items-center justify-between gap-gutter-sm"
                  >
                    <div className="flex flex-col gap-1">
                      <div className="flex flex-wrap items-center gap-gutter-sm">
                        <span className="font-title text-title-md text-on-surface">{q.title}</span>
                        {isStaff && (
                          <span
                            className={`rounded-full px-gutter-xs py-0.5 font-label text-label-sm ${
                              q.status === 'Published'
                                ? 'bg-success-container text-on-success-container'
                                : 'bg-secondary-container text-on-secondary-container'
                            }`}
                          >
                            {q.status}
                          </span>
                        )}
                        {latestAttempt && (
                          <span className="rounded-full bg-primary-container text-on-primary-container px-gutter-xs py-0.5 font-label text-label-sm">
                            Latest: {latestAttempt.scorePercent}%
                          </span>
                        )}
                      </div>
                      <span className="font-body text-body-sm text-on-surface-variant">
                        {q.difficulty} · {q.questions.length} questions · {q.timeLimitMin} min · Due {q.dueDate}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-gutter-xs">
                      <button
                        type="button"
                        onClick={() => setActiveQuiz(q)}
                        className="px-gutter-md py-gutter-xs rounded bg-primary text-on-primary font-label text-label-md hover:bg-on-primary-container"
                      >
                        {latestAttempt ? 'Retake Quiz' : 'Start Quiz'}
                      </button>
                      {isStaff && (
                        <>
                          <button
                            type="button"
                            onClick={() => toggleQuizStatus(q.id)}
                            className="px-gutter-sm py-gutter-xs rounded border border-outline-variant bg-surface text-on-surface font-label text-label-sm hover:bg-surface-container-low"
                          >
                            {q.status === 'Published' ? 'Unpublish' : 'Publish'}
                          </button>
                          <button
                            type="button"
                            aria-label={`Delete ${q.title}`}
                            onClick={() => deleteQuiz(q.id)}
                            className="inline-flex items-center justify-center w-8 h-8 rounded text-on-surface-variant hover:bg-error-container hover:text-error"
                          >
                            <Icon name="delete" className="text-title-md" />
                          </button>
                        </>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      )}

      {/* TAB: ASSIGNMENTS */}
      {selectedCourseTab === 'assignments' && (
        <section className="flex flex-col gap-gutter-md">
          {courseAssignments.length === 0 ? (
            <div className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-xl text-center font-body text-body-sm text-on-surface-variant">
              No assignments posted for this course yet.
            </div>
          ) : (
            courseAssignments.map((a) => (
              <article
                key={a.id}
                className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg shadow-sm flex flex-col gap-gutter-sm"
              >
                <div className="flex flex-wrap items-start justify-between gap-gutter-sm">
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-gutter-xs">
                      <h2 className="font-title text-title-md text-on-surface">{a.title}</h2>
                      <span
                        className={`rounded-full px-gutter-xs py-0.5 font-label text-label-sm ${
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
                    <p className="font-body text-body-sm text-on-surface-variant">
                      {a.description}
                    </p>
                  </div>
                  <span className="font-mono text-mono-sm text-on-surface-variant shrink-0">
                    Due {a.dueDate}
                  </span>
                </div>

                {a.submissionText && (
                  <div className="rounded bg-surface-container-low border border-outline-variant p-gutter-sm font-body text-body-sm text-on-surface">
                    Your submission: {a.submissionText}
                  </div>
                )}

                {submittingAsgId === a.id ? (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!submissionText.trim()) return;
                      submitAssignment(a.id, submissionText);
                      setSubmittingAsgId(null);
                      setSubmissionText('');
                    }}
                    className="flex flex-col gap-gutter-xs pt-gutter-xs border-t border-outline-variant"
                  >
                    <textarea
                      rows={3}
                      required
                      value={submissionText}
                      onChange={(e) => setSubmissionText(e.target.value)}
                      placeholder="Paste your assignment summary or deliverable link..."
                      className="rounded border border-outline-variant bg-surface px-gutter-sm py-gutter-xs font-body text-body-sm focus:border-primary focus:outline-none"
                    />
                    <div className="flex justify-end gap-gutter-xs">
                      <button
                        type="button"
                        onClick={() => setSubmittingAsgId(null)}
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
                        setSubmittingAsgId(a.id);
                        setSubmissionText(a.submissionText ?? '');
                      }}
                      className="font-label text-label-md text-primary hover:underline"
                    >
                      {a.submittedByMe ? 'Update Submission' : 'Submit Assignment'}
                    </button>
                  </div>
                )}
              </article>
            ))
          )}
        </section>
      )}

      {/* TAB: AI TUTOR */}
      {selectedCourseTab === 'tutor' && (
        <section className="bg-surface-container-lowest border border-outline-variant rounded-md shadow-sm overflow-hidden flex flex-col min-h-[520px]">
          <header className="px-gutter-lg py-gutter-md border-b border-outline-variant flex flex-wrap items-center justify-between gap-gutter-sm">
            <div className="flex items-center gap-gutter-sm">
              <span className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-secondary-container text-secondary">
                <Icon name="auto_awesome" className="text-title-md" />
              </span>
              <div>
                <h2 className="font-headline text-headline-sm text-on-surface">
                  AI Tutor · {course.title}
                </h2>
                <p className="font-body text-body-sm text-on-surface-variant">
                  Grounded across {course.materials.length} course material
                  {course.materials.length === 1 ? '' : 's'} with inline citations
                </p>
              </div>
            </div>
            {tutorMessages.length > 0 && (
              <button
                type="button"
                onClick={() => clearTutorHistory(course.id)}
                className="font-label text-label-sm text-on-surface-variant hover:text-error"
              >
                Clear chat
              </button>
            )}
          </header>

          <div className="flex-1 p-gutter-lg flex flex-col gap-gutter-md overflow-y-auto bg-surface/50">
            {tutorMessages.length === 0 && (
              <div className="my-auto flex flex-col items-center text-center gap-gutter-md max-w-lg mx-auto">
                <span className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-secondary-container text-secondary">
                  <Icon name="auto_awesome" className="text-headline-md" />
                </span>
                <p className="font-body text-body-md text-on-surface-variant">
                  Ask anything about {course.title}. Every response cites the matching course
                  document.
                </p>
                <div className="flex flex-wrap justify-center gap-gutter-xs">
                  {SUGGESTED_PROMPTS.map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => handleSendTutor(p)}
                      className="rounded border border-outline-variant bg-surface-container-lowest px-gutter-sm py-1 font-label text-label-sm text-on-surface hover:border-secondary"
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {tutorMessages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col gap-1 max-w-xl ${
                  msg.role === 'user' ? 'self-end items-end' : 'self-start items-start'
                }`}
              >
                <div
                  className={`rounded-md px-gutter-md py-gutter-sm font-body text-body-md flex flex-col gap-gutter-xs ${
                    msg.role === 'user'
                      ? 'bg-primary text-on-primary'
                      : msg.error
                      ? 'bg-error-container text-on-error-container border border-error/30'
                      : 'bg-surface-container-lowest border border-outline-variant text-on-surface'
                  }`}
                >
                  <p className="whitespace-pre-wrap">{msg.text}</p>
                  {msg.citation && (
                    <span className="inline-flex items-center gap-1 font-mono text-mono-sm text-primary pt-1 border-t border-outline-variant/60">
                      <Icon name="description" className="text-label-md" />
                      <span>{msg.citation}</span>
                    </span>
                  )}
                </div>
                <span className="font-label text-label-sm text-on-surface-variant">
                  {msg.timestamp}
                </span>
              </div>
            ))}

            {tutorLoading && (
              <div className="self-start rounded-md bg-surface-container-lowest border border-outline-variant px-gutter-md py-gutter-sm font-body text-body-sm text-on-surface-variant">
                Searching course materials and drafting response...
              </div>
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendTutor();
            }}
            className="p-gutter-md border-t border-outline-variant bg-surface-container-lowest flex items-center gap-gutter-sm"
          >
            <input
              type="text"
              value={tutorInput}
              onChange={(e) => setTutorInput(e.target.value)}
              placeholder={`Ask about ${course.title}...`}
              aria-label="Ask AI Tutor"
              className="flex-1 rounded border border-outline-variant bg-surface text-on-surface px-gutter-md py-gutter-sm font-body text-body-md focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
            />
            <button
              type="submit"
              disabled={tutorLoading || !tutorInput.trim()}
              className="inline-flex items-center gap-gutter-xs rounded bg-primary text-on-primary px-gutter-md py-gutter-sm font-label text-label-md hover:bg-on-primary-container disabled:opacity-50"
            >
              <Icon name="send" className="text-title-md" />
              <span className="hidden sm:inline">Send</span>
            </button>
          </form>
        </section>
      )}

      {/* TAB: LEARNERS */}
      {selectedCourseTab === 'learners' && isStaff && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
          <section className="lg:col-span-8 bg-surface-container-lowest border border-outline-variant rounded-md shadow-sm overflow-hidden">
            <header className="px-gutter-lg py-gutter-md border-b border-outline-variant">
              <h2 className="font-headline text-headline-sm text-on-surface">
                Enrolled learners ({enrolledMembers.length})
              </h2>
            </header>
            {enrolledMembers.length === 0 ? (
              <p className="p-gutter-lg font-body text-body-sm text-on-surface-variant">
                No individual learners assigned yet.
              </p>
            ) : (
              <ul className="divide-y divide-outline-variant">
                {enrolledMembers.map((m) => (
                  <li
                    key={m.id}
                    className="px-gutter-lg py-gutter-md flex items-center justify-between gap-gutter-sm"
                  >
                    <div className="flex items-center gap-gutter-sm">
                      <span className="w-9 h-9 rounded-full bg-primary text-on-primary flex items-center justify-center font-label text-label-sm">
                        {m.initials}
                      </span>
                      <div>
                        <p className="font-title text-title-md text-on-surface">{m.name}</p>
                        <p className="font-body text-body-sm text-on-surface-variant">{m.email}</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeLearnerFromCourse(course.id, m.id)}
                      className="font-label text-label-sm text-error hover:underline"
                    >
                      Remove
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="lg:col-span-4 bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg shadow-sm flex flex-col gap-gutter-sm">
            <h2 className="font-headline text-headline-sm text-on-surface">Add learner</h2>
            {unenrolledLearners.length === 0 ? (
              <p className="font-body text-body-sm text-on-surface-variant">
                All organisation learners are already enrolled in this course.
              </p>
            ) : (
              unenrolledLearners.map((m) => (
                <div
                  key={m.id}
                  className="flex items-center justify-between gap-gutter-sm rounded border border-outline-variant bg-surface p-gutter-sm"
                >
                  <div className="min-w-0">
                    <p className="font-label text-label-md text-on-surface truncate">{m.name}</p>
                    <p className="font-body text-body-sm text-on-surface-variant truncate">
                      {m.email}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => enrollLearnerInCourse(course.id, m.id)}
                    className="px-gutter-sm py-1 rounded bg-primary text-on-primary font-label text-label-sm shrink-0"
                  >
                    Enroll
                  </button>
                </div>
              ))
            )}
          </section>
        </div>
      )}

      {/* Manage Topics Modal */}
      {topicModalOpen && (
        <div className="fixed inset-0 z-40 bg-on-surface/40 backdrop-blur-[1px] flex items-center justify-center p-gutter-md">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="topics-modal-title"
            className="w-full max-w-xl bg-surface-container-lowest border border-outline-variant rounded-md shadow-xl p-gutter-lg flex flex-col gap-gutter-md max-h-[85vh] overflow-y-auto"
          >
            <header className="flex items-center justify-between">
              <h2 id="topics-modal-title" className="font-headline text-headline-sm text-on-surface">
                Manage course topics
              </h2>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setTopicModalOpen(false)}
                className="w-8 h-8 inline-flex items-center justify-center rounded hover:bg-surface-container-low"
              >
                <Icon name="close" className="text-title-md" />
              </button>
            </header>

            <div className="divide-y divide-outline-variant border border-outline-variant rounded">
              {course.topics.map((t, idx) => (
                <div key={t.id} className="px-gutter-sm py-gutter-sm flex items-center justify-between gap-gutter-sm">
                  <div className="flex items-center gap-gutter-sm min-w-0">
                    <span className="font-mono text-mono-sm text-primary">
                      {String(t.order).padStart(2, '0')}
                    </span>
                    <span className="font-body text-body-sm text-on-surface truncate">
                      {t.title}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => moveTopic(course.id, t.id, 'up')}
                      aria-label="Move topic up"
                      className="w-7 h-7 inline-flex items-center justify-center rounded border border-outline-variant disabled:opacity-40"
                    >
                      <Icon name="arrow_upward" className="text-body-md" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === course.topics.length - 1}
                      onClick={() => moveTopic(course.id, t.id, 'down')}
                      aria-label="Move topic down"
                      className="w-7 h-7 inline-flex items-center justify-center rounded border border-outline-variant disabled:opacity-40"
                    >
                      <Icon name="arrow_downward" className="text-body-md" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteTopic(course.id, t.id)}
                      aria-label="Delete topic"
                      className="w-7 h-7 inline-flex items-center justify-center rounded text-error hover:bg-error-container"
                    >
                      <Icon name="delete" className="text-body-md" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newTopicTitle.trim()) return;
                addTopic(course.id, newTopicTitle, newTopicSummary);
                setNewTopicTitle('');
                setNewTopicSummary('');
              }}
              className="flex flex-col gap-gutter-xs pt-gutter-sm border-t border-outline-variant"
            >
              <label htmlFor="new-topic-title" className="font-label text-label-md text-on-surface">
                Add new topic
              </label>
              <input
                id="new-topic-title"
                type="text"
                required
                value={newTopicTitle}
                onChange={(e) => setNewTopicTitle(e.target.value)}
                placeholder="Topic title"
                className="rounded border border-outline-variant bg-surface px-gutter-sm py-gutter-xs font-body text-body-sm"
              />
              <input
                type="text"
                value={newTopicSummary}
                onChange={(e) => setNewTopicSummary(e.target.value)}
                placeholder="Brief summary (optional)"
                className="rounded border border-outline-variant bg-surface px-gutter-sm py-gutter-xs font-body text-body-sm"
              />
              <div className="flex justify-end gap-gutter-xs pt-1">
                <button
                  type="button"
                  onClick={() => setTopicModalOpen(false)}
                  className="px-gutter-md py-1.5 rounded border border-outline-variant font-label text-label-sm"
                >
                  Done
                </button>
                <button
                  type="submit"
                  className="px-gutter-md py-1.5 rounded bg-primary text-on-primary font-label text-label-sm"
                >
                  Add Topic
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Course Modal */}
      {editOpen && (
        <div className="fixed inset-0 z-40 bg-on-surface/40 backdrop-blur-[1px] flex items-center justify-center p-gutter-md">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="edit-modal-title"
            className="w-full max-w-lg bg-surface-container-lowest border border-outline-variant rounded-md shadow-xl p-gutter-lg flex flex-col gap-gutter-md"
          >
            <header className="flex items-start justify-between gap-gutter-sm">
              <div className="flex flex-col gap-gutter-xs">
                <h2 id="edit-modal-title" className="font-headline text-headline-sm text-on-surface">
                  Edit course
                </h2>
                <p className="font-body text-body-sm text-on-surface-variant">
                  Update the basic information for this course.
                </p>
              </div>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setEditOpen(false)}
                className="w-8 h-8 inline-flex items-center justify-center rounded hover:bg-surface-container-low"
              >
                <Icon name="close" className="text-title-md" />
              </button>
            </header>

            {editError && (
              <div
                role="alert"
                className="rounded bg-error-container text-on-error-container px-gutter-sm py-gutter-xs font-body text-body-sm"
              >
                {editError}
              </div>
            )}

            <form onSubmit={handleSaveCourse} className="flex flex-col gap-gutter-md" noValidate>
              <div className="flex flex-col gap-gutter-xs">
                <label htmlFor="edit-title-input" className="font-label text-label-md text-on-surface">
                  Course title <span className="text-error">*</span>
                </label>
                <input
                  id="edit-title-input"
                  type="text"
                  required
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="w-full rounded border border-outline-variant bg-surface px-gutter-md py-gutter-sm font-body text-body-md focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                />
              </div>
              <div className="flex flex-col gap-gutter-xs">
                <label htmlFor="edit-desc-input" className="font-label text-label-md text-on-surface">
                  Course description
                </label>
                <textarea
                  id="edit-desc-input"
                  rows={4}
                  value={editDesc}
                  onChange={(e) => setEditDesc(e.target.value)}
                  className="w-full rounded border border-outline-variant bg-surface px-gutter-md py-gutter-sm font-body text-body-md focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                />
              </div>
              <footer className="flex items-center justify-end gap-gutter-sm pt-gutter-sm border-t border-outline-variant">
                <button
                  type="button"
                  onClick={() => setEditOpen(false)}
                  className="px-gutter-md py-gutter-sm rounded border border-outline-variant font-label text-label-md"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-gutter-md py-gutter-sm rounded bg-primary text-on-primary font-label text-label-md hover:bg-on-primary-container"
                >
                  Save Changes
                </button>
              </footer>
            </form>
          </div>
        </div>
      )}

      {/* Delete Course Confirmation */}
      {deleteOpen && (
        <div className="fixed inset-0 z-40 bg-on-surface/40 backdrop-blur-[1px] flex items-center justify-center p-gutter-md">
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-modal-title"
            className="w-full max-w-md bg-surface-container-lowest border border-outline-variant rounded-md shadow-xl p-gutter-lg flex flex-col gap-gutter-md"
          >
            <div className="flex items-start gap-gutter-sm">
              <span className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-error-container text-error shrink-0">
                <Icon name="delete" className="text-title-md" />
              </span>
              <div className="flex flex-col gap-gutter-xs">
                <h2 id="delete-modal-title" className="font-headline text-headline-sm text-on-surface">
                  Delete course?
                </h2>
                <p className="font-label text-label-md text-on-surface">{course.title}</p>
                <p className="font-body text-body-sm text-on-surface-variant">
                  Deleting this course will permanently remove the course and its associated
                  content, including topics, materials, quizzes and learner enrolments. This action
                  cannot be undone.
                </p>
              </div>
            </div>
            <footer className="flex items-center justify-end gap-gutter-sm pt-gutter-sm border-t border-outline-variant">
              <button
                type="button"
                onClick={() => setDeleteOpen(false)}
                className="px-gutter-md py-gutter-sm rounded border border-outline-variant font-label text-label-md"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  deleteCourse(course.id);
                  setDeleteOpen(false);
                  navigate('courses');
                }}
                className="px-gutter-md py-gutter-sm rounded bg-error text-on-error font-label text-label-md hover:opacity-90"
              >
                Delete Course
              </button>
            </footer>
          </div>
        </div>
      )}

      {activeQuiz && (
        <QuizPlayerModal quiz={activeQuiz} onClose={() => setActiveQuiz(null)} />
      )}
      {genQuizOpen && (
        <GenerateQuizModal course={course} onClose={() => setGenQuizOpen(false)} />
      )}
    </WorkspaceShell>
  );
}
