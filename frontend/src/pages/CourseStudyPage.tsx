import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { Icon } from "../components/Icon";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import { clearLectures, fetchLecture, fetchLectures } from "../store/coursesSlice";
import type { Course, Lecture } from "../types";

type CourseStudyPageProps = {
  onManageLessons: (course: Course) => void;
};

function getVideoSource(url: string) {
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      return null;
    }

    const host = parsed.hostname.toLowerCase().replace(/^www\./, "");
    if (host === "youtu.be") {
      const id = parsed.pathname.split("/").filter(Boolean)[0];
      return id
        ? { kind: "embed" as const, url: `https://www.youtube-nocookie.com/embed/${id}` }
        : null;
    }
    if (host === "youtube.com" || host === "m.youtube.com") {
      const id =
        parsed.searchParams.get("v") ||
        parsed.pathname.match(/^\/(?:embed|shorts)\/([^/]+)/)?.[1];
      return id
        ? { kind: "embed" as const, url: `https://www.youtube-nocookie.com/embed/${id}` }
        : null;
    }
    if (host === "youtube-nocookie.com") {
      const id = parsed.pathname.match(/^\/embed\/([^/]+)/)?.[1];
      return id
        ? { kind: "embed" as const, url: `https://www.youtube-nocookie.com/embed/${id}` }
        : null;
    }
    if (host === "vimeo.com" || host === "player.vimeo.com") {
      const id =
        host === "player.vimeo.com"
          ? parsed.pathname.match(/^\/video\/([^/]+)/)?.[1]
          : parsed.pathname.split("/").filter(Boolean)[0];
      return /^\d+$/.test(id || "")
        ? { kind: "embed" as const, url: `https://player.vimeo.com/video/${id}` }
        : null;
    }
    return { kind: "video" as const, url: parsed.href };
  } catch {
    return null;
  }
}

function LessonPlayer({ lecture }: { lecture: Lecture }) {
  const source = lecture.videoUrl ? getVideoSource(lecture.videoUrl) : null;

  return (
    <div className="aspect-video overflow-hidden rounded-2xl bg-slate-950">
      {source?.kind === "embed" ? (
        <iframe
          className="h-full w-full"
          src={source.url}
          title={lecture.title || "Course lesson"}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
        />
      ) : source?.kind === "video" ? (
        <video
          className="h-full w-full"
          controls
          playsInline
          preload="metadata"
          poster={lecture.thumbnailUrl}
        >
          <source src={source.url} />
          Your browser does not support embedded video.
        </video>
      ) : (
        <div className="flex h-full items-center justify-center px-6 text-center text-sm text-white/70">
          This lesson does not have a playable video URL.
        </div>
      )}
    </div>
  );
}

