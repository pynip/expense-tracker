# Expense Tracker – Architecture & Integration Guide

This supplementary README explains:
- How Node.js (Express + Mongoose) and React were used
- Core architectural patterns & folder responsibilities
- Request lifecycle (file-to-file integration path)
- Auth + expense + reporting flows
- How edits were incrementally introduced
- Frontend ↔ Backend integration points
- How to extend (examples)

---
## 1. Technology Usage Summary

### Backend (Node.js / Express)
- **Express 5**: HTTP server & routing (feature routers grouped by domain).
- **Mongoose**: ODM mapping JS objects to MongoDB collections; schemas for `User`, `Expense`.
- **JWT (jsonwebtoken)**: Stateless auth; token signed on login/register, validated per request in auth middleware.
- **bcryptjs**: Password hashing (pre-save hook in `User` schema).
- **Joi**: Request body validation (auth & expenses) via custom `validate` middleware.
- **Day.js**: Simplified date boundary handling (start/end of day for filters).
- **Aggregation Pipelines**: `$match`, `$group`, `$month` in reporting.
- **exceljs / json2csv**: Exports for reporting (CSV / XLSX).
- **helmet / cors / morgan**: Basic security headers, cross-origin access, logging.

### Frontend (React + Vite)
- **Vite**: Fast dev server/bundler.
- **React Hooks**: Local component state, custom auth hook, context provider for global session.
- **Fetch API**: Thin wrapper in `client/src/api/client.js` to call backend with auth header injection.
- **LocalStorage**: Persists JWT token across reloads.
- **Pure CSS (Dark Theme)**: Domain-specific styling retained in `App.css`.

---
## 2. Folder & File Responsibilities (Backend)
```
src/
  server.js            -> Boots HTTP server (port listen) after DB connect
  app.js               -> Creates Express app instance; middleware & route mounting
  config/db.js         -> Mongoose connection logic
  config/defaultCategories.js -> Seed list for new users
  models/User.js       -> User schema + password hash + method matchPassword
  models/Expense.js    -> Expense schema (user ref, indexes)
  middleware/auth.js   -> JWT verification; populates req.user
  middleware/errorHandler.js -> Centralized error formatting
  middleware/validate.js -> Joi schema binding wrapper
  utils/asyncHandler.js -> Wraps async route handlers, funnels errors
  utils/generateToken.js -> Signs JWT (7d expiry)
  validators/*.js      -> Joi schemas for request validation
  controllers/*.js     -> Business logic per domain
  routes/*.js          -> Route definitions -> attach controllers & middleware
```

### Controller Specifics
- `authController.js`: register/login/me logic, returns tokens + user data (including categories).
- `expenseController.js`: CRUD + filtered list + pagination.
- `reportController.js`: Monthly aggregation (month + categories), category distribution.
- `exportController.js`: Streams filtered expenses as CSV or Excel.

---
## 3. Frontend Structure
```
client/src/
  main.jsx             -> Renders <App/> inside <AuthProvider>
  App.jsx              -> Conditional rendering: auth vs dashboard
  context/AuthProvider.jsx -> Context creation; supplies auth API
  hooks/useAuth.js     -> Manages token, loads /auth/me, login/register/logout methods
  api/client.js        -> Generic request + endpoint wrappers
  App.css              -> Dark theme styles
```

---
## 4. Request Lifecycle & File Integration Map

Example: Create Expense
1. React `App.jsx` form submit -> calls `api.createExpense` in `/client/src/api/client.js`.
2. `client.js` builds POST request `POST /api/expenses` with JWT header from `localStorage`.
3. Express route in `routes/expenseRoutes.js` matches `POST /` (mounted at `/api/expenses`).
4. Middlewares run (auth → validates JWT using `auth.js`, attaches user) then validation middleware (if applied).
5. Controller: `expenseController.createExpense` verifies category ∈ `req.user.categories`, inserts via `Expense.create`.
6. Mongoose persists doc; result JSON returns to fetch; React updates list.

