import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import {
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from "react-router-dom";
import { errorMessage, request } from "./api/client";
import { AppHeader } from "./components/AppHeader";
import { RequireAuth, RequireMentor } from "./components/RouteGuards";
import { AuthModal } from "./components/modals/AuthModal";
import { CourseDetailsModal } from "./components/modals/CourseDetailsModal";
import { CourseFormModal } from "./components/modals/CourseFormModal";
import { LectureManagerModal } from "./components/modals/LectureManagerModal";
import { LearnerRosterModal } from "./components/modals/LearnerRosterModal";
import { AccountPage } from "./pages/AccountPage";
import { ExplorePage } from "./pages/ExplorePage";
import { LearningPage } from "./pages/LearningPage";
import { TeachingPage } from "./pages/TeachingPage";
import { CourseStudyPage } from "./pages/CourseStudyPage";
import { useAppDispatch, useAppSelector } from "./store/hooks";
import {
  enrollmentAdded,
  loginUser,
  logoutUser,
  registerUser,
  restoreSession,
  updateUser as updateUserRequest,
} from "./store/authSlice";
import {
  clearOwnedCourses,
  createCourse,
  deleteCourse as deleteCourseRequest,
  enrollInCourse,
  fetchCourses,
  createLecture,
  fetchLectures,
  clearLectures,
  fetchOwnedCourses,
  updateCourse as updateCourseRequest,
} from "./store/coursesSlice";
import type { AppView, Course, EnrolledUser } from "./types";
import { canManageCourses } from "./utils/roles";
import "./styles/app.css";

type AuthMode = "login" | "signup";

const viewPaths: Record<AppView, string> = {
  explore: "/",
  learning: "/learning",
  teaching: "/teaching",
  account: "/account",
};

function viewForPath(pathname: string): AppView {
  if (pathname === "/learning" || pathname.startsWith("/learning/")) {
    return "learning";
  }
  if (pathname === "/teaching") return "teaching";
  if (pathname === "/account") return "account";
  return "explore";
}

function App() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const {
    user,
    sessionStatus,
    sessionError,
    submitting,
    logoutSubmitting,
    profileSubmitting,
  } = useAppSelector((state) => state.auth);
  const {
    courses,
    ownedCourses,
    catalogStatus,
    catalogError,
    ownedStatus,
    ownedError,
    mutationLoading,
    lectures,
    lectureStatus,
    lectureError,
    lectureMutationLoading,
  } = useAppSelector((state) => state.courses);

  const [createOpen, setCreateOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [rosterCourse, setRosterCourse] = useState<Course | null>(null);
  const [lectureCourse, setLectureCourse] = useState<Course | null>(null);
  const [roster, setRoster] = useState<EnrolledUser[]>([]);
  const [rosterLoading, setRosterLoading] = useState(false);
  const [rosterError, setRosterError] = useState("");
  const [selected, setSelected] = useState<Course | null>(null);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [toast, setToast] = useState("");
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const notify = (message: string) => {
    setToast(message);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(""), 3000);
  };

  const sessionLoading =
    sessionStatus === "idle" || sessionStatus === "loading";
  const catalogLoading =
    catalogStatus === "idle" || catalogStatus === "loading";
  const ownedLoading = ownedStatus === "idle" || ownedStatus === "loading";
  const view = viewForPath(location.pathname);
  const authMode: AuthMode | null =
    location.pathname === "/login"
      ? "login"
      : location.pathname === "/register"
        ? "signup"
        : null;
  const hasMentorAccess = canManageCourses(user);
  const accountNotice =
    new URLSearchParams(location.search).get("notice") === "mentor-required"
      ? "A mentor account is required to manage courses."
      : undefined;

  const navigateToView = (nextView: AppView) => {
    navigate(viewPaths[nextView]);
  };

  useEffect(() => {
    void dispatch(restoreSession());
    void dispatch(fetchCourses());
  }, [dispatch]);

  useEffect(() => {
    if (hasMentorAccess) {
      void dispatch(fetchOwnedCourses());
    } else if (sessionStatus === "authenticated") {
      dispatch(clearOwnedCourses());
    }
  }, [dispatch, hasMentorAccess, sessionStatus]);

  useEffect(
    () => () => {
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
    },
    [],
  );

  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      if (authMode) navigate("/");
      else if (selected) setSelected(null);
      else if (createOpen) setCreateOpen(false);
      else if (editingCourse) setEditingCourse(null);
      else if (rosterCourse) setRosterCourse(null);
    };

    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [authMode, selected, createOpen, editingCourse, rosterCourse, navigate]);

  const categories = useMemo(
    () => [
      "All",
      ...Array.from(
        new Set(courses.map((course) => course.category).filter(Boolean)),
      ).sort((a, b) => (a ?? "").localeCompare(b ?? "")) as string[],
    ],
    [courses],
  );

  const filteredCourses = useMemo(() => {
    const query = search.trim().toLowerCase();
    return courses.filter((course) => {
      const matchesCategory =
        category === "All" || course.category === category;
      const text =
        `${course.title} ${course.description || ""} ${course.instructor || ""} ${course.category || ""}`.toLowerCase();
      return matchesCategory && text.includes(query);
    });
  }, [courses, category, search]);

  const enrolledCourses = useMemo(
    () =>
      courses.filter((course) =>
        user?.courseEnrolledIn?.includes(course._id),
      ),
    [courses, user],
  );

  const login = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    try {
      const loggedInUser = await dispatch(
        loginUser({
          email: String(form.get("email") ?? ""),
          password: String(form.get("password") ?? ""),
        }),
      ).unwrap();
      if (!canManageCourses(loggedInUser)) dispatch(clearOwnedCourses());
      const returnPath = (location.state as { from?: string } | null)?.from;
      navigate(returnPath || "/", { replace: true, state: null });
      notify(`Welcome back, ${loggedInUser.name}`);
    } catch (error) {
      notify(errorMessage(error, "Login failed."));
    }
  };

  const signUp = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    try {
      const newUser = await dispatch(
        registerUser({
          name: String(form.get("name") ?? ""),
          email: String(form.get("email") ?? ""),
          password: String(form.get("password") ?? ""),
          role: form.get("role") === "mentor" ? "mentor" : "student",
        }),
      ).unwrap();
      navigate("/login", { replace: true, state: location.state });
      notify(
        `${newUser.role === "mentor" ? "Mentor" : "Student"} account created. Log in to continue.`,
      );
    } catch (error) {
      notify(errorMessage(error, "Sign up failed."));
    }
  };

  const updateProfile = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const name = String(form.get("name") ?? "").trim();
    const password = String(form.get("password") ?? "");
    try {
      await dispatch(
        updateUserRequest({
          name,
          ...(password ? { password } : {}),
        }),
      ).unwrap();
      notify("Your profile has been updated.");
    } catch (error) {
      notify(errorMessage(error, "Could not update your profile."));
    }
  };

  const logout = async () => {
    try {
      await dispatch(logoutUser()).unwrap();
      dispatch(clearOwnedCourses());
      setSelected(null);
      navigate("/");
      notify("You have been signed out.");
    } catch (error) {
      notify(errorMessage(error, "Could not sign out."));
    }
  };

  const enroll = async (course: Course) => {
    if (!user) {
      navigate("/login", {
        state: { from: location.pathname },
      });
      return;
    }
    if (user.courseEnrolledIn?.includes(course._id)) {
      setSelected(null);
      navigate(`/learning/${course._id}`);
      return;
    }

    try {
      await dispatch(enrollInCourse(course._id)).unwrap();
      dispatch(enrollmentAdded(course._id));
      setSelected(null);
      navigate(`/learning/${course._id}`);
      notify("You are enrolled. Find this course in My Learning.");
    } catch (error) {
      notify(errorMessage(error, "Could not enroll in this course."));
    }
  };

  const submitNewCourse = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    try {
      await dispatch(createCourse(new FormData(event.currentTarget))).unwrap();
      setCreateOpen(false);
      notify("Your course has been published.");
    } catch (error) {
      notify(errorMessage(error, "Could not create the course."));
    }
  };

  const submitCourseUpdate = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!editingCourse) return;

    const form = new FormData(event.currentTarget);
    const numericValue = (name: string) => {
      const value = String(form.get(name) ?? "").trim();
      return value === "" ? undefined : Number(value);
    };
    const payload = {
      title: String(form.get("title") ?? "").trim(),
      description: String(form.get("description") ?? ""),
      instructor: String(form.get("instructor") ?? ""),
      category: String(form.get("category") ?? ""),
      imageUrl: String(form.get("imageUrl") ?? ""),
      duration: numericValue("duration"),
      price: numericValue("price"),
    };

    if (
      (payload.duration !== undefined && !Number.isFinite(payload.duration)) ||
      (payload.price !== undefined && !Number.isFinite(payload.price)) ||
      (payload.duration !== undefined && payload.duration < 0) ||
      (payload.price !== undefined && payload.price < 0)
    ) {
      notify("Duration and price must be valid non-negative numbers.");
      return;
    }

    try {
      await dispatch(
        updateCourseRequest({ courseId: editingCourse._id, payload }),
      ).unwrap();
      setEditingCourse(null);
      notify("Course details updated.");
    } catch (error) {
      notify(errorMessage(error, "Could not update the course."));
    }
  };

  const removeCourse = async (course: Course) => {
    if (!window.confirm(`Delete "${course.title}"? This cannot be undone.`)) {
      return;
    }
    try {
      await dispatch(deleteCourseRequest(course._id)).unwrap();
      notify("Course deleted.");
    } catch (error) {
      notify(errorMessage(error, "Could not delete the course."));
    }
  };

  const showRoster = async (course: Course) => {
    setRosterCourse(course);
    setRoster([]);
    setRosterError("");
    setRosterLoading(true);
    try {
      const data = await request<{ users: EnrolledUser[] }>(
        `/courses/${course._id}/enrolled-users`,
      );
      setRoster(Array.isArray(data.users) ? data.users : []);
    } catch (error) {
      setRosterError(errorMessage(error, "Could not load enrolled learners."));
    } finally {
      setRosterLoading(false);
    }
  };

  const showLectureManager = (course: Course) => {
    setLectureCourse(course);
    dispatch(clearLectures());
    void dispatch(fetchLectures(course._id));
  };

  const closeLectureManager = () => {
    setLectureCourse(null);
  };

  const submitNewLecture = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!lectureCourse) return;
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    try {
      await dispatch(
        createLecture({
          courseId: lectureCourse._id,
          payload: {
            title: String(form.get("title") ?? "").trim(),
            description: String(form.get("description") ?? "").trim(),
            videoUrl: String(form.get("videoUrl") ?? "").trim(),
            thumbnailUrl: String(form.get("thumbnailUrl") ?? "").trim(),
          },
        }),
      ).unwrap();
      formElement.reset();
      notify("Lesson added to your course.");
    } catch (error) {
      notify(errorMessage(error, "Could not add this lesson."));
    }
  };

  const explorePage = (
    <ExplorePage
      courses={courses}
      filteredCourses={filteredCourses}
      categories={categories}
      category={category}
      search={search}
      user={user}
      loading={catalogLoading}
      error={catalogError}
      onSearchChange={setSearch}
      onCategoryChange={setCategory}
      onClearFilters={() => {
        setCategory("All");
        setSearch("");
      }}
      onRetry={() => void dispatch(fetchCourses())}
      onCourseOpen={setSelected}
    />
  );

  return (
    <div className="app-shell min-h-screen bg-slate-50 text-slate-900">
      <AppHeader
        user={user}
        view={view}
        sessionLoading={sessionLoading}
        logoutSubmitting={logoutSubmitting}
        onNavigate={navigateToView}
        onLogin={() => navigate("/login")}
        onSignup={() => navigate("/register")}
        onLogout={() => void logout()}
      />

      {sessionError && (
        <div className="inline-alert" role="alert">
          <span>{sessionError}</span>
          <button
            type="button"
            onClick={() => void dispatch(restoreSession({ force: true }))}
          >
            Try again
          </button>
        </div>
      )}

      {lectureCourse && (
        <LectureManagerModal
          course={lectureCourse}
          lectures={lectures}
          loading={lectureStatus === "loading" || lectureStatus === "idle"}
          error={lectureError}
          submitting={lectureMutationLoading}
          onClose={closeLectureManager}
          onRetry={() => void dispatch(fetchLectures(lectureCourse._id))}
          onCreate={submitNewLecture}
        />
      )}

      <Routes>
        <Route path="/" element={explorePage} />
        <Route path="/login" element={explorePage} />
        <Route path="/register" element={explorePage} />
        <Route
          path="/learning"
          element={
            <RequireAuth user={user} sessionLoading={sessionLoading}>
              <LearningPage
                courses={enrolledCourses}
                loading={catalogLoading}
                error={catalogError}
                onRetry={() => void dispatch(fetchCourses())}
                onExplore={() => navigate("/")}
                onCourseOpen={(course) => navigate(`/learning/${course._id}`)}
              />
            </RequireAuth>
          }
        />
        <Route
          path="/learning/:courseId"
          element={
            <RequireAuth user={user} sessionLoading={sessionLoading}>
              <CourseStudyPage onManageLessons={showLectureManager} />
            </RequireAuth>
          }
        />
        <Route
          path="/teaching"
          element={
            <RequireMentor user={user} sessionLoading={sessionLoading}>
              <TeachingPage
                courses={ownedCourses}
                catalogCount={courses.length}
                loading={ownedLoading}
                error={ownedError}
                onCreate={() => setCreateOpen(true)}
                onRetry={() => void dispatch(fetchOwnedCourses())}
                onEdit={setEditingCourse}
                onManageLessons={showLectureManager}
                onRoster={(course) => void showRoster(course)}
                onDelete={(course) => void removeCourse(course)}
              />
            </RequireMentor>
          }
        />
        <Route
          path="/account"
          element={
            <RequireAuth user={user} sessionLoading={sessionLoading}>
              {user ? (
                <AccountPage
                  user={user}
                  enrolledCount={user.courseEnrolledIn?.length || 0}
                  createdCount={ownedCourses.length}
                  notice={accountNotice}
                  profileSubmitting={profileSubmitting}
                  onLearning={() => navigate("/learning")}
                  onTeaching={() => navigate("/teaching")}
                  onUpdate={updateProfile}
                />
              ) : null}
            </RequireAuth>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      {authMode && (
        <AuthModal
          mode={authMode}
          submitting={submitting}
          onClose={() => navigate("/")}
          onSubmit={authMode === "login" ? login : signUp}
          onToggleMode={() =>
            navigate(authMode === "login" ? "/register" : "/login", {
              state: location.state,
            })
          }
        />
      )}

      {selected && !authMode && (
        <CourseDetailsModal
          course={selected}
          index={courses.findIndex((course) => course._id === selected._id)}
          user={user}
          onClose={() => setSelected(null)}
          onEnroll={(course) => void enroll(course)}
        />
      )}

      {createOpen && (
        <CourseFormModal
          mode="create"
          submitting={mutationLoading}
          onClose={() => setCreateOpen(false)}
          onSubmit={submitNewCourse}
        />
      )}

      {editingCourse && (
        <CourseFormModal
          mode="edit"
          course={editingCourse}
          submitting={mutationLoading}
          onClose={() => setEditingCourse(null)}
          onSubmit={submitCourseUpdate}
        />
      )}

      {rosterCourse && (
        <LearnerRosterModal
          course={rosterCourse}
          learners={roster}
          loading={rosterLoading}
          error={rosterError}
          onClose={() => setRosterCourse(null)}
          onRetry={() => void showRoster(rosterCourse)}
        />
      )}

      {toast && (
        <div className="toast" role="status" aria-live="polite">
          {toast}
        </div>
      )}
    </div>
  );
}

export default App;
