# Habit Garden

A daily habit tracker with a real backend: accounts, a SQLite database, and a
React frontend. Check off habits like drinking water, exercising, or limiting
screen time, and watch your streak "grow" a little plant.

```
habit-tracker/
├── backend/    Express API + SQLite database
└── frontend/   React app (Vite)
```

## 1. Run the backend

```bash
cd backend
npm install
cp .env.example .env
```

Open `.env` and set `JWT_SECRET` to a long random string. You can generate one with:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Then start the API:

```bash
npm start
```

It will run at `http://localhost:3001` and create a `data/habits.db` SQLite
file automatically on first run — no separate database install needed.

## 2. Run the frontend

In a second terminal:

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Open `http://localhost:5173`. Create an account, and you're in.

## How it works

- **Accounts**: email + password, hashed with bcrypt, sessions via JWT (30-day tokens).
- **Data**: each user's habits and daily check-offs live in SQLite, scoped to their account.
- **Streaks**: computed from consecutive days a habit was checked off.
- Every new account starts with four default habits (water, movement, screen
  time, sleep) — all editable, and you can add/rename/delete your own.

## Deploying this for real

This runs locally as-is. To put it on the internet:

- **Backend**: deploy the `backend/` folder to something like Render, Railway,
  Fly.io, or a small VPS. Set the same environment variables from `.env.example`
  in that platform's dashboard (never commit your real `.env` file).
- **Frontend**: deploy `frontend/` to Vercel, Netlify, or similar. Set
  `VITE_API_URL` to your deployed backend's URL (e.g. `https://your-api.onrender.com/api`).
- Update `CORS_ORIGIN` in the backend's env to your deployed frontend's URL,
  so the browser is allowed to call the API.
- SQLite is fine for a personal project or small number of users. If you
  outgrow it, the `backend/db.js` file is the only place that would need to
  change to move to Postgres.

## API reference

All routes except `/api/auth/*` require an `Authorization: Bearer <token>` header.

| Method | Path                    | Description                          |
|--------|-------------------------|---------------------------------------|
| POST   | /api/auth/register      | Create an account                     |
| POST   | /api/auth/login         | Log in                                |
| GET    | /api/tasks              | List your habits                      |
| POST   | /api/tasks              | Add a habit `{ name, icon }`          |
| PUT    | /api/tasks/:id          | Rename/edit a habit                   |
| DELETE | /api/tasks/:id          | Delete a habit                        |
| GET    | /api/completions        | Get your check-off history            |
| POST   | /api/completions/toggle | Toggle a habit for a date `{ taskId, date }` |
