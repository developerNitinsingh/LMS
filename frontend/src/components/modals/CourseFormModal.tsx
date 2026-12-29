import type { FormEvent } from "react";
import type { Course } from "../../types";
import { Modal } from "../Modal";

type CourseFormModalProps = {
  mode: "create" | "edit";
  course?: Course;
  submitting: boolean;
  onClose: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
};

export function CourseFormModal({
  mode,
  course,
  submitting,
  onClose,
  onSubmit,
}: CourseFormModalProps) {
  const isCreate = mode === "create";

  return (
    <Modal
      labelledBy="course-form-title"
      className="auth-modal create-modal"
      closeLabel="Close"
      onClose={onClose}
    >
      <span className="eyebrow">{isCreate ? "New course" : "Course settings"}</span>
      <h2 id="course-form-title">
        {isCreate ? "Create a course" : "Edit course"}
      </h2>
      {isCreate && (
        <p className="modal-description">
          Your course will be published to the Learnova catalog.
        </p>
      )}
      <form onSubmit={onSubmit}>
        <label>
          Course title
          <input
            name="title"
            required
            maxLength={120}
            placeholder={isCreate ? "e.g. Introduction to Product Design" : ""}
            defaultValue={course?.title || ""}
          />
        </label>
        <label>
          Description
          <textarea
            name="description"
            required={isCreate}
            maxLength={2000}
            placeholder={isCreate ? "What will students learn?" : ""}
            defaultValue={course?.description || ""}
          />
        </label>
        {isCreate ? (
          <label>
            Cover image
            <input name="imageUrl" type="file" accept="image/*" />
            <small className="field-help">
              Optional image uploaded with the course.
            </small>
          </label>
        ) : (
          <>
            <div className="form-grid">
              <label>
                Instructor
                <input name="instructor" defaultValue={course?.instructor || ""} />
              </label>
              <label>
                Category
                <input name="category" defaultValue={course?.category || ""} />
              </label>
              <label>
                Duration (hours)
                <input
                  name="duration"
                  type="number"
                  min="0"
                  step="any"
                  defaultValue={course?.duration ?? ""}
                />
              </label>
              <label>
                Price
                <input
                  name="price"
                  type="number"
                  min="0"
                  step="any"
                  defaultValue={course?.price ?? 0}
                />
              </label>
            </div>
            <label>
              Cover image URL
              <input
                name="imageUrl"
                type="url"
                placeholder="https://example.com/image.jpg"
                defaultValue={course?.imageUrl || ""}
              />
            </label>
          </>
        )}
        <button
          className="primary-button modal-submit"
          type="submit"
          disabled={submitting}
        >
          {submitting
            ? isCreate
              ? "Publishing…"
              : "Saving…"
            : isCreate
              ? "Publish course"
              : "Save changes"}
        </button>
      </form>
    </Modal>
  );
}
