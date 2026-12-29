import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { ApiError, errorMessage, request } from "../api/client";
import type { User } from "../types";

type AuthFailure = {
  message: string;
  unauthorized?: boolean;
};

type AuthState = {
  user: User | null;
  sessionStatus: "idle" | "loading" | "authenticated" | "unauthenticated" | "failed";
  sessionError: string;
  submitting: boolean;
  logoutSubmitting: boolean;
  profileSubmitting: boolean;
};

type LoginCredentials = {
  email: string;
  password: string;
};

type RegisterCredentials = LoginCredentials & {
  name: string;
  role: "student" | "mentor";
};

const initialState: AuthState = {
  user: null,
  sessionStatus: "idle",
  sessionError: "",
  submitting: false,
  logoutSubmitting: false,
  profileSubmitting: false,
};

export const restoreSession = createAsyncThunk<
  User,
  { force?: boolean } | undefined,
  { rejectValue: AuthFailure; state: { auth: AuthState } }
>(
  "auth/restoreSession",
  async (_, { rejectWithValue }) => {
    try {
      const data = await request<{ user: User }>("/users/me");
      return data.user;
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        return rejectWithValue({
          message: "",
          unauthorized: true,
        });
      }
      return rejectWithValue({
        message: errorMessage(error, "Could not restore your session."),
      });
    }
  },
  {
    condition: (options, { getState }) =>
      options?.force === true ||
      getState().auth.sessionStatus === "idle" ||
      getState().auth.sessionStatus === "failed",
  },
);

export const loginUser = createAsyncThunk<
  User,
  LoginCredentials,
  { rejectValue: AuthFailure }
>("auth/login", async (credentials, { rejectWithValue }) => {
  try {
    const data = await request<{ user: User }>("/users/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(credentials),
    });
    return data.user;
  } catch (error) {
    return rejectWithValue({
      message: errorMessage(error, "Login failed."),
    });
  }
});

export const registerUser = createAsyncThunk<
  User,
  RegisterCredentials,
  { rejectValue: AuthFailure }
>("auth/register", async (credentials, { rejectWithValue }) => {
  try {
    const data = await request<{ user: User }>("/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(credentials),
    });
    return data.user;
  } catch (error) {
    return rejectWithValue({
      message: errorMessage(error, "Sign up failed."),
    });
  }
});

export const updateUser = createAsyncThunk<
  User,
  { name: string; password?: string },
  { rejectValue: AuthFailure }
>("auth/updateProfile", async (profile, { rejectWithValue }) => {
  try {
    const data = await request<{ user: User }>("/users/update", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(profile),
    });
    return data.user;
  } catch (error) {
    return rejectWithValue({
      message: errorMessage(error, "Could not update your profile."),
    });
  }
});

export const logoutUser = createAsyncThunk<
  void,
  void,
  { rejectValue: AuthFailure }
>("auth/logout", async (_, { rejectWithValue }) => {
  try {
    await request("/users/logout");
  } catch (error) {
    return rejectWithValue({
      message: errorMessage(error, "Could not sign out."),
    });
  }
});

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    enrollmentAdded(state, action: { payload: string }) {
      if (!state.user) return;
      state.user.courseEnrolledIn = Array.from(
        new Set([...(state.user.courseEnrolledIn || []), action.payload]),
      );
    },
  },
  extraReducers(builder) {
    builder
      .addCase(restoreSession.pending, (state) => {
        state.sessionStatus = "loading";
        state.sessionError = "";
      })
      .addCase(restoreSession.fulfilled, (state, action) => {
        state.user = action.payload;
        state.sessionStatus = "authenticated";
      })
      .addCase(restoreSession.rejected, (state, action) => {
        if (action.meta.condition) return;
        if (action.payload?.unauthorized) {
          state.user = null;
          state.sessionStatus = "unauthenticated";
          state.sessionError = "";
          return;
        }
        state.sessionStatus = "failed";
        state.sessionError =
          action.payload?.message || "Could not restore your session.";
      })
      .addCase(loginUser.pending, (state) => {
        state.submitting = true;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.user = action.payload;
        state.sessionStatus = "authenticated";
        state.sessionError = "";
        state.submitting = false;
      })
      .addCase(loginUser.rejected, (state) => {
        state.submitting = false;
      })
      .addCase(registerUser.pending, (state) => {
        state.submitting = true;
      })
      .addCase(registerUser.fulfilled, (state) => {
        state.submitting = false;
      })
      .addCase(registerUser.rejected, (state) => {
        state.submitting = false;
      })
      .addCase(updateUser.pending, (state) => {
        state.profileSubmitting = true;
      })
      .addCase(updateUser.fulfilled, (state, action) => {
        state.user = action.payload;
        state.profileSubmitting = false;
      })
      .addCase(updateUser.rejected, (state) => {
        state.profileSubmitting = false;
      })
      .addCase(logoutUser.pending, (state) => {
        state.logoutSubmitting = true;
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.user = null;
        state.sessionStatus = "unauthenticated";
        state.logoutSubmitting = false;
      })
      .addCase(logoutUser.rejected, (state) => {
        state.logoutSubmitting = false;
      });
  },
});

export const { enrollmentAdded } = authSlice.actions;
export default authSlice.reducer;