export function CourseStudyPage({ onManageLessons }: CourseStudyPageProps) {
  const { courseId = "" } = useParams();
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((state) => state.auth);
  const {
    courses,
    catalogStatus,
    catalogError,
    lectureCourseId,
    lectures,
    lectureStatus,
    lectureError,
    selectedLecture,
    selectedLectureId,
    selectedLectureStatus,
    selectedLectureError,
  } = useAppSelector((state) => state.courses);
  const course = courses.find((item) => item._id === courseId);
  const hasAccess =
    !!course &&
    (course.createdBy === user?._id ||
      !!user?.courseEnrolledIn?.includes(course._id));

  useEffect(() => {
    if (!courseId || !hasAccess) return;
    void dispatch(fetchLectures(courseId));
    return () => {
      dispatch(clearLectures());
    };
  }, [courseId, dispatch, hasAccess]);

  useEffect(() => {
    if (
      lectureCourseId === courseId &&
      lectureStatus === "succeeded" &&
      lectures.length > 0 &&
      selectedLectureStatus === "idle"
    ) {
      const firstLectureId = lectures[0]._id;
      if (firstLectureId) {
        void dispatch(fetchLecture({ courseId, lectureId: firstLectureId }));
      }
    }
  }, [
    courseId,
    dispatch,
    lectureCourseId,
    lectureStatus,
    lectures,
    selectedLectureStatus,
  ]);

  if (!course && (catalogStatus === "idle" || catalogStatus === "loading")) {
    return (
      <main className="dashboard-page mx-auto w-full max-w-[1204px]">
        <p className="dashboard-loading">Loading course…</p>
      </main>
    );
  }

  if (!course && catalogError) {
    return (
      <main className="dashboard-page mx-auto w-full max-w-[1204px]">
        <div className="inline-alert" role="alert">
          {catalogError}
        </div>
        <Link className="secondary-button mt-4 inline-flex" to="/learning">
          Back to My Learning
        </Link>
      </main>
    );
  }

  if (!course) {
    return (
      <main className="dashboard-page mx-auto w-full max-w-[1204px]">
        <div className="empty-state large">
          <h2>Course not found</h2>
          <Link className="primary-button" to="/learning">
            Back to My Learning
          </Link>
        </div>
      </main>
    );
  }

  if (!hasAccess) {
    return (
      <main className="dashboard-page mx-auto w-full max-w-[1204px]">
        <div className="empty-state large">
          <Icon name="book" size={32} />
          <h2>Enroll to access this course</h2>
          <p>Course lessons are available to enrolled students and the mentor.</p>
          <Link className="primary-button" to="/">
            Explore courses
          </Link>
        </div>
      </main>
    );
  }

  const activeLecture =
    selectedLectureStatus === "succeeded" &&
    selectedLecture &&
    selectedLecture._id === selectedLectureId
      ? selectedLecture
      : null;

  return (
    <main className="dashboard-page mx-auto w-full max-w-[1204px]">
      <Link
        className="secondary-button mb-5 inline-flex items-center gap-2"
        to="/learning"
      >
        <Icon name="arrow" size={16} /> My Learning
      </Link>
      <div className="mb-6">
        <span className="eyebrow">Now learning</span>
        <div className="mt-1 flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight text-slate-900">
              {course.title}
            </h1>
            {course.description && (
              <p className="mt-2 max-w-3xl text-slate-600">
                {course.description}
              </p>
            )}
          </div>
          {course.createdBy === user?._id && (
            <button
              className="primary-button inline-flex items-center gap-2"
              type="button"
              onClick={() => onManageLessons(course)}
            >
              <Icon name="plus" size={17} />
              Add lecture
            </button>
          )}
        </div>
      </div>

      {lectureStatus === "failed" ? (
        <div className="inline-alert" role="alert">
          <span>{lectureError}</span>
          <button type="button" onClick={() => void dispatch(fetchLectures(courseId))}>
            Retry
          </button>
        </div>
      ) : lectureStatus === "loading" || lectureCourseId !== courseId ? (
        <div className="dashboard-loading">Loading lessons…</div>
      ) : lectures.length === 0 ? (
        <div className="empty-state large">
          <Icon name="book" size={32} />
          <h2>No lessons have been added yet</h2>
          <p>Your mentor has not published lessons for this course.</p>
        </div>
      ) : (
        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
          <section className="min-w-0">
            {activeLecture ? (
              <>
                <LessonPlayer lecture={activeLecture} />
                <h2 className="mt-5 text-2xl font-semibold text-slate-900">
                  {activeLecture.title || "Course lesson"}
                </h2>
                {activeLecture.description && (
                  <p className="mt-2 whitespace-pre-wrap text-slate-600">
                    {activeLecture.description}
                  </p>
                )}
              </>
            ) : selectedLectureStatus === "failed" ? (
              <div className="inline-alert" role="alert">
                <span>{selectedLectureError}</span>
                <button
                  type="button"
                  onClick={() => {
                    const retryId = selectedLectureId || lectures[0]._id;
                    if (retryId) {
                      void dispatch(
                        fetchLecture({ courseId, lectureId: retryId }),
                      );
                    }
                  }}
                >
                  Retry
                </button>
              </div>
            ) : (
              <div className="dashboard-loading">Loading lesson…</div>
            )}
          </section>
          <aside className="rounded-2xl border border-slate-200 bg-white p-4">
            <h2 className="mb-3 text-base font-semibold text-slate-900">
              Course lessons <span className="text-slate-500">({lectures.length})</span>
            </h2>
            <ol className="grid gap-2">
              {lectures.map((lecture, index) => {
                const selected = selectedLectureId === lecture._id;
                return (
                  <li key={lecture._id || `${lecture.title}-${index}`}>
                    <button
                      type="button"
                      className={`w-full rounded-xl px-3 py-3 text-left transition ${
                        selected
                          ? "bg-indigo-50 text-indigo-900"
                          : "text-slate-700 hover:bg-slate-50"
                      }`}
                      onClick={() => {
                        if (lecture._id) {
                          void dispatch(
                            fetchLecture({
                              courseId,
                              lectureId: lecture._id,
                            }),
                          );
                        }
                      }}
                    >
                      <span className="flex items-center gap-3">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-sm font-semibold">
                          {index + 1}
                        </span>
                        <span className="min-w-0">
                          <span className="block truncate font-medium">
                            {lecture.title || `Lesson ${index + 1}`}
                          </span>
                          {lecture.description && (
                            <span className="mt-1 block truncate text-xs text-slate-500">
                              {lecture.description}
                            </span>
                          )}
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </aside>
        </div>
      )}
    </main>
  );
}
