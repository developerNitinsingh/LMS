import type { FormEvent } from "react";
import type { Course, Lecture } from "../../types";
import { Icon } from "../Icon";
import { Modal } from "../Modal";

type LectureManagerModalProps = {
  course: Course;
  lectures: Lecture[];
  loading: boolean;
  error: string;
  submitting: boolean;
  onClose: () => void;
  onRetry: () => void;
  onCreate: (event: FormEvent<HTMLFormElement>) => void;
};

export function LectureManagerModal({
  course,
  lectures,
  loading,
  error,
  submitting,
  onClose,
  onRetry,
  onCreate,
}: LectureManagerModalProps) {
  return (
    <Modal
      labelledBy="lecture-manager-title"
      className="roster-modal"
      closeLabel="Close lesson manager"
      onClose={onClose}
    >
      <span className="eyebrow">Course content</span>
      <h2 id="lecture-manager-title">{course.title} lessons</h2>
      <p className="modal-description">
        Add lessons with a video URL. Learners enrolled in this course can watch
        them in My Learning.
      </p>

      <section className="my-5">
        <h3 className="mb-2 text-sm font-semibold text-slate-900">
          Published lessons ({lectures.length})
        </h3>
        {loading ? (
          <div className="dashboard-loading">Loading lessons…</div>
        ) : error ? (
          <div className="inline-alert" role="alert">
            <span>{error}</span>
            <button type="button" onClick={onRetry}>
              Retry
            </button>
          </div>
        ) : lectures.length ? (
          <ol className="grid max-h-48 gap-2 overflow-y-auto">
            {lectures.map((lecture, index) => (
              <li
                className="flex items-start gap-3 rounded-xl bg-slate-50 p-3"
                key={lecture._id || `${lecture.title}-${index}`}
              >
                <span className="lesson-number">{index + 1}</span>
                <div className="min-w-0">
                  <strong className="block truncate text-sm text-slate-900">
                    {lecture.title || `Lesson ${index + 1}`}
                  </strong>
                  {lecture.description && (
                    <p className="mt-1 line-clamp-2 text-xs text-slate-600">
                      {lecture.description}
                    </p>
                  )}
                </div>
              </li>
            ))}
          </ol>
        ) : (
          <div className="rounded-xl bg-slate-50 px-4 py-5 text-sm text-slate-600">
            No lessons yet. Add the first lesson below.
          </div>
        )}
      </section>

      <form className="grid gap-3" onSubmit={onCreate}>
        <h3 className="text-sm font-semibold text-slate-900">Add a lesson</h3>
        <label>
          Lesson title
          <input
            name="title"
            required
            maxLength={120}
            placeholder="e.g. Getting started"
          />
        </label>
        <label>
          Description
          <textarea
            name="description"
            maxLength={2000}
            placeholder="What will learners cover?"
          />
        </label>
        <label>
          Video URL
          <input
            name="videoUrl"
            type="url"
            required
            placeholder="https://..."
          />
        </label>
        <label>
          Thumbnail URL
          <input
            name="thumbnailUrl"
            type="url"
            placeholder="Optional image URL"
          />
        </label>
        <button
          className="primary-button modal-submit"
          type="submit"
          disabled={submitting}
        >
          <span className="inline-flex items-center justify-center gap-2">
            <Icon name="plus" size={16} />
            {submitting ? "Adding lesson…" : "Add lesson"}
          </span>
        </button>
      </form>
    </Modal>
  );
}
