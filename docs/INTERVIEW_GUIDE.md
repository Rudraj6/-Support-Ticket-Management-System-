# Interview guide: follow the code

This guide follows the same requests a user or administrator makes. Start at the page, follow its API helper, then look at the matching Express route and controller. This is a practical way to explain the project without memorizing every file.

## 1. Find the main areas

| If you want to explain…                          | Start here                                    |
| ------------------------------------------------ | --------------------------------------------- |
| Page URLs and which page is protected            | `client/src/App.jsx`                          |
| Login state and restoring a session              | `client/src/context/AuthContext.jsx`          |
| Browser requests and shared 401 handling         | `client/src/api/client.js`                    |
| API endpoint definitions                         | `server/src/routes/`                          |
| Request validation                               | `server/src/validators/`                      |
| Ticket ownership and business rules              | `server/src/controllers/ticket.controller.js` |
| Admin listing, status counts, and status changes | `server/src/controllers/admin.controller.js`  |
| Database fields, defaults, and indexes           | `server/src/models/`                          |
| Seeded admin and sample records                  | `server/src/seed/seed.js`                     |
| API behavior tests                               | `server/tests/`                               |

## 2. Explain a new ticket

1. `client/src/pages/CreateTicket.jsx` submits the form.
2. `client/src/components/TicketForm.jsx` trims the title and description and shows field errors.
3. `client/src/api/tickets.js` sends `POST /api/tickets` through the shared Axios client.
4. `server/src/routes/ticket.routes.js` requires a signed-in user, validates the body, then calls the controller.
5. `server/src/controllers/ticket.controller.js` chooses the allowed fields, forces status to `Open`, and sets `createdBy` from the authenticated user. It never trusts those protected values from the browser.
6. `server/src/models/Ticket.js` applies the schema, defaults, timestamps, and indexes before MongoDB stores the ticket.

## 3. Explain why users cannot see each other’s tickets

Every user ticket query includes `createdBy: req.user._id`. The ticket detail, edit, and delete controllers use both the ticket ID and owner ID in the database query. A ticket owned by someone else therefore looks missing and returns 404. An owner can edit or delete only while its status is `Open`; the server checks that rule even if a browser manually sends the request.

## 4. Explain the administrator panel

1. `client/src/pages/AdminDashboard.jsx` owns the search, filters, sort order, page number, and status-change interaction.
2. `client/src/api/tickets.js` calls `GET /api/admin/tickets` and `GET /api/admin/stats`.
3. `server/src/routes/admin.routes.js` applies authentication and `requireRole('admin')` to every admin endpoint before validation or controller work.
4. `server/src/validators/ticket.validators.js` checks filter values. Empty values mean “All,” so they are treated as no filter.
5. `server/src/controllers/admin.controller.js` queries all tickets, populates each creator’s name and email, applies pagination and sorting, and groups tickets by status for the count cards.
6. Changing the status calls `PATCH /api/admin/tickets/:id/status`. The row updates immediately; if the API rejects the change, the browser restores its previous value.

The security boundary is the API route and controller. Hiding a page or dropdown in React is only a usability choice; it is not permission enforcement.

## 5. Explain authentication

`server/src/controllers/auth.controller.js` hashes new passwords through the `User` model. Login always uses the same “Invalid email or password” response for an unknown email or wrong password. A successful login signs a JWT and sets it in an HTTP-only cookie. `server/src/middleware/auth.js` verifies that cookie and loads the current user. `GET /api/auth/me` uses the same middleware to restore the session after a page refresh.

Registration explicitly sets `role: 'user'`. The administrator is created by the seed script from private environment settings, not through the public registration form.

## 6. Explain password recovery

1. The login page links to `client/src/pages/ForgotPassword.jsx`; it opens the reset form after the user submits an email.
2. The API validates the email and creates a random 32-byte token. The database stores only the SHA-256 hash and 15-minute expiry.
3. `server/src/utils/passwordResetEmail.js` sends the link via Resend in production; local development prints the link in the server terminal for testing.
4. The user submits the token and a new password. The API hashes the token, finds a matching unexpired record, updates the bcrypt password, and clears the reset fields, making the link single-use.
5. The endpoint gives the same response for existing and unknown email addresses so attackers cannot discover registered accounts.

A secure email link is the best fit for this small public app. Email/SMS one-time codes add delivery and expiry handling. Administrator-assisted reset is an emergency process, not self-service. Security questions are not recommended because answers are often guessable. A signed-in password change form helps current users but does not replace recovery.

## 7. Explain validation and errors

The route selects a validator from `server/src/validators/`; `server/src/middleware/validate.js` turns invalid values into field-level errors. Controller errors flow through `server/src/utils/asyncHandler.js` to `server/src/middleware/errorHandler.js`, so routes do not repeat error-response code. The client reads those responses in `client/src/api/client.js` and displays them in a form or toast.

## 8. Make a small interview change

Good small changes include adding a status filter option, changing the page size, or adding one allowed ticket priority. Trace the change through the UI option, the server validator, and a focused test. Keep the server validation in sync with the UI; browser validation alone is not enough.

## 9. Commands to demonstrate

```bash
npm run dev
npm run seed
npm test
npm run build
```

The root development command waits for the API port to open before starting Vite. This avoids a brief browser proxy connection error while MongoDB is still connecting.

Use private values in `server/.env`. Do not put credentials in a screenshot, commit, or interview recording.
