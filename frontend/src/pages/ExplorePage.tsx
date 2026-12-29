import type { Course, User } from "../types";
import { CourseCard } from "../components/CourseCard";
import { Icon } from "../components/Icon";

type ExplorePageProps = {
  courses: Course[];
  filteredCourses: Course[];
  categories: string[];
  category: string;
  search: string;
  user: User | null;
  loading: boolean;
  error: string;
  onSearchChange: (value: string) => void;
  onCategoryChange: (value: string) => void;
  onClearFilters: () => void;
  onRetry: () => void;
  onCourseOpen: (course: Course) => void;
};

export function ExplorePage({
  courses,
  filteredCourses,
  categories,
  category,
  search,
  user,
  loading,
  error,
  onSearchChange,
  onCategoryChange,
  onClearFilters,
  onRetry,
  onCourseOpen,
}: ExplorePageProps) {
  const lessonCount = courses.reduce(
    (total, course) => total + (course.lectures?.length || 0),
    0,
  );

  return (
    <main>
      <section className="hero-section">
        <div className="hero-copy">
          <span className="eyebrow">Learning starts here</span>
          <h1>
            Build skills for a<br />
            <em>brighter future.</em>
          </h1>
          <p>
            Explore practical courses taught by experienced creators and learn
            at your own pace.
          </p>
          <form
            className="hero-search"
            onSubmit={(event) => {
              event.preventDefault();
              document
                .getElementById("courses")
                ?.scrollIntoView({ behavior: "smooth" });
            }}
            role="search"
          >
            <Icon name="search" size={19} />
            <input
              value={search}
              onChange={(event) => onSearchChange(event.target.value)}
              placeholder="What do you want to learn?"
              aria-label="Search courses"
            />
            <button type="submit">Search</button>
          </form>
          <div className="trust-row">
            <div className="avatars" aria-hidden="true">
              <span>AM</span>
              <span>JR</span>
              <span>SK</span>
            </div>
            <div>
              <strong>{courses.length}</strong>
              <small>courses to explore</small>
            </div>
          </div>
        </div>
        <div className="hero-art" aria-hidden="true">
          <div className="art-orbit orbit-one" />
          <div className="art-orbit orbit-two" />
          <div className="learner-card">
            <div className="learner-photo">
              <span>DS</span>
            </div>
            <div className="mini-progress">
              <span />
            </div>
            <b>Product Design</b>
            <small>Learn at your own pace</small>
          </div>
          <div className="floating-stat">
            <span className="stat-icon">
              <Icon name="play" size={16} />
            </span>
            <div>
              <b>{lessonCount}</b>
              <small>lessons available</small>
            </div>
          </div>
          <div className="hero-badge">
            <span>Learn</span>
            <small>something new</small>
          </div>
        </div>
      </section>

      <section className="course-section" id="courses">
        <div className="section-heading">
          <div>
            <span className="eyebrow">Course catalog</span>
            <h2>Explore what to learn next</h2>
          </div>
          <button className="view-all" onClick={onClearFilters}>
            Clear filters <Icon name="arrow" size={17} />
          </button>
        </div>
        <div className="catalog-toolbar">
          <div className="category-tabs" aria-label="Filter by category">
            {categories.map((item) => (
              <button
                type="button"
                key={item}
                className={category === item ? "active" : ""}
                aria-pressed={category === item}
                onClick={() => onCategoryChange(item)}
              >
                {item}
              </button>
            ))}
          </div>
          <span className="catalog-count">
            {filteredCourses.length}{" "}
            {filteredCourses.length === 1 ? "course" : "courses"}
          </span>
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
          <div className="course-grid" aria-label="Loading courses">
            {[1, 2, 3, 4].map((item) => (
              <div className="course-card skeleton" key={item} />
            ))}
          </div>
        ) : filteredCourses.length ? (
          <div className="course-grid">
            {filteredCourses.map((course, index) => (
              <CourseCard
                key={course._id}
                course={course}
                index={index}
                enrolled={!!user?.courseEnrolledIn?.includes(course._id)}
                onOpen={() => onCourseOpen(course)}
              />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <Icon name="book" size={30} />
            <h3>{courses.length ? "No matching courses" : "No courses yet"}</h3>
            <p>
              {courses.length
                ? "Try a different search or category."
                : "New courses will appear here when they are published."}
            </p>
            {(search || category !== "All") && (
              <button
                className="primary-button compact"
                onClick={onClearFilters}
              >
                Clear filters
              </button>
            )}
          </div>
        )}
      </section>
    </main>
  );
}
