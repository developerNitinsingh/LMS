import type { Course } from "../types";
import { Icon } from "../components/Icon";

type TeachingPageProps = {
  courses: Course[];
  catalogCount: number;
  loading: boolean;
  error: string;
  onCreate: () => void;
  onRetry: () => void;
  onEdit: (course: Course) => void;
  onManageLessons: (course: Course) => void;
  onRoster: (course: Course) => void;
  onDelete: (course: Course) => void;
};

export function TeachingPage({
  courses,
  catalogCount,
  loading,
  error,
  onCreate,
  onRetry,
  onEdit,
  onManageLessons,
  onRoster,
  onDelete,
}: TeachingPageProps) {
  return (
    <main className="dashboard-page mx-auto w-full max-w-[1204px]">
      <div className="page-heading">
        <div>
          <span className="eyebrow">Creator workspace</span>
          <h2>Your courses</h2>
          <p className="page-subtitle">
            Create and manage courses published under your account.
          </p>
        </div>
        <button className="primary-button inline-flex items-center gap-2" onClick={onCreate}>
          <Icon name="plus" size={18} /> Create course
        </button>
      </div>
      <div className="stats-row">
        <div>
          <small>Your courses</small>
          <strong>{courses.length}</strong>
        </div>
        <div>
          <small>Catalog courses</small>
          <strong>{catalogCount}</strong>
        </div>
        <div className="stats-note">
          <small>Creator access</small>
          <strong>Manage &amp; publish</strong>
        </div>
      </div>
      {error && (
        <div className="inline-alert" role="alert">
          <span>{error}</span>
          <button type="button" onClick={onRetry}>
            Retry
          </button>
        </div>
      )}
      {loading ? (
        <div className="dashboard-loading">Loading your courses…</div>
      ) : courses.length ? (
        <div className="course-table">
          <div className="table-head">
            <span>Course</span>
            <span>Category</span>
            <span>Price</span>
            <span>Manage</span>
          </div>
          {courses.map((course, index) => (
            <div className="table-row" key={course._id}>
              <div className="table-course">
                {course.imageUrl ? (
                  <img className="course-thumb" src={course.imageUrl} alt="" />
                ) : (
                  <span
                    className={`course-thumb tone-${index % 4}`}
                    aria-hidden="true"
                  />
                )}
                <div>
                  <b>{course.title}</b>
                  <small>
                    {course.lectures?.length || 0} lessons ·{" "}
                    {course.duration
                      ? `${course.duration} hours`
                      : "Self-paced"}
                  </small>
                </div>
              </div>
              <span>{course.category || "General"}</span>
              <span>{course.price ? `$${course.price}` : "Free"}</span>
              <div className="table-actions">
                <button
                  type="button"
                  className="table-action"
                  onClick={() => onEdit(course)}
                  aria-label={`Edit ${course.title}`}
                  title="Edit course"
                >
                  <Icon name="edit" size={17} />
                </button>
                <button
                  type="button"
                  className="table-action table-action-label"
                  onClick={() => onManageLessons(course)}
                  aria-label={`Add lecture to ${course.title}`}
                  title="Add lecture"
                >
                  <Icon name="book" size={17} />
                  <span>Add lecture</span>
                </button>
                <button
                  type="button"
                  className="table-action"
                  onClick={() => onRoster(course)}
                  aria-label={`View learners in ${course.title}`}
                  title="View enrolled learners"
                >
                  <Icon name="users" size={17} />
                </button>
                <button
                  type="button"
                  className="table-action danger"
                  onClick={() => onDelete(course)}
                  aria-label={`Delete ${course.title}`}
                  title="Delete course"
                >
                  <Icon name="trash" size={17} />
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="empty-state large">
          <Icon name="book" size={36} />
          <h3>Share what you know</h3>
          <p>Create your first course to make it available in the catalog.</p>
          <button
            className="primary-button inline-flex items-center gap-2"
            onClick={onCreate}
          >
            <Icon name="plus" size={17} /> Create your first course
          </button>
        </div>
      )}
    </main>
  );
}
