import type { Course, User } from "../../types";
import { CourseArtwork } from "../CourseArtwork";
import { Icon } from "../Icon";
import { Modal } from "../Modal";

type CourseDetailsModalProps = {
  course: Course;
  index: number;
  user: User | null;
  onClose: () => void;
  onEnroll: (course: Course) => void;
};

export function CourseDetailsModal({
  course,
  index,
  user,
  onClose,
  onEnroll,
}: CourseDetailsModalProps) {
  const enrolled = !!user?.courseEnrolledIn?.includes(course._id);

  return (
    <Modal
      labelledBy="course-title"
      className="course-modal"
      closeLabel="Close course details"
      onClose={onClose}
    >
      <CourseArtwork course={course} index={index} detail />
      <div className="course-detail-copy">
        <span className="course-category">{course.category || "General"}</span>
        <h2 id="course-title">{course.title}</h2>
        <p>
          {course.description ||
            "Learn practical skills with clear, focused lessons."}
        </p>
        {course.instructor && (
          <p className="course-instructor">
            Taught by <strong>{course.instructor}</strong>
          </p>
        )}
        <div className="detail-meta">
          <span>
            <Icon name="clock" size={17} />
            {course.duration ? `${course.duration} hours` : "Self-paced"}
          </span>
          <span>
            <Icon name="book" size={17} />
            {course.lectures?.length || 0} lessons
          </span>
          <strong>{course.price ? `$${course.price}` : "Free"}</strong>
        </div>
        {!!course.lectures?.length && (
          <div className="lesson-list">
            <h3>Course lessons</h3>
            {course.lectures.map((lecture, lessonIndex) => (
              <div
                className="lesson-row"
                key={lecture._id || `${lecture.title}-${lessonIndex}`}
              >
                <span className="lesson-number">{lessonIndex + 1}</span>
                <div>
                  <strong>
                    {lecture.title || `Lesson ${lessonIndex + 1}`}
                  </strong>
                  {lecture.description && <small>{lecture.description}</small>}
                </div>
                {lecture.videoUrl && (
                  <a
                    href={lecture.videoUrl}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`Open ${lecture.title || `lesson ${lessonIndex + 1}`}`}
                  >
                    <Icon name="external" size={16} />
                  </a>
                )}
              </div>
            ))}
          </div>
        )}
        <button
          className="primary-button modal-submit"
          onClick={() => onEnroll(course)}
        >
          {enrolled
            ? "Open in My Learning"
            : user
              ? `Enroll ${course.price ? `— $${course.price}` : "for free"}`
              : "Log in to enroll"}
        </button>
      </div>
    </Modal>
  );
}