Example: Monthly Summary
1. Frontend `Expenses` component calls `api.reportsMonthly(year)`.
2. Route: `GET /api/reports/monthly` → `routes/reportRoutes.js`.
3. Controller `reportController.monthlySummary` builds aggregation pipeline:
   - `$match` user + date range (start-of-year to next year) 
   - `$group` by `{ month: { $month: '$date' }, category }` summing `amount`
   - Second `$group` by month collecting categories + computing monthTotal
4. Maps result into `{ month, total, byCategory }` objects.
5. JSON consumed by React to render summary table.

Example: Auth Flow (Login)
1. `LoginRegister` calls `api.login` → `POST /api/auth/login`.
2. Route -> `authController.login`.
3. Finds user, password compare using `user.matchPassword` (bcrypt compare).
4. Issues JWT via `generateToken` (payload: userId; expiry 7d) and returns user + categories.
5. Frontend stores `token` in `localStorage`, sets user in context.
6. On reload, `useAuth.load()` calls `/auth/me`; backend `auth` middleware validates token, attaches `req.user`, controller returns user details.

---
## 5. Chronology of Key Edits (Backend & Frontend)
1. Initialize Node project (`npm init`) & install dependencies.
2. Add `server.js` + `app.js` skeleton; connect Mongo (db.js) and health route.
3. Create `User` model with password hashing; implement auth routes & controllers.
4. Implement JWT middleware (`auth.js`) + token helper.
5. Add `Expense` model + CRUD controllers + validation.
6. Add default categories config & integrate into `User` schema default.
7. Add reporting aggregation (`reportController`) using `$month` & category breakdown.
8. Add exports (CSV / Excel) controllers & routes.
9. Introduce global error handler, input validators, remove Express 5 wildcard crash pattern.
10. Scaffold React (Vite), implement auth UI + context.
11. Implement expense list, create form, integrate monthly summary API.
12. Add category dropdown (populated from user.categories) + default selection logic.
13. Dark theme styling + layout improvements.
14. README enhancement & usage docs.

---
## 6. Data Models & Relationships
- One `User` has an array of category strings (`categories`).
- One `Expense` belongs to exactly one `User` (`user` ObjectId ref). Queries always filtered by `user` context (multi-tenancy isolation via auth middleware).
- Reports aggregate only that user's expenses.

Indexes:
- `Expense`: compound indexes on `user` + `date` (implicitly via queries) for faster range scans (if not yet set explicitly, recommended future addition: `{ user: 1, date: -1 }`).

---
## 7. Error Handling Strategy
- Each async controller wrapped by `asyncHandler` → forwards exceptions to `errorHandler`.
- `errorHandler` shapes JSON: `{ message, stack (in dev) }`.
- Validation errors return 400 with message; auth issues return 401/403.

---
## 8. Security Measures
- Password hashing (bcrypt 10 rounds) before save.
- JWT includes only user id (minimal surface). 7d expiry.
- CORS restricted to frontend origin (adjust in `app.js` for production).
- Helmet default headers (could be tuned more for CSP later).

Planned: rate limiting, refresh token rotation, stricter validation / sanitization.

---
## 9. Frontend ↔ Backend Integration Points
| Concern            | Frontend File / Hook              | Backend Endpoint / File Path                      |
|--------------------|-----------------------------------|---------------------------------------------------|
| Login/Register     | `LoginRegister` + `useAuth`       | `POST /api/auth/login` / `register` → `authController.js` |
| Session Restore    | `useAuth.load()`                  | `GET /api/auth/me`                                |
| Create Expense     | `Expenses` form -> `api.createExpense` | `POST /api/expenses` → `expenseController.js`       |
| List Expenses      | `api.listExpenses`                | `GET /api/expenses`                               |
| Delete Expense     | `del()` in `Expenses`             | `DELETE /api/expenses/:id`                        |
| Monthly Summary    | `api.reportsMonthly`              | `GET /api/reports/monthly` → `reportController.js`|
| Category Breakdown | (future charts) `api.reportsCategories` | `GET /api/reports/categories`                |
| Export CSV/Excel   | Manual link (future UI)           | `/api/exports/expenses.csv|.xlsx`                |

