# Support Desk

A full stack support ticket application built for the Full Stack Developer assignment. Customers create and manage their own support requests; administrators review every request and update its status. The code favors short, conventional files so an entry level developer can follow the request from the browser to MongoDB.

## Features

- Register and sign in with secure, HTTP only session cookies.
- Create, list, filter, edit, and delete your own tickets. Editing and deleting are available only while a ticket is Open.
- Admin overview with status counts, text search, filters, sorting, pagination, creator details, and status updates.
- Server-side validation, clear field errors, ownership checks, role checks, rate limits for login and registration, and escaped search patterns.
- Responsive layouts, loading states, empty states, confirmation dialogs, and accessible toast messages.
- MongoDB-backed data throughout. The client does not include mock ticket data.

## Technology choices

- **Express and Node.js:** a small, conventional JSON API with middleware for shared concerns.
- **MongoDB and Mongoose:** clear document models for users and tickets, schema validation, indexes, and population of ticket creators.
- **React 18, Vite and React Router:** fast local development and explicit page routes.
- **Axios:** one credential-aware API client, with shared handling for expired sessions.
- **Plain CSS:** one small design system and responsive rules without adding a utility framework.
- **Jest, Supertest and mongodb-memory-server:** request-level tests against a temporary MongoDB instance.

## Architecture

```text
Browser (React pages)
    │ Axios JSON requests + httpOnly cookie
    ▼
Express routes → validation → authentication / role checks → controllers
    │                                                     │
    └── centralized errors                                ▼
                                                Mongoose models → MongoDB
```

### Folder tour

- `server/src/config`: environment checks and the MongoDB connection.
- `server/src/models`: the user and ticket schemas and their indexes.
- `server/src/routes` and `validators`: API paths and input rules.
- `server/src/middleware`: cookie authentication, authorization, validation, and error responses.
- `server/src/controllers`: the business rules for users, tickets, and the admin dashboard.
- `server/src/seed`: repeatable demo account and ticket creation.
- `server/tests`: focused API tests with a fresh in-memory database.
- `client/src/api`: the Axios instance and resource-specific requests.
- `client/src/context`: restored login state and app-wide notifications.
- `client/src/components`: forms, navigation, status indicators, dialogs, and reusable page pieces.
- `client/src/pages`: the user, administrator, and authentication screens.
- `docs/screenshots`: assignment screenshot directory (capture the running app here before submission).
- `docs/INTERVIEW_GUIDE.md`: feature-by-feature paths for explaining the code during review.

## Data model

**User** stores a trimmed name, lowercase unique email, bcrypt-hashed password (never selected by default), and a `user` or `admin` role. Public API responses explicitly return only the user's ID, name, email, and role. Public registration always creates a `user`; seed configuration is the supported way to create an administrator.

**Ticket** stores a title, description, priority (`Low`, `Medium`, `High`), status (`Open`, `In Progress`, `Resolved`), and a required `createdBy` reference. Mongoose maintains `createdAt` and `updatedAt`. Indexes support owner lookup, status/priority filtering, and text lookup. Ticket searches use an escaped case-insensitive regular expression so user input cannot inject a regex expression.

## API

All endpoints are prefixed with `/api`. Responses use `{ success, data }` or `{ success: false, message, errors? }`. Validation errors contain `{ field, message }` entries.

| Method             | Path                        | Access               | Purpose                                        |
| ------------------ | --------------------------- | -------------------- | ---------------------------------------------- |
| POST               | `/auth/register`            | Public, rate limited | Create a user account                          |
| POST               | `/auth/login`               | Public, rate limited | Sign in and set the session cookie             |
| POST               | `/auth/logout`              | Public               | Clear the session cookie                       |
| GET                | `/auth/me`                  | Signed in            | Restore the current user                       |
| GET, POST          | `/tickets`                  | Signed in            | List your tickets; create an Open ticket       |
| GET, PATCH, DELETE | `/tickets/:id`              | Ticket owner         | Read; edit or delete an Open ticket            |
| GET                | `/admin/tickets`            | Admin                | Search, filter, sort, and paginate all tickets |
| GET                | `/admin/tickets/:id`        | Admin                | Read any ticket                                |
| PATCH              | `/admin/tickets/:id/status` | Admin                | Change a ticket's status                       |
| GET                | `/admin/stats`              | Admin                | Get counts by status and total                 |
| GET                | `/health`                   | Public               | Check API availability                         |

Ticket list query options: `status`, `priority`, `search`, `page`, `limit` (maximum 50), `sort` (`createdAt`, `updatedAt`, `title`, `priority`, or `status`), and `order` (`asc` or `desc`).

## Local setup

### Prerequisites

- Node.js 20 or newer and npm.
- MongoDB locally, or a MongoDB Atlas connection string.

### Install and configure

```bash
git clone https://github.com/Rudraj6/-Support-Ticket-Management-System-.git
cd -Support-Ticket-Management-System-
npm install
```

Copy `server/.env.example` to `server/.env` and set `MONGO_URI`, a random `JWT_SECRET` of at least 32 characters, `ADMIN_EMAIL`, and a private `ADMIN_PASSWORD` of at least 12 characters. `CLIENT_URL` defaults to the local Vite URL. Copy `client/.env.example` to `client/.env` only if you need to change the API path.

```bash
npm run seed
npm run dev
```

Open the Vite URL printed by the client (normally `http://localhost:5173`). The API runs on `http://localhost:5000`.

### Other commands

