# CIS 3339 Homework 1: Student Management System

A full-stack Student Management System built with **Vue 3 (Composition API)**, **Vue Router**, **Pinia**, **Express**, and **MongoDB**.

Features:

- **Students:** add (name, student ID, phone, ZIP), search by name, view, and delete
- **Courses:** add (course ID, course name), list, and delete
- **Enrollments:** enroll an existing student in an existing course, and list all students in a course
- Validation, duplicate prevention (students, courses, enrollments), and cascading deletes (deleting a student or course also removes its enrollments)

## Required Software

- [Node.js](https://nodejs.org/) 22 or newer (includes npm)
- [MongoDB Community Edition](https://www.mongodb.com/try/download/community) running locally on port 27017

## Environment Variables

The real `.env` file is committed at `backend/.env`:

```
MONGODB_URI=mongodb://127.0.0.1:27017/cis3339_homework1
PORT=3000
```

| Variable      | Purpose                                   |
| ------------- | ----------------------------------------- |
| `MONGODB_URI` | Local MongoDB connection string           |
| `PORT`        | Port the Express server listens on (3000) |

No passwords or cloud credentials are used. The database and its collections and indexes are created automatically on first start; no setup, seed, or migration command is needed.

## Start MongoDB Community Edition

- **Windows:** MongoDB is usually installed as a service and starts automatically. If not, open *Services*, find **MongoDB Server**, and click *Start* (or run `net start MongoDB` in an administrator terminal).
- **macOS (Homebrew):** `brew services start mongodb-community`
- **Linux:** `sudo systemctl start mongod`

## Install, Build, and Run

Run these from the project's root folder:

```bash
npm install      # installs root, backend, and frontend dependencies
npm run build    # builds the Vue app into frontend/dist
npm start        # starts Express + MongoDB connection
```

`npm install` at the root automatically runs `scripts/install-all.js`, which installs the `backend` and `frontend` packages. It works the same on Windows, macOS, and Linux.

If you ever need to install the two parts by hand, this does the same thing:

```bash
cd backend && npm install && cd ../frontend && npm install && cd ..
```

Then open **http://localhost:3000** in your browser.

## Development Mode (optional)

Use two terminals for live reloading while coding:

```bash
npm run dev:backend    # terminal 1: API on http://localhost:3000
npm run dev:frontend   # terminal 2: Vue dev server on http://localhost:5173
```

The Vite dev server forwards `/api` requests to the backend.

## Project Structure

```
cis3339-homework1/
├── package.json            # root scripts: install, build, start
├── scripts/
│   └── install-all.js      # run by `npm install`: installs backend + frontend
├── backend/
│   ├── .env                # MongoDB connection settings (committed)
│   ├── server.js           # Express REST API + serves the built Vue app
│   └── models/             # Mongoose schemas: Student, Course, Enrollment
└── frontend/               # Vue 3 app created with Vite (npm create vue@latest)
    ├── vite.config.js
    └── src/
        ├── main.js         # creates the app, adds Pinia and the router
        ├── App.vue         # layout + navigation bar
        ├── api.js          # fetch helper for /api calls
        ├── router/         # Vue Router routes
        ├── stores/         # Pinia stores: students, courses, enrollments
        ├── composables/    # useStatus (success / error messages)
        ├── components/     # reusable forms and tables
        └── views/          # StudentsView, CoursesView, EnrollmentsView
```

## REST API

| Method | Endpoint                           | Description                                  |
| ------ | ---------------------------------- | -------------------------------------------- |
| GET    | `/api/students?name=john`          | Search students by name (all if no name)     |
| POST   | `/api/students`                    | Add a student `{ name, studentId, phone, zip }` |
| DELETE | `/api/students/:studentId`         | Delete a student and their enrollments       |
| GET    | `/api/courses`                     | List all courses                             |
| POST   | `/api/courses`                     | Add a course `{ courseId, name }`            |
| DELETE | `/api/courses/:courseId`           | Delete a course and its enrollments          |
| POST   | `/api/enrollments`                 | Enroll `{ studentId, courseId }`             |
| GET    | `/api/courses/:courseId/students`  | List students enrolled in a course           |

Errors are returned as JSON `{ "error": "..." }` with status codes 400 (validation), 404 (not found), 409 (duplicate), or 500.
