import type { AppView, User } from "../types";
import { canManageCourses } from "../utils/roles";
import { Icon } from "./Icon";

type AppHeaderProps = {
  user: User | null;
  view: AppView;
  sessionLoading: boolean;
  logoutSubmitting: boolean;
  onNavigate: (view: AppView) => void;
  onLogin: () => void;
  onSignup: () => void;
  onLogout: () => void;
};

export function AppHeader({
  user,
  view,
  sessionLoading,
  logoutSubmitting,
  onNavigate,
  onLogin,
  onSignup,
  onLogout,
}: AppHeaderProps) {
  return (
    <header className="topbar">
      <button
        className="brand inline-flex items-center gap-2"
        onClick={() => onNavigate("explore")}
        aria-label="Learnova home"
      >
        <span className="brand-mark">L</span>
        <span>Learnova</span>
      </button>
      <nav className="main-nav inline-flex items-center" aria-label="Main navigation">
        <button
          className={view === "explore" ? "active" : ""}
          aria-current={view === "explore" ? "page" : undefined}
          onClick={() => onNavigate("explore")}
        >
          Explore
        </button>
        {user && (
          <button
            className={view === "learning" ? "active" : ""}
            aria-current={view === "learning" ? "page" : undefined}
            onClick={() => onNavigate("learning")}
          >
            My Learning
          </button>
        )}
        {canManageCourses(user) && (
          <button
            className={view === "teaching" ? "active" : ""}
            aria-current={view === "teaching" ? "page" : undefined}
            onClick={() => onNavigate("teaching")}
          >
            Teaching
          </button>
        )}
      </nav>
      <div className="nav-actions inline-flex items-center">
        {sessionLoading ? (
          <span className="session-check">Checking account…</span>
        ) : user ? (
          <>
            <button
              className="icon-button"
              title={`Account: ${user.name}`}
              aria-label="Open account"
              onClick={() => onNavigate("account")}
            >
              <Icon name="user" />
            </button>
            <span className="nav-user-name">{user.name}</span>
            <button
              className="logout-button inline-flex items-center gap-2"
              onClick={onLogout}
              disabled={logoutSubmitting}
            >
              <Icon name="logout" size={17} />
              <span>{logoutSubmitting ? "Signing out…" : "Log out"}</span>
            </button>
          </>
        ) : (
          <>
            <button className="text-button" onClick={onLogin}>
              Log in
            </button>
            <button
              className="primary-button compact"
              onClick={onSignup}
            >
              Join for free
            </button>
          </>
        )}
      </div>
    </header>
  );
}