```bash
npm test          # API tests using a temporary MongoDB instance
npm run build     # production client build
npm run format    # format source code and docs for consistent reading
npm run format:check # check the formatting without writing files
npm start         # serve API and built client (NODE_ENV=production)
npm run seed      # add missing demo accounts and tickets without duplicating them
```

The seed operation synchronizes the configured administrator's name, role, and password to `ADMIN_EMAIL` and `ADMIN_PASSWORD`, and inserts only missing demo accounts and tickets. Re-run it after changing the admin password in `server/.env`; existing demo user passwords and tickets are preserved.

## Demo accounts

Set the seeded admin email and password in `server/.env`. Those values are the admin demo credentials; they are deliberately not committed to the repository. The seed creates these demo users with the initial password `UserDemoPass123!`:

| Role | Email              | Initial password   |
| ---- | ------------------ | ------------------ |
| User | `alex@example.com` | `UserDemoPass123!` |
| User | `sam@example.com`  | `UserDemoPass123!` |

Change demo credentials before exposing a deployment to anyone else.

## Deployment

`render.yaml` describes one Render web service that serves both the React client and Express API. Render is the simpler fit here because the app can deploy as the existing Node server without adapting Express to a serverless API or splitting the client and API across separate services. The build explicitly installs development dependencies because Vite is a build tool, then removes development-only packages before starting the production server. Create a MongoDB Atlas database. In Render, create a Blueprint from this GitHub repository and review `render.yaml`. Enter the requested private values such as `MONGO_URI`, `ADMIN_EMAIL`, and a strong `ADMIN_PASSWORD` in the Blueprint setup. Render generates `JWT_SECRET`; `CLIENT_URL` follows the assigned Render URL automatically. Express serves the built client and falls back to `index.html` for client routes. Run `npm run seed` once against the production database after setting environment variables.

**Live application:** [https://support-ticket-management-system-kb60.onrender.com](https://support-ticket-management-system-kb60.onrender.com)

**Health check:** [https://support-ticket-management-system-kb60.onrender.com/api/health](https://support-ticket-management-system-kb60.onrender.com/api/health)

The live page and health endpoint were checked after deployment. The health endpoint returned `{ "success": true, "data": { "status": "ok" } }`. To publish a later change, push it to `main` and confirm the new commit appears in the Render service's Deploys page. If automatic deployment is disabled, choose **Manual Deploy → Deploy latest commit**.

### Initial Render setup (the current service is already deployed)

1. Push the repository to GitHub and confirm the latest changes are on the default branch.
2. Create a MongoDB Atlas database user with a strong password. Allow network access from Render. Copy the application connection string and URL-encode reserved characters in the database password.
3. In Render choose **New → Blueprint**, connect this repository, select the root `render.yaml`, review the service, and deploy it.
4. During Blueprint creation, provide `MONGO_URI`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` when prompted. Render generates `JWT_SECRET`; the Blueprint copies the assigned service URL into `CLIENT_URL`. Confirm settings under **Environment** after creation.
5. If the production database is new or has not been seeded, run `npm run seed` with the production database settings from a Render shell (if available) or a local shell configured with the production `MONGO_URI`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD`. Visit `/api/health`, then verify registration, ticket creation, and admin status updates.

Keep Atlas and admin credentials only in Render Environment settings or your local ignored `.env` file. Do not commit them or include them in screenshots.

## Screenshots and recording

These screenshots show the login page, a user's ticket dashboard, and the administrator dashboard:

| Login                                                       | User dashboard                                                | Admin dashboard                                                 |
| ----------------------------------------------------------- | ------------------------------------------------------------- | --------------------------------------------------------------- |
| ![Support Desk login page](docs/screenshots/login-page.png) | ![User ticket dashboard](docs/screenshots/user-dashboard.png) | ![Admin ticket dashboard](docs/screenshots/admin-dashboard.png) |

The screen recording is stored with Git LFS because it is larger than GitHub's normal file preview limit. GitHub may show a size warning on the file page instead of playing it inline. Use the direct media link to download or open the MP4:

[Download / watch the screen recording](https://media.githubusercontent.com/media/Rudraj6/-Support-Ticket-Management-System-/refs/heads/main/docs/screenshots/support-ticket-demo.mp4).

## Known limitations

- Ticket descriptions are plain text; attachment uploads, comments, and email alerts are outside this assignment's scope.

## AI assistance disclosure

AI tools were used for scaffolding, boilerplate, and tests. The candidate should review and understand the code before presenting it, and should be ready to explain the request flow, validation and authorization rules, database models, and tests.

## Git history

The repository contains the requested feature-by-feature conventional commits, plus follow-up fixes for development API routing, admin credential seeding, and empty admin filters. Use `git log --oneline` to review the complete history.

1. `chore: init monorepo, gitignore, env examples`
2. `feat(server): express app, db connection, error handling`
3. `feat(server): user model and auth (register/login/logout/me)`
4. `feat(server): ticket model and user ticket CRUD with ownership checks`
5. `feat(server): admin endpoints (list/filter/search/status/stats)`
6. `feat(server): seed script`
7. `test(server): auth and permission tests`
8. `feat(client): scaffold, routing, auth context, api layer`
9. `feat(client): auth pages`
10. `feat(client): user dashboard, create/edit/detail`
11. `feat(client): admin dashboard`
12. `style/fix: responsive polish, empty/loading states`
13. `chore: deployment config`
14. `docs: README and screenshots`
