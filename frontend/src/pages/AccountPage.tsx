import type { FormEvent } from "react";
import type { User } from "../types";
import { accountRoleLabel, canManageCourses } from "../utils/roles";

type AccountPageProps = {
  user: User;
  enrolledCount: number;
  createdCount: number;
  notice?: string;
  profileSubmitting: boolean;
  onLearning: () => void;
  onTeaching: () => void;
  onUpdate: (event: FormEvent<HTMLFormElement>) => void;
};

export function AccountPage({
  user,
  enrolledCount,
  createdCount,
  notice,
  profileSubmitting,
  onLearning,
  onTeaching,
  onUpdate,
}: AccountPageProps) {
  return (
    <main className="dashboard-page account-page mx-auto w-full max-w-[900px]">
      <div className="page-heading">
        <div>
          <span className="eyebrow">Your account</span>
          <h2>Profile</h2>
          <p className="page-subtitle">
            Account details and your activity on Learnova.
          </p>
        </div>
        {notice && (
          <div className="inline-alert" role="status">
            {notice}
          </div>
        )}
      </div>
      <section className="profile-card flex items-center gap-4">
        <span className="profile-avatar">
          {user.name.trim().charAt(0).toUpperCase()}
        </span>
        <div className="profile-details">
          <h3>{user.name}</h3>
          <p>{user.email}</p>
          <span className="profile-role">{accountRoleLabel(user)}</span>
        </div>
      </section>
      <div className="stats-row">
        <div>
          <small>Enrolled courses</small>
          <strong>{enrolledCount}</strong>
        </div>
        <div>
          <small>Courses you created</small>
          <strong>{createdCount}</strong>
        </div>
        <div className="stats-note">
          <small>Account type</small>
          <strong>{accountRoleLabel(user)}</strong>
        </div>
      </div>
      <div className="profile-actions flex flex-wrap gap-2">
        <button className="secondary-button" onClick={onLearning}>
          Go to My Learning
        </button>
        {canManageCourses(user) && (
          <button className="secondary-button" onClick={onTeaching}>
            Manage your courses
          </button>
        )}
      </div>
      <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6">
        <h3 className="text-lg font-semibold text-slate-900">Edit profile</h3>
        <p className="mt-1 text-sm text-slate-600">
          Update your name or set a new password.
        </p>
        <form className="mt-5 grid gap-4 sm:max-w-xl" onSubmit={onUpdate}>
          <label>
            Name
            <input
              name="name"
              required
              maxLength={120}
              autoComplete="name"
              defaultValue={user.name}
            />
          </label>
          <label>
            New password
            <input
              name="password"
              type="password"
              minLength={8}
              autoComplete="new-password"
              placeholder="Leave blank to keep your current password"
            />
          </label>
          <button
            className="primary-button justify-self-start"
            type="submit"
            disabled={profileSubmitting}
          >
            {profileSubmitting ? "Saving…" : "Save profile"}
          </button>
        </form>
      </section>
    </main>
  );
}
