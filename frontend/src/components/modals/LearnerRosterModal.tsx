import type { Course, EnrolledUser } from "../../types";
import { Icon } from "../Icon";
import { Modal } from "../Modal";

type LearnerRosterModalProps = {
  course: Course;
  learners: EnrolledUser[];
  loading: boolean;
  error: string;
  onClose: () => void;
  onRetry: () => void;
};

export function LearnerRosterModal({
  course,
  learners,
  loading,
  error,
  onClose,
  onRetry,
}: LearnerRosterModalProps) {
  return (
    <Modal
      labelledBy="roster-title"
      className="roster-modal"
      closeLabel="Close learner list"
      onClose={onClose}
    >
      <span className="eyebrow">Course learners</span>
      <h2 id="roster-title">{course.title}</h2>
      <p className="modal-description">
        {learners.length}{" "}
        {learners.length === 1 ? "learner is" : "learners are"} enrolled.
      </p>
      {loading ? (
        <div className="dashboard-loading">Loading learners…</div>
      ) : error ? (
        <div className="inline-alert" role="alert">
          <span>{error}</span>
          <button type="button" onClick={onRetry}>
            Retry
          </button>
        </div>
      ) : learners.length ? (
        <div className="roster-list">
          {learners.map((learner) => (
            <div className="roster-row" key={learner._id}>
              <span className="profile-avatar small">
                {learner.name.trim().charAt(0).toUpperCase()}
              </span>
              <div>
                <strong>{learner.name}</strong>
                <small>{learner.email}</small>
              </div>
              {learner.age != null && (
                <span className="learner-age">{learner.age}</span>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="empty-state roster-empty">
          <Icon name="users" size={28} />
          <h3>No learners yet</h3>
          <p>Enrolled learners will appear here.</p>
        </div>
      )}
    </Modal>
  );
}
