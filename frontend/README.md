# Learnova frontend

Learnova is a React, TypeScript, React Router, Redux Toolkit, and Tailwind CSS
learning platform frontend. It connects to the Express API under `/api`; during
local development, Vite proxies these requests to `http://localhost:3000`.

## Source layout

- `src/api/` contains the typed API client.
- `src/components/` contains shared UI and modal components.
- `src/pages/` contains the Explore, My Learning, Teaching, and Account pages.
- `src/store/` contains the Redux Toolkit store, auth slice, and course slice.
- `src/styles/` contains custom styles for the course artwork and layouts that
  complement Tailwind utilities.
- `src/types/` and `src/utils/` contain shared models and role helpers.

React Router provides `/`, `/learning`, `/learning/:courseId`, `/teaching`,
`/account`, `/login`, and `/register`. Authenticated and mentor-only pages are
guarded by route components. Redux Toolkit owns session, course, and lesson
data; page-specific form, filter, and modal state stays local to the UI.

## Run locally

1. Start the backend from `server/` and configure its required environment
   variables and database.
2. From `frontend/`, install dependencies and start Vite:

   ```sh
   npm install
   npm run dev
   ```

The frontend sends credentials with API requests so the backend's HTTP-only
login cookie is used for authenticated actions.

## Frontend features

- Browse the public course catalog, search by course details, and filter by
  category.
- Register as a student or mentor, then log in and out.
- Enroll in courses, open lessons, and watch course videos in **My Learning**.
- Create, edit, and delete your courses from the mentor workspace.
- Add lessons with video and thumbnail URLs to courses you own.
- View enrolled learners for courses you own as a mentor.
- View and update your account name or password.

Administrator accounts retain mentor permissions. The public registration API
does not allow users to register as administrators. Learner progress tracking
and payment workflows are not provided by the current API.

## API contract used

- `POST /api/users` creates a `student` or `mentor` account; omitted roles
  default to `student`.
- `POST /api/users/login`, `GET /api/users/me`, and `GET /api/users/logout`
  handle sessions.
- `PUT /api/users/update` updates the signed-in user's name and/or password.
- `GET /api/courses` lists public courses and
  `POST /api/courses/:courseId/enroll` enrolls the signed-in user.
- Mentor-only course management uses `GET /api/courses/get`,
  `POST /api/courses/create`, and `PUT`/`DELETE /api/courses/:courseId`.
- Mentors can view learners for courses they own through
  `GET /api/courses/:courseId/enrolled-users`.
- Course owners can add lessons through
  `POST /api/courses/:courseId/lectures`. Enrolled learners and the course
  owner can load lessons through `GET /api/courses/:courseId/lectures` and
  `GET /api/courses/:courseId/lectures/:lectureId`.

## Checks

```sh
npm run build
npm run lint
```