---
## 10. Adding a New Feature Example (Category CRUD)
Backend Steps:
1. Create `validators/categoryValidators.js` (Joi for `name`).
2. Add controller `categoryController.js` with handlers: list/add/delete.
3. Append routes in `routes/categoryRoutes.js`, mount in `app.js` under `/api/categories`.
4. In `authController.me` & login/register responses, categories already present (auto-updated after change).
5. Update `User` model to ensure uniqueness (e.g., before push: check existence, normalize capitalization).

Frontend Steps:
1. Add API methods `api.addCategory`, `api.deleteCategory`.
2. Add CategoryManager component with form + list.
3. On successful add/delete, call `reload()` from auth context to refresh categories globally.

---
## 11. Extending Reporting (Example: Year + Category Filter Combined)
1. Add query params to `/reports/monthly?year=2025&category=Food`.
2. Modify `$match` stage in `monthlySummary` to include `{ category }` if provided.
3. Update frontend summary request to optionally pass selected category.

---
## 12. Deployment / Production Considerations
- Serve frontend build: place Vite build output in `public/` or configure Express static serving post-build.
- Use environment-based config for CORS origin.
- Add process manager (PM2) or container (Dockerfile + docker-compose for API + Mongo + frontend Nginx).
- Configure indexes & connection pool size for scale.

---
## 13. Testing Strategy (Planned)
- Jest + supertest for controllers (auth, expenses, reports).
- Use in-memory Mongo (mongodb-memory-server) for isolation.
- Separate `test` script in root `package.json`.

---
## 14. Common Integration Pitfalls Solved
| Issue | Resolution |
|-------|------------|
| Express 5 wildcard `*` causing crash | Replaced with explicit 404 + error middleware |
| Auth context not persisting user after refresh | Centralized state via `AuthProvider` instead of multiple hook instances |
| Category mismatch on expense create | Server-side validation rejecting unknown category |

---
## 15. Visual Flow (Textual)
User Action -> React Component -> API Wrapper -> HTTP Request -> Express Route -> Middleware (auth/validate) -> Controller -> Mongoose (DB) -> Response JSON -> State Update -> UI Re-render.

---
## 16. Quick Trace References
| Responsibility | File |
|----------------|------|
| Start Server | `src/server.js` |
| Build App Stack | `src/app.js` |
| Connect DB | `src/config/db.js` |
| JWT Auth Middleware | `src/middleware/auth.js` |
| Error Handling | `src/middleware/errorHandler.js` |
| Auth Token Generation | `src/utils/generateToken.js` |
| Monthly Aggregation | `src/controllers/reportController.js` |
| Password Hash Logic | `src/models/User.js` (pre save) |

---
## 17. Glossary
- **Controller**: Function handling a route's core logic.
- **Middleware**: Function that processes request before controller (auth, validation, errors).
- **Aggregation Pipeline**: MongoDB data transformation stages producing grouped metrics.
- **Context (React)**: Global state container to avoid prop drilling (session state here).

---
## 18. Next Suggested Enhancements
See root README "PENDING" list (category CRUD, charts, tests, rate limit, Docker, Swagger, etc.).

---
## 19. Summary
The system employs a clean separation: Express for REST & business rules, Mongoose for persistence, React for stateful UI. Integration relies on consistent, minimal JSON contracts and a single source of truth for auth state. This document maps how files collaborate so future contributors can safely extend functionality.

---
Maintainer Notes: Update this file whenever adding new domains (e.g., budgets, recurring expenses) to keep integration clarity high.
