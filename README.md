# Expense Tracker API

Features:
- User registration & login (JWT auth)
- CRUD expenses (amount, category, date, description, optional notes)
- Monthly summaries (total per month & per category within month)
- Category breakdown by date range (for charts)
- Export expenses to CSV or Excel (filtered by date range)
- Secure: password hashing, JWT, helmet, cors

## Tech Stack
Express, MongoDB/Mongoose, JWT, Joi validation, exceljs, json2csv, dayjs.

## Installation & Running (Backend API)
Prerequisites: Node.js >= 18, MongoDB running locally (or Atlas URI), npm.

1. Clone & enter project directory.
2. Copy environment file:
```
cp .env.example .env
```
3. Edit `.env` (ensure a valid `MONGODB_URI` & strong `JWT_SECRET`).
4. Install dependencies:
```
npm install
```
5. Start dev server (nodemon):
```
npm run dev
```
API runs at: http://localhost:${PORT or 5000}/api (health: /api/health)

Production build (just Node app):
```
NODE_ENV=production node src/server.js
```

### Useful Backend Scripts
- `npm run dev` – development with reload
- `npm run lint` – lint check
- `npm run lint:fix` – auto-fix
- `npm run format` – Prettier format

## Installation & Running (Frontend Client)
The React client lives in `client/`.

1. Navigate & copy env:
```
cd client
cp .env.example .env
```
2. Adjust `VITE_API_URL` if backend not at default.
3. Install deps:
```
npm install
```
4. Run dev server:
```
npm run dev
```
Open: http://localhost:5173

Build production static assets:
```
npm run build
npm run preview   # optional local preview
```

## Running Both Together
In one terminal (backend):
```
npm run dev
```
In another terminal (frontend):
```
cd client && npm run dev
```
Login/register via UI and start adding expenses.

## Environment Variables
Backend `.env`:
- `PORT` (default 5000)
- `MONGODB_URI` (e.g. mongodb://localhost:27017/expense_tracker)
- `JWT_SECRET` (long random string)
- `NODE_ENV` (development | production)

Frontend `client/.env`:
- `VITE_API_URL` (e.g. http://localhost:5000/api)

## Basic Usage Flow
1. Register a user (`POST /api/auth/register`).
3. Receive token; stored by frontend in localStorage.
4. Auth header `Authorization: Bearer <token>` on subsequent calls.
5. Create expenses; list with optional date / pagination query params.
6. View aggregated reports & export CSV/Excel.

## Troubleshooting
- 401 errors: missing/expired Bearer token.
- Mongo connection fail: verify `MONGODB_URI` and Mongo daemon running.
- CORS issues: ensure frontend points to correct `VITE_API_URL`.

## Default Categories
Users are initialized with a default set of categories (e.g. Food, Transport, Housing, Utilities, Healthcare, Entertainment, Subscriptions, Education, Travel, Groceries, Salary, Other). Future enhancement: user-managed category CRUD.

## API Endpoints
Auth:
- POST /api/auth/register {name,email,password}
  <img width="892" height="396" alt="image" src="https://github.com/user-attachments/assets/29c4adce-6e12-4209-9938-8635f1c9c2e1" />

- POST /api/auth/login {email,password}
  
  <img width="565" height="340" alt="image" src="https://github.com/user-attachments/assets/9920b59f-185e-43d0-baeb-cd58ccbfd70e" />

- GET  /api/auth/me (Bearer token)

Expenses:
- POST   /api/expenses
- GET    /api/expenses?from=2025-01-01&to=2025-01-31&page=1&limit=20
- GET    /api/expenses/:id
- PUT    /api/expenses/:id
- DELETE /api/expenses/:id
  <img width="815" height="735" alt="image" src="https://github.com/user-attachments/assets/dda074ab-deb6-4f06-8f2a-890c634a27d4" />

Reports:
- GET /api/reports/monthly?year=2025  -> { year, months: [ { month, total, byCategory } ] }
- GET /api/reports/categories?from=2025-01-01&to=2025-01-31 -> { range, categories: [ { category, total } ] }

Export:
- GET /api/exports/expenses.csv?from=2025-01-01&to=2025-01-31
- GET /api/exports/expenses.xlsx?from=2025-01-01&to=2025-01-31

All protected (except register/login).

## Frontend (React)
Created in `client/` with Vite.

Setup:
```
cd client
cp .env.example .env   # adjust VITE_API_URL if backend port differs
npm install
npm run dev
```
Access: http://localhost:5173 (default Vite port) – login/register then manage expenses & view summaries.

## Charts
Use /api/reports/monthly for a bar/line chart of monthly totals and stacked by category. Use /api/reports/categories for a pie/doughnut chart of category distribution in a range.

## Scripts
- dev: nodemon
- lint / lint:fix
- format

## Folder Structure
```
src/
  server.js
  app.js
  config/db.js
  models/User.js
  models/Expense.js
  middleware/
    auth.js
    errorHandler.js
    validate.js
  utils/
    asyncHandler.js
    generateToken.js
  validators/
    authValidators.js
    expenseValidators.js
  controllers/
    authController.js
    expenseController.js
    reportController.js
    exportController.js
  routes/
    authRoutes.js
    expenseRoutes.js
    reportRoutes.js
    exportRoutes.js
```

## ESLint & Prettier
Run lint & format scripts.

## License
MIT
