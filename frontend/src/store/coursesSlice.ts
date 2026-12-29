import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { ApiError, errorMessage, request } from "../api/client";
import type { Course, Lecture } from "../types";

type CourseFailure = string;

type CourseUpdate = {
  courseId: string;
  payload: {
    title: string;
    description: string;
    instructor: string;
    category: string;
    imageUrl: string;
    duration?: number;
    price?: number;
  };
};

type LectureRequest = {
  courseId: string;
  lectureId: string;
};

type NewLecture = {
  courseId: string;
  payload: {
    title: string;
    description: string;
    videoUrl: string;
    thumbnailUrl: string;
  };
};

type CoursesState = {
  courses: Course[];
  ownedCourses: Course[];
  catalogStatus: "idle" | "loading" | "succeeded" | "failed";
  catalogError: string;
  ownedStatus: "idle" | "loading" | "succeeded" | "failed";
  ownedError: string;
  mutationLoading: boolean;
  lectureCourseId: string | null;
  lectures: Lecture[];
  lectureStatus: "idle" | "loading" | "succeeded" | "failed";
  lectureError: string;
  selectedLecture: Lecture | null;
  selectedLectureId: string | null;
  selectedLectureStatus: "idle" | "loading" | "succeeded" | "failed";
  selectedLectureError: string;
  lectureMutationLoading: boolean;
};

const initialState: CoursesState = {
  courses: [],
  ownedCourses: [],
  catalogStatus: "idle",
  catalogError: "",
  ownedStatus: "idle",
  ownedError: "",
  mutationLoading: false,
  lectureCourseId: null,
  lectures: [],
  lectureStatus: "idle",
  lectureError: "",
  selectedLecture: null,
  selectedLectureId: null,
  selectedLectureStatus: "idle",
  selectedLectureError: "",
  lectureMutationLoading: false,
};

function normalizeNoCourses(error: unknown): boolean {
  return error instanceof ApiError && error.status === 404;
}

function replaceCourse(courses: Course[], updated: Course) {
  const index = courses.findIndex((course) => course._id === updated._id);
  if (index === -1) courses.unshift(updated);
  else courses[index] = updated;
}

export const fetchCourses = createAsyncThunk<
  Course[],
  void,
  { rejectValue: CourseFailure }
>("courses/fetchCatalog", async (_, { rejectWithValue }) => {
  try {
    const data = await request<{ courses: Course[] }>("/courses");
    return Array.isArray(data.courses) ? data.courses : [];
  } catch (error) {
    if (normalizeNoCourses(error)) return [];
    return rejectWithValue(errorMessage(error, "Could not load courses."));
  }
});

export const fetchOwnedCourses = createAsyncThunk<
  Course[],
  void,
  { rejectValue: CourseFailure }
>("courses/fetchOwned", async (_, { rejectWithValue }) => {
  try {
    const data = await request<{ courses: Course[] }>("/courses/get");
    return Array.isArray(data.courses) ? data.courses : [];
  } catch (error) {
    if (normalizeNoCourses(error)) return [];
    return rejectWithValue(
      errorMessage(error, "Could not load your courses."),
    );
  }
});

export const createCourse = createAsyncThunk<
  Course,
  FormData,
  { rejectValue: CourseFailure }
>("courses/create", async (formData, { rejectWithValue }) => {
  try {
    const data = await request<{ course: Course }>("/courses/create", {
      method: "POST",
      body: formData,
    });
    return data.course;
  } catch (error) {
    return rejectWithValue(errorMessage(error, "Could not create the course."));
  }
});

export const updateCourse = createAsyncThunk<
  Course,
  CourseUpdate,
  { rejectValue: CourseFailure }
