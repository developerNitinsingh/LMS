import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import type { User } from "../types";
import { canManageCourses } from "../utils/roles";

type RouteGuardProps = {
  user: User | null;
  sessionLoading: boolean;
  children: ReactNode;
};

function SessionPending() {
  return (
    <main className="mx-auto flex min-h-64 max-w-5xl items-center justify-center px-6 text-sm text-slate-500">
      Checking your account…
    </main>
  );
}

export function RequireAuth({
  user,
  sessionLoading,
  children,
}: RouteGuardProps) {
  const location = useLocation();

  if (sessionLoading) return <SessionPending />;
  if (!user) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location.pathname }}
      />
    );
  }

  return children;
}

export function RequireMentor({
  user,
  sessionLoading,
  children,
}: RouteGuardProps) {
  const location = useLocation();

  if (sessionLoading) return <SessionPending />;
  if (!user) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location.pathname }}
      />
    );
  }
  if (!canManageCourses(user)) {
    return (
      <Navigate
        to="/account?notice=mentor-required"
        replace
      />
    );
  }

  return children;
}
