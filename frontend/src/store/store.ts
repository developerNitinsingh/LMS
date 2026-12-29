import { configureStore } from "@reduxjs/toolkit";
import authReducer from "./authSlice";
import coursesReducer, { createCourse } from "./coursesSlice";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    courses: coursesReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        // The create-course thunk carries FormData in its action metadata.
        ignoredActions: [
          createCourse.pending.type,
          createCourse.fulfilled.type,
          createCourse.rejected.type,
        ],
      },
    }),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