>("courses/update", async ({ courseId, payload }, { rejectWithValue }) => {
  try {
    const data = await request<{ course: Course }>(`/courses/${courseId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    return data.course;
  } catch (error) {
    return rejectWithValue(errorMessage(error, "Could not update the course."));
  }
});

export const deleteCourse = createAsyncThunk<
  string,
  string,
  { rejectValue: CourseFailure }
>("courses/delete", async (courseId, { rejectWithValue }) => {
  try {
    await request(`/courses/${courseId}`, { method: "DELETE" });
    return courseId;
  } catch (error) {
    return rejectWithValue(errorMessage(error, "Could not delete the course."));
  }
});

export const enrollInCourse = createAsyncThunk<
  string,
  string,
  { rejectValue: CourseFailure }
>("courses/enroll", async (courseId, { rejectWithValue }) => {
  try {
    await request(`/courses/${courseId}/enroll`, { method: "POST" });
    return courseId;
  } catch (error) {
    return rejectWithValue(
      errorMessage(error, "Could not enroll in this course."),
    );
  }
});

export const fetchLectures = createAsyncThunk<
  { courseId: string; lectures: Lecture[] },
  string,
  { rejectValue: CourseFailure }
>("courses/fetchLectures", async (courseId, { rejectWithValue }) => {
  try {
    const data = await request<{ lectures: Lecture[] }>(
      `/courses/${courseId}/lectures`,
    );
    return {
      courseId,
      lectures: Array.isArray(data.lectures) ? data.lectures : [],
    };
  } catch (error) {
    return rejectWithValue(
      errorMessage(error, "Could not load course lessons."),
    );
  }
});

export const fetchLecture = createAsyncThunk<
  { courseId: string; lecture: Lecture },
  LectureRequest,
  { rejectValue: CourseFailure }
>(
  "courses/fetchLecture",
  async ({ courseId, lectureId }, { rejectWithValue }) => {
    try {
      const data = await request<{ lecture: Lecture }>(
        `/courses/${courseId}/lectures/${lectureId}`,
      );
      return { courseId, lecture: data.lecture };
    } catch (error) {
      return rejectWithValue(
        errorMessage(error, "Could not load this lesson."),
      );
    }
  },
);

export const createLecture = createAsyncThunk<
  { courseId: string; lecture: Lecture },
  NewLecture,
  { rejectValue: CourseFailure }
>(
  "courses/createLecture",
  async ({ courseId, payload }, { rejectWithValue }) => {
    try {
      const data = await request<{ lecture: Lecture }>(
        `/courses/${courseId}/lectures`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );
      return { courseId, lecture: data.lecture };
    } catch (error) {
      return rejectWithValue(
        errorMessage(error, "Could not add this lesson."),
      );
    }
  },
);

const coursesSlice = createSlice({
  name: "courses",
  initialState,
  reducers: {
    clearOwnedCourses(state) {
      state.ownedCourses = [];
      state.ownedStatus = "idle";
      state.ownedError = "";
    },
    clearLectures(state) {
      state.lectureCourseId = null;
      state.lectures = [];
      state.lectureStatus = "idle";
      state.lectureError = "";
      state.selectedLecture = null;
      state.selectedLectureId = null;
      state.selectedLectureStatus = "idle";
      state.selectedLectureError = "";
    },
  },
  extraReducers(builder) {
    builder
      .addCase(fetchCourses.pending, (state) => {
        state.catalogStatus = "loading";
        state.catalogError = "";
      })
      .addCase(fetchCourses.fulfilled, (state, action) => {
        state.courses = action.payload;
        state.catalogStatus = "succeeded";
      })
      .addCase(fetchCourses.rejected, (state, action) => {
        state.catalogStatus = "failed";
        state.catalogError =
          action.payload || "Could not load courses.";
      })
      .addCase(fetchOwnedCourses.pending, (state) => {
        state.ownedStatus = "loading";
        state.ownedError = "";
      })
      .addCase(fetchOwnedCourses.fulfilled, (state, action) => {
        state.ownedCourses = action.payload;
        state.ownedStatus = "succeeded";
      })
      .addCase(fetchOwnedCourses.rejected, (state, action) => {
        state.ownedStatus = "failed";
        state.ownedError =
          action.payload || "Could not load your courses.";
      })
      .addCase(createCourse.pending, (state) => {
        state.mutationLoading = true;
      })
      .addCase(createCourse.fulfilled, (state, action) => {
        replaceCourse(state.courses, action.payload);
        replaceCourse(state.ownedCourses, action.payload);
        state.mutationLoading = false;
      })
      .addCase(createCourse.rejected, (state) => {
        state.mutationLoading = false;
      })
      .addCase(updateCourse.pending, (state) => {
        state.mutationLoading = true;
      })
      .addCase(updateCourse.fulfilled, (state, action) => {
        replaceCourse(state.courses, action.payload);
        replaceCourse(state.ownedCourses, action.payload);
        state.mutationLoading = false;
      })
      .addCase(updateCourse.rejected, (state) => {
        state.mutationLoading = false;
      })
      .addCase(deleteCourse.pending, (state) => {
        state.mutationLoading = true;
      })
      .addCase(deleteCourse.fulfilled, (state, action) => {
        state.courses = state.courses.filter(
          (course) => course._id !== action.payload,
        );
        state.ownedCourses = state.ownedCourses.filter(
          (course) => course._id !== action.payload,
        );
        state.mutationLoading = false;
      })
      .addCase(deleteCourse.rejected, (state) => {
        state.mutationLoading = false;
      })
      .addCase(fetchLectures.pending, (state, action) => {
        state.lectureCourseId = action.meta.arg;
        state.lectures = [];
        state.lectureStatus = "loading";
        state.lectureError = "";
        state.selectedLecture = null;
        state.selectedLectureId = null;
        state.selectedLectureStatus = "idle";
        state.selectedLectureError = "";
      })
      .addCase(fetchLectures.fulfilled, (state, action) => {
        if (state.lectureCourseId !== action.payload.courseId) return;
        state.lectures = action.payload.lectures;
        state.lectureStatus = "succeeded";
      })
      .addCase(fetchLectures.rejected, (state, action) => {
        if (state.lectureCourseId !== action.meta.arg) return;
        state.lectureStatus = "failed";
        state.lectureError =
          action.payload || "Could not load course lessons.";
      })
      .addCase(fetchLecture.pending, (state, action) => {
        if (state.lectureCourseId !== action.meta.arg.courseId) return;
        state.selectedLecture = null;
        state.selectedLectureId = action.meta.arg.lectureId;
        state.selectedLectureStatus = "loading";
        state.selectedLectureError = "";
      })
      .addCase(fetchLecture.fulfilled, (state, action) => {
        if (
          state.lectureCourseId !== action.payload.courseId ||
          state.selectedLectureId !== action.meta.arg.lectureId
        ) {
          return;
        }
        state.selectedLecture = action.payload.lecture;
        state.selectedLectureStatus = "succeeded";
      })
      .addCase(fetchLecture.rejected, (state, action) => {
        if (
          state.lectureCourseId !== action.meta.arg.courseId ||
          state.selectedLectureId !== action.meta.arg.lectureId
        ) {
          return;
        }
        state.selectedLectureStatus = "failed";
        state.selectedLectureError =
          action.payload || "Could not load this lesson.";
      })
      .addCase(createLecture.pending, (state) => {
        state.lectureMutationLoading = true;
      })
      .addCase(createLecture.fulfilled, (state, action) => {
        state.lectureMutationLoading = false;
        if (state.lectureCourseId === action.payload.courseId) {
          state.lectures.push(action.payload.lecture);
          state.lectureStatus = "succeeded";
        }
        for (const course of [...state.courses, ...state.ownedCourses]) {
          if (course._id === action.payload.courseId) {
            course.lectures = [
              ...(course.lectures || []),
              action.payload.lecture,
            ];
          }
        }
      })
      .addCase(createLecture.rejected, (state) => {
        state.lectureMutationLoading = false;
      });
  },
});

export const { clearOwnedCourses, clearLectures } = coursesSlice.actions;
export default coursesSlice.reducer;
