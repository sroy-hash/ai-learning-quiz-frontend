import React, { useMemo, useState } from 'react';
import { WorkspaceShell } from '../components/WorkspaceShell';
import { Icon } from '../components/Icon';
import { useApp } from '../context/AppContext';
import { Course } from '../types';

export function CourseListScreen() {
  const { data, currentUser, navigate, createCourse, updateCourse, deleteCourse } = useApp();
  const role = currentUser?.role ?? 'admin';
  const isStaff = role === 'admin' || role === 'trainer';

  const [searchQuery, setSearchQuery] = useState('');
  const [sortOrder, setSortOrder] = useState<'az' | 'za'>('az');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [titleInput, setTitleInput] = useState('');
  const [descInput, setDescInput] = useState('');
  const [formError, setFormError] = useState('');

  const [deletingCourse, setDeletingCourse] = useState<Course | null>(null);

  const filtered = useMemo(() => {
    const base = isStaff
      ? data.courses
      : data.courses.filter(
          (c) =>
            currentUser?.enrolledCourseIds.includes(c.id) ||
            c.enrolledMemberIds.includes(currentUser?.id ?? '')
        );
    return base
      .filter(
        (c) =>
          c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          c.description.toLowerCase().includes(searchQuery.toLowerCase())
      )
      .sort((a, b) =>
        sortOrder === 'az' ? a.title.localeCompare(b.title) : b.title.localeCompare(a.title)
      );
  }, [data.courses, isStaff, currentUser, searchQuery, sortOrder]);

  const openCreate = () => {
    setEditingCourse(null);
    setTitleInput('');
    setDescInput('');
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (course: Course) => {
    setOpenMenuId(null);
    setEditingCourse(course);
    setTitleInput(course.title);
    setDescInput(course.description);
    setFormError('');
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!titleInput.trim()) {
      setFormError('Course title is required.');
      return;
    }
    if (editingCourse) {
      updateCourse(editingCourse.id, titleInput, descInput);
    } else {
      createCourse(titleInput, descInput);
    }
    setModalOpen(false);
  };

  return (
    <WorkspaceShell breadcrumbs={[{ label: 'Workspace' }, { label: 'Courses' }]}>
      {/* Page Header */}
      <section className="flex flex-wrap items-center justify-between gap-gutter-md">
        <div className="flex flex-col gap-gutter-xs">
          <h1 className="font-headline text-display-lg-mobile md:text-headline-lg text-on-surface text-balance">
            {isStaff ? 'Courses' : 'My Courses'}
          </h1>
          <p className="font-body text-body-md text-on-surface-variant text-pretty">
            {isStaff
              ? "Create, organise and manage your organisation's learning courses."
              : 'Explore your enrolled courses and continue your learning journey.'}
          </p>
        </div>

        {isStaff && (
          <button
            type="button"
            onClick={openCreate}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-gutter-xs rounded bg-primary text-on-primary px-gutter-md py-gutter-sm font-label text-label-lg hover:bg-on-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
          >
            <Icon name="add" className="text-title-md" />
            <span>New Course</span>
          </button>
        )}
      </section>

      {/* Search & Controls Toolbar */}
      <section
        aria-label="Course search and display controls"
        className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-sm md:p-gutter-md shadow-sm flex flex-wrap items-center justify-between gap-gutter-sm md:gap-gutter-md"
      >
        <div className="flex flex-wrap items-center gap-gutter-sm flex-1 min-w-[240px]">
          <div className="relative flex-1 max-w-md min-w-[200px]">
            <Icon
              name="search"
              className="text-title-md text-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search courses..."
              aria-label="Search courses"
              className="w-full rounded border border-outline-variant bg-surface text-on-surface pl-10 pr-9 py-gutter-xs font-body text-body-md placeholder:text-on-surface-variant focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-2 top-1/2 -translate-y-1/2 inline-flex items-center justify-center w-6 h-6 rounded text-on-surface-variant hover:text-on-surface"
              >
                <Icon name="close" className="text-body-md" />
              </button>
            )}
          </div>
          <span className="font-label text-label-md text-on-surface-variant tabular-nums">
            {filtered.length} {filtered.length === 1 ? 'course' : 'courses'}
          </span>
        </div>

        <div className="flex items-center gap-gutter-sm">
          <label htmlFor="course-sort-select" className="sr-only">
            Sort courses
          </label>
          <select
            id="course-sort-select"
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value as 'az' | 'za')}
            className="rounded border border-outline-variant bg-surface text-on-surface pl-gutter-sm pr-gutter-lg py-gutter-xs font-label text-label-md focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
          >
            <option value="az">Name A–Z</option>
            <option value="za">Name Z–A</option>
          </select>

          <div
            className="hidden sm:inline-flex items-center bg-surface-container-low p-1 rounded border border-outline-variant"
            role="group"
            aria-label="View mode"
          >
            <button
              type="button"
              aria-label="Grid view"
              aria-pressed={viewMode === 'grid'}
              onClick={() => setViewMode('grid')}
              className={`inline-flex items-center justify-center w-8 h-8 rounded-sm border ${
                viewMode === 'grid'
                  ? 'bg-surface-container-lowest text-primary border-outline-variant'
                  : 'text-on-surface-variant border-transparent hover:text-on-surface'
              }`}
            >
              <Icon name="grid_view" className="text-title-md" />
            </button>
            <button
              type="button"
              aria-label="List view"
              aria-pressed={viewMode === 'list'}
              onClick={() => setViewMode('list')}
              className={`inline-flex items-center justify-center w-8 h-8 rounded-sm border ${
                viewMode === 'list'
                  ? 'bg-surface-container-lowest text-primary border-outline-variant'
                  : 'text-on-surface-variant border-transparent hover:text-on-surface'
              }`}
            >
              <Icon name="view_list" className="text-title-md" />
            </button>
          </div>
        </div>
      </section>

      {/* Course Grid / List */}
      {filtered.length === 0 ? (
        <section className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-xl text-center flex flex-col items-center justify-center gap-gutter-md">
          <span className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-surface-container-low text-on-surface-variant">
            <Icon name="menu_book" className="text-headline-md" />
          </span>
          <div className="flex flex-col gap-gutter-xs max-w-md">
            <h2 className="font-headline text-headline-sm text-on-surface">
              {searchQuery ? 'No courses found' : isStaff ? 'No courses yet' : 'No courses assigned yet'}
            </h2>
            <p className="font-body text-body-md text-on-surface-variant">
              {searchQuery
                ? 'Try searching with a different keyword.'
                : isStaff
                ? 'Create your first course to get started.'
                : 'Your enrolled courses will appear here. Contact your trainer or administrator for access.'}
            </p>
          </div>
          {searchQuery ? (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="inline-flex items-center justify-center rounded bg-primary text-on-primary px-gutter-md py-gutter-sm font-label text-label-lg hover:bg-on-primary-container"
            >
              Clear Search
            </button>
          ) : isStaff ? (
            <button
              type="button"
              onClick={openCreate}
              className="inline-flex items-center justify-center rounded bg-primary text-on-primary px-gutter-md py-gutter-sm font-label text-label-lg hover:bg-on-primary-container"
            >
              Create Course
            </button>
          ) : null}
        </section>
      ) : (
        <section
          aria-label="Courses list"
          className={
            viewMode === 'grid'
              ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-md items-stretch'
              : 'flex flex-col gap-gutter-sm'
          }
        >
          {filtered.map((course) => {
            const quizCount = data.quizzes.filter((q) => q.courseId === course.id).length;
            const accentClass =
              course.accent === 'secondary'
                ? 'bg-secondary-container text-secondary'
                : 'bg-primary-container text-primary';
            const ctaLabel = isStaff ? 'Manage Course' : 'Open Course';

            const menuEl = isStaff ? (
              <div className="relative">
                <button
                  type="button"
                  aria-label={`Course actions for ${course.title}`}
                  onClick={() =>
                    setOpenMenuId((prev) => (prev === course.id ? null : course.id))
                  }
                  className="inline-flex items-center justify-center w-8 h-8 rounded text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface"
                >
                  <Icon name="more_vert" className="text-title-md" />
                </button>
                {openMenuId === course.id && (
                  <div className="absolute right-0 top-9 w-48 bg-surface-container-lowest border border-outline-variant rounded-md shadow-lg p-gutter-xs flex flex-col gap-gutter-xs z-20 text-left">
                    <button
                      type="button"
                      onClick={() => {
                        setOpenMenuId(null);
                        navigate('course-detail', { courseId: course.id });
                      }}
                      className="text-left px-gutter-sm py-gutter-xs rounded text-body-sm text-on-surface hover:bg-surface-container-low"
                    >
                      Open Course
                    </button>
                    <button
                      type="button"
                      onClick={() => openEdit(course)}
                      className="text-left px-gutter-sm py-gutter-xs rounded text-body-sm text-on-surface hover:bg-surface-container-low"
                    >
                      Edit Course
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setOpenMenuId(null);
                        navigate('course-detail', { courseId: course.id, tab: 'learners' });
                      }}
                      className="text-left px-gutter-sm py-gutter-xs rounded text-body-sm text-on-surface hover:bg-surface-container-low"
                    >
                      Manage Learners
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setOpenMenuId(null);
                        navigate('course-detail', { courseId: course.id, tab: 'material' });
                      }}
                      className="text-left px-gutter-sm py-gutter-xs rounded text-body-sm text-on-surface hover:bg-surface-container-low"
                    >
                      Manage Materials
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setOpenMenuId(null);
                        setDeletingCourse(course);
                      }}
                      className="text-left px-gutter-sm py-gutter-xs rounded text-body-sm text-error hover:bg-error-container"
                    >
                      Delete Course
                    </button>
                  </div>
                )}
              </div>
            ) : null;

            if (viewMode === 'list') {
              return (
                <article
                  key={course.id}
                  className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-md shadow-sm hover:border-primary flex flex-wrap items-center justify-between gap-gutter-md"
                >
                  <div className="flex items-center gap-gutter-md min-w-0 flex-1">
                    <span
                      className={`inline-flex items-center justify-center w-10 h-10 rounded shrink-0 ${accentClass}`}
                    >
                      <Icon name={course.icon} className="text-title-md" />
                    </span>
                    <div className="flex flex-col min-w-0">
                      <h2 className="font-title text-title-md text-on-surface truncate">
                        {course.title}
                      </h2>
                      <p className="font-body text-body-sm text-on-surface-variant line-clamp-1">
                        {course.description}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-gutter-md shrink-0">
                    <div className="flex items-center gap-gutter-sm font-label text-label-sm text-on-surface-variant tabular-nums">
                      <span>{course.topics.length} topics</span>
                      <span>·</span>
                      <span>{quizCount} quizzes</span>
                      {isStaff && (
                        <>
                          <span>·</span>
                          <span>{course.enrolledCount} learners</span>
                        </>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => navigate('course-detail', { courseId: course.id })}
                      className="inline-flex items-center justify-center rounded bg-primary text-on-primary px-gutter-md py-gutter-xs font-label text-label-md hover:bg-on-primary-container"
                    >
                      {ctaLabel}
                    </button>
                    {menuEl}
                  </div>
                </article>
              );
            }

            return (
              <article
                key={course.id}
                className="h-full bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-md md:p-gutter-lg shadow-sm hover:border-primary flex flex-col justify-between gap-gutter-md"
              >
                <div className="flex flex-col gap-gutter-sm">
                  <div className="flex items-start justify-between gap-gutter-sm">
                    <span
                      className={`inline-flex items-center justify-center w-10 h-10 rounded ${accentClass}`}
                    >
                      <Icon name={course.icon} className="text-title-md" />
                    </span>
                    {menuEl}
                  </div>
                  <div className="flex flex-col gap-gutter-xs">
                    <h2 className="font-headline text-headline-sm text-on-surface">
                      {course.title}
                    </h2>
                    <p className="font-body text-body-sm text-on-surface-variant line-clamp-2">
                      {course.description}
                    </p>
                  </div>
                  <p className="font-label text-label-sm text-on-surface-variant">
                    By {course.creator}
                  </p>
                </div>

                <div className="flex flex-col gap-gutter-sm pt-gutter-sm border-t border-outline-variant">
                  <div className="flex items-center justify-between gap-gutter-xs font-label text-label-sm text-on-surface-variant tabular-nums">
                    <span>{course.topics.length} topics</span>
                    <span>{quizCount} quizzes</span>
                    {isStaff && <span>{course.enrolledCount} learners</span>}
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate('course-detail', { courseId: course.id })}
                    className="w-full inline-flex items-center justify-center rounded bg-primary text-on-primary px-gutter-md py-gutter-sm font-label text-label-md hover:bg-on-primary-container"
                  >
                    {ctaLabel}
                  </button>
                </div>
              </article>
            );
          })}
        </section>
      )}

      {/* Pagination Bar */}
      {filtered.length > 0 && (
        <nav
          aria-label="Course pagination"
          className="flex items-center justify-between gap-gutter-md pt-gutter-sm border-t border-outline-variant"
        >
          <span className="font-body text-body-sm text-on-surface-variant tabular-nums">
            Showing 1–{filtered.length} of {filtered.length} courses
          </span>
          <div className="flex items-center gap-gutter-xs">
            <button
              type="button"
              disabled
              className="px-gutter-sm py-gutter-xs rounded border border-outline-variant bg-surface-container-lowest text-on-surface-variant font-label text-label-md disabled:opacity-50"
            >
              Previous
            </button>
            <span className="px-gutter-sm py-gutter-xs rounded bg-primary text-on-primary font-label text-label-md tabular-nums">
              1
            </span>
            <button
              type="button"
              disabled
              className="px-gutter-sm py-gutter-xs rounded border border-outline-variant bg-surface-container-lowest text-on-surface-variant font-label text-label-md disabled:opacity-50"
            >
              Next
            </button>
          </div>
        </nav>
      )}

      {/* Create / Edit Course Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-40 bg-on-surface/40 backdrop-blur-[1px] flex items-center justify-center p-gutter-md">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="course-modal-title"
            className="w-full max-w-lg bg-surface-container-lowest border border-outline-variant rounded-md shadow-xl p-gutter-lg flex flex-col gap-gutter-md"
          >
            <header className="flex items-start justify-between gap-gutter-sm">
              <div className="flex flex-col gap-gutter-xs">
                <h2
                  id="course-modal-title"
                  className="font-headline text-headline-sm text-on-surface"
                >
                  {editingCourse ? 'Edit course' : 'Create a new course'}
                </h2>
                <p className="font-body text-body-sm text-on-surface-variant">
                  {editingCourse
                    ? 'Update course title and description.'
                    : 'Set up a new course for your organisation.'}
                </p>
              </div>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setModalOpen(false)}
                className="inline-flex items-center justify-center w-8 h-8 rounded text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface"
              >
                <Icon name="close" className="text-title-md" />
              </button>
            </header>

            {formError && (
              <div
                role="alert"
                className="rounded bg-error-container text-on-error-container px-gutter-sm py-gutter-xs font-body text-body-sm flex items-center gap-gutter-xs"
              >
                <Icon name="error" className="text-title-md shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleSave} className="flex flex-col gap-gutter-md" noValidate>
              <div className="flex flex-col gap-gutter-xs">
                <label
                  htmlFor="course-title-input"
                  className="font-label text-label-md text-on-surface"
                >
                  Course title <span className="text-error">*</span>
                </label>
                <input
                  id="course-title-input"
                  type="text"
                  required
                  value={titleInput}
                  onChange={(e) => setTitleInput(e.target.value)}
                  placeholder="e.g. Generative AI Training"
                  className="w-full rounded border border-outline-variant bg-surface text-on-surface px-gutter-md py-gutter-sm font-body text-body-md focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                />
              </div>

              <div className="flex flex-col gap-gutter-xs">
                <label
                  htmlFor="course-desc-input"
                  className="font-label text-label-md text-on-surface"
                >
                  Course description
                </label>
                <textarea
                  id="course-desc-input"
                  rows={3}
                  value={descInput}
                  onChange={(e) => setDescInput(e.target.value)}
                  placeholder="Brief summary of what learners will master..."
                  className="w-full rounded border border-outline-variant bg-surface text-on-surface px-gutter-md py-gutter-sm font-body text-body-md focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                />
              </div>

              <footer className="flex items-center justify-end gap-gutter-sm pt-gutter-sm border-t border-outline-variant">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-gutter-md py-gutter-sm rounded border border-outline-variant bg-surface-container-lowest text-on-surface font-label text-label-md hover:bg-surface-container-low"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-gutter-md py-gutter-sm rounded bg-primary text-on-primary font-label text-label-md hover:bg-on-primary-container"
                >
                  {editingCourse ? 'Save Changes' : 'Create Course'}
                </button>
              </footer>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deletingCourse && (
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
                <h2
                  id="delete-modal-title"
                  className="font-headline text-headline-sm text-on-surface"
                >
                  Delete course?
                </h2>
                <p className="font-label text-label-md text-on-surface">{deletingCourse.title}</p>
                <p className="font-body text-body-sm text-on-surface-variant">
                  Deleting this course will permanently remove the course and its associated
                  content. This action cannot be undone.
                </p>
              </div>
            </div>
            <footer className="flex items-center justify-end gap-gutter-sm pt-gutter-sm border-t border-outline-variant">
              <button
                type="button"
                onClick={() => setDeletingCourse(null)}
                className="px-gutter-md py-gutter-sm rounded border border-outline-variant bg-surface-container-lowest text-on-surface font-label text-label-md hover:bg-surface-container-low"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  deleteCourse(deletingCourse.id);
                  setDeletingCourse(null);
                }}
                className="px-gutter-md py-gutter-sm rounded bg-error text-on-error font-label text-label-md hover:opacity-90"
              >
                Delete Course
              </button>
            </footer>
          </div>
        </div>
      )}
    </WorkspaceShell>
  );
}
