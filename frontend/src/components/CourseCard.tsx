import type { Course } from "../types";
import { CourseArtwork } from "./CourseArtwork";
import { Icon } from "./Icon";

type CourseCardProps = {
  course: Course;
  index: number;
  enrolled: boolean;
  onOpen: () => void;
};

export function CourseCard({
  course,
  index,
  enrolled,
  onOpen,
}: CourseCardProps) {
  return (
    <article className="course-card group">
      <CourseArtwork course={course} index={index} />
      {enrolled && <span className="enrolled-label">Enrolled</span>}
      <div className="course-info">
        <span className="course-category">{course.category || "General"}</span>
        <h3>{course.title}</h3>
        <p>
          {course.description ||
            "A practical course to help you build useful skills."}
        </p>
        <div className="course-meta">
          <span className="inline-flex items-center gap-1">
            <Icon name="clock" size={15} />
            {course.duration ? `${course.duration} hours` : "Self-paced"}
          </span>
          <strong>{course.price ? `$${course.price}` : "Free"}</strong>
        </div>
        <button
          className="course-open-button inline-flex items-center justify-between"
          type="button"
          onClick={onOpen}
          aria-label={`${enrolled ? "View" : "Explore"} ${course.title}`}
        >
          {enrolled ? "View course" : "Course details"}
          <Icon name="arrow" size={16} />
        </button>
      </div>
    </article>
  );
}
