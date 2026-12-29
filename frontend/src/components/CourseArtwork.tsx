import type { Course } from "../types";
import { Icon } from "./Icon";

export function CourseArtwork({
  course,
  index = 0,
  detail = false,
}: {
  course: Course;
  index?: number;
  detail?: boolean;
}) {
  const tone = `tone-${Math.abs(index) % 4}`;

  return (
    <div className={`${detail ? "course-detail-art" : "course-cover"} ${tone}`}>
      {course.imageUrl ? (
        <img src={course.imageUrl} alt="" />
      ) : (
        <div className="cover-design" aria-hidden="true">
          <span className="cover-shape shape-a" />
          <span className="cover-shape shape-b" />
          <span className="cover-mark">
            {course.title.trim().charAt(0).toUpperCase() || "L"}
          </span>
        </div>
      )}
      {detail && (
        <span className="detail-play" aria-hidden="true">
          <Icon name="play" size={24} />
        </span>
      )}
    </div>
  );
}
