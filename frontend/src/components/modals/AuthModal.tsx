import type { FormEvent } from "react";
import { Modal } from "../Modal";

type AuthMode = "login" | "signup";

type AuthModalProps = {
  mode: AuthMode;
  submitting: boolean;
  onClose: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onToggleMode: () => void;
};

export function AuthModal({
  mode,
  submitting,
  onClose,
  onSubmit,
  onToggleMode,
}: AuthModalProps) {
  const isSignup = mode === "signup";

  return (
    <Modal
      labelledBy="auth-title"
      className="auth-modal"
      closeLabel="Close"
      onClose={onClose}
    >
      <span className="brand-mark modal-mark">L</span>
      <h2 id="auth-title">
        {isSignup ? "Start learning today" : "Welcome back"}
      </h2>
      <p>
        {isSignup
          ? "Create your free account and learn at your pace."
          : "Log in to continue your learning journey."}
      </p>
      <form onSubmit={onSubmit}>
        {isSignup && (
          <>
            <label>
              Full name
              <input
                name="name"
                required
                autoComplete="name"
                placeholder="Alex Morgan"
              />
            </label>
            <fieldset className="role-picker">
              <legend>Choose your role</legend>
              <label className="role-option">
                <input
                  type="radio"
                  name="role"
                  value="student"
                  defaultChecked
                />
                <span>
                  <strong>Student</strong>
                  <small>Discover courses and build new skills.</small>
                </span>
              </label>
              <label className="role-option">
                <input type="radio" name="role" value="mentor" />
                <span>
                  <strong>Mentor</strong>
                  <small>Publish courses and support your learners.</small>
                </span>
              </label>
            </fieldset>
          </>
        )}
        <label>
          Email address
          <input
            name="email"
            type="email"
            required
            autoComplete="email"
            placeholder="you@example.com"
          />
        </label>
        <label>
          Password
          <input
            name="password"
            type="password"
            required
            minLength={8}
            autoComplete={isSignup ? "new-password" : "current-password"}
            placeholder="At least 8 characters"
          />
        </label>
        <button
          className="primary-button modal-submit"
          type="submit"
          disabled={submitting}
        >
          {submitting
            ? "Please wait…"
            : isSignup
              ? "Create account"
              : "Log in"}
        </button>
      </form>
      <small>
        {isSignup ? "Already have an account?" : "New to Learnova?"}{" "}
        <button type="button" disabled={submitting} onClick={onToggleMode}>
          {isSignup ? "Log in" : "Create account"}
        </button>
      </small>
    </Modal>
  );
}
