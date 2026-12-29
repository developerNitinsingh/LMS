# Learnova LMS

Learnova is a full-stack learning management system for browsing courses,
enrolling as a student, and creating and managing courses as a mentor.

> **Learning project:** I built Learnova as a hands-on project to practice
> modern full-stack development with React, Redux Toolkit, Express, MongoDB,
> authentication, role-based access control, REST APIs, and Cloudinary.

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Environment Variables](#environment-variables)
- [Installation and Local Setup](#installation-and-local-setup)
- [Running the Application](#running-the-application)
- [Available Scripts](#available-scripts)
- [API Overview](#api-overview)
- [Roles and Permissions](#roles-and-permissions)
- [Learning Goals](#learning-goals)
- [Known Limitations](#known-limitations)
- [Future Improvements](#future-improvements)
- [Contributing](#contributing)
- [License](#license)

## Features

### Students

- Browse the public course catalog
- Search courses and filter them by category
- View course details, duration, price, category, and instructor information
- Register and log in to a student account
- Enroll in courses
- Open enrolled courses and view their lectures
- Update account name and password

### Mentors

- Create, edit, and delete courses
- Upload course images through Cloudinary
- Add lectures with titles, descriptions, video URLs, and thumbnail URLs
- Manage lessons from the teaching dashboard
- View the learners enrolled in each owned course
- Access mentor-only pages and APIs

### Platform

- HTTP-only JWT cookie authentication
- Password hashing with bcrypt
- Student, mentor, and admin role support
- Protected frontend routes and backend middleware
- Redux Toolkit state management
- Responsive course cards and modal-based workflows
- Loading, error, retry, and notification states

## Tech Stack

### Frontend

- React 19
- TypeScript
- Vite
- React Router
- Redux Toolkit and React Redux
- Tailwind CSS
- Oxlint

### Backend

- Node.js
- Express 5
- TypeScript
- MongoDB and Mongoose
- JWT
- bcrypt
- Cookie Parser
- CORS
- Multer
- Cloudinary

## Project Structure

```text
01lms/
├── frontend/
│   ├── public/
│   └── src/
│       ├── api/          # Shared fetch and API error helpers
│       ├── components/   # Shared UI, modals, and route guards
│       ├── pages/        # Explore, learning, teaching, and account pages
│       ├── store/        # Redux Toolkit store, auth, and course slices
│       ├── styles/       # Application styles
│       ├── types/        # Shared frontend TypeScript types
│       └── utils/        # Role and shared utility helpers
├── server/
│   ├── config/           # MongoDB connection configuration
│   ├── controllers/      # User, course, and lecture handlers
│   ├── middleware/       # Authentication, mentor, and upload middleware
│   ├── models/           # Mongoose user and course models
│   ├── routes/           # Express route definitions
│   ├── types/            # Express type extensions
│   └── utils/            # API errors and Cloudinary integration
└── README.md
```

## Prerequisites

Install the following before running the project:

- [Node.js](https://nodejs.org/) 18 or newer
- npm
- A MongoDB database, such as MongoDB Atlas or a local MongoDB instance
- A Cloudinary account for course image uploads

## Environment Variables

Create `server/.env` with the following values:

```env
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_long_random_jwt_secret
PORT=3000
NODE_ENV=development

CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
```

Do not commit real secrets or `.env` files to source control.

## Installation and Local Setup

Clone the repository and install dependencies in both applications:

```sh
git clone <your-repository-url>
cd 01lms

cd server
npm install

cd ../frontend
npm install
```

The frontend Vite server proxies `/api` requests to
`http://localhost:3000`, so the backend and frontend must use these default
ports during local development.

## Running the Application

Start the backend:

```sh
cd server
npm run server
```

Start the frontend in a second terminal:

```sh
cd frontend
npm run dev
```

Open `http://localhost:5173`.

To stop either development server, press `Ctrl+C` in its terminal.

## Available Scripts

### Frontend

Run these commands from `frontend/`:

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Type-check and build the production frontend |
| `npm run lint` | Run Oxlint |
| `npm run preview` | Preview the production build locally |

### Backend

Run these commands from `server/`:

| Command | Description |
| --- | --- |
| `npm start` | Start the server once with `tsx` |
| `npm run server` | Start the server with Nodemon and `tsx` |
| `npm run build` | Compile the TypeScript backend |

## API Overview

All API routes are prefixed with `/api`.

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/users` | Public | Create a student or mentor account |
| `POST` | `/users/login` | Public | Log in and set the HTTP-only JWT cookie |
| `GET` | `/users/me` | Authenticated | Restore the current session |
| `GET` | `/users/logout` | Public | Clear the login cookie |
| `PUT` | `/users/update` | Authenticated | Update name or password |
| `GET` | `/courses` | Public | List courses |
| `GET` | `/courses/get` | Mentor | List courses created by the mentor |
| `POST` | `/courses/create` | Mentor | Create a course |
| `PUT` | `/courses/:courseId` | Course owner | Update course details |
| `DELETE` | `/courses/:courseId` | Course owner | Delete a course |
| `POST` | `/courses/:courseId/enroll` | Authenticated | Enroll in a course |
| `GET` | `/courses/:courseId/enrolled-users` | Course owner | List enrolled learners |
| `GET` | `/courses/:courseId/lectures` | Owner or enrolled learner | List course lectures |
| `POST` | `/courses/:courseId/lectures` | Course owner | Add a lecture |
| `GET` | `/courses/:courseId/lectures/:lectureId` | Owner or enrolled learner | Get one lecture |

## Roles and Permissions

- **Student:** can browse, enroll, access enrolled lectures, and update their
  account.
- **Mentor:** has student capabilities plus course and lecture management
  permissions.
- **Admin:** retains mentor permissions in the course authorization middleware.
- Public registration accepts only the `student` and `mentor` roles.

Lecture access is granted only to the course owner or a user enrolled in the
course. JWT authentication is stored in an HTTP-only cookie and is sent with
frontend requests using `credentials: "include"`.

## Learning Goals

This project was built primarily as a learning exercise for:

- Building a React and TypeScript single-page application
- Organizing application state with Redux Toolkit
- Creating protected routes for user and mentor experiences
- Designing REST APIs with Express
- Using MongoDB and Mongoose models
- Implementing cookie-based JWT authentication
- Hashing passwords and validating roles
- Uploading and managing images with Multer and Cloudinary
- Handling loading, success, and failure states across the stack
- Working across separate frontend and backend projects in one repository

## Known Limitations

- There is no production deployment configuration
- There is no automated test suite yet
- Payment processing is not implemented
- Course and lecture progress tracking is not implemented
- Video URLs are stored for playback, not uploaded by the lecture API
- Public course listing does not expose lecture video URLs
- The course creation API currently initializes only title, description,
  createdBy, and Cloudinary image URL fields

## Future Improvements

- Add course and lecture unit/integration tests
- Add input validation and API schema validation
- Add pagination and full-text search
- Add course ratings and reviews
- Add lesson progress tracking and course completion
- Add payment and checkout integration
- Improve image, video, and file management
- Add Docker and production deployment setup
- Add password reset and email verification
- Improve accessibility and mobile layouts

## Contributing

Contributions, suggestions, and improvements are welcome.

1. Fork the repository.
2. Create a feature branch:
   `git checkout -b feature/your-feature-name`
3. Make your changes and run the available build and lint checks.
4. Commit the changes and open a pull request.

## License

No license has been specified for this project. If you plan to reuse or distribute
the code, add a license file and update this section.