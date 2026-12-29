import type { Course } from "../types";
import { CourseCard } from "../components/CourseCard";
import { Icon } from "../components/Icon";

type LearningPageProps = {
  courses: Course[];
  loading: boolean;
  error: string;
  onRetry: () => void;
  onExplore: () => void;
  onCourseOpen: (course: Course) => void;
};

export function LearningPage({
  courses,
  loading,
  error,
  onRetry,
  onExplore,
  onCourseOpen,
}: LearningPageProps) {
  return (
    <main className="dashboard-page mx-auto w-full max-w-[1204px]">
      <div className="page-heading">
        <div>
          <span className="eyebrow">Keep growing</span>
          <h2>My Learning</h2>
          <p className="page-subtitle">
            Courses you have enrolled in are collected here.
          </p>
        </div>
        <button
          className="secondary-button inline-flex items-center gap-2"
          onClick={onExplore}
        >
          Explore courses <Icon name="arrow" size={16} />
        </button>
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
        <div className="course-grid" aria-label="Loading your courses">
          {[1, 2, 3].map((item) => (
            <div className="course-card skeleton" key={item} />
          ))}
        </div>
      ) : courses.length ? (
        <div className="course-grid">
          {courses.map((course, index) => (
            <CourseCard
              key={course._id}
              course={course}
              index={index}
              enrolled
              onOpen={() => onCourseOpen(course)}
            />
          ))}
        </div>
      ) : (
        <div className="empty-state large">
          <Icon name="book" size={36} />
          <h3>Your learning journey starts here</h3>
          <p>Enroll in a course and it will appear in this space.</p>
          <button className="primary-button" onClick={onExplore}>
            Browse courses
          </button>
        </div>
      )}
    </main>
  );
}
