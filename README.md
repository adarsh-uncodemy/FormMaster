# FormMaster – Automated Form Testing Platform

**MERN + Playwright** application for running safe, repeatable automated checks against web forms and pages you own or are authorized to test.

## Stack

| Layer | Technology |
|-------|------------|
| Frontend | React 18 + Vite + React Router |
| Backend | Node.js + Express |
| Database | MongoDB + Mongoose |
| Auth | JWT + bcrypt |
| Browser automation | Playwright (Chromium) |

## Features

- User registration and login (JWT)
- Project workspaces with base URL
- Test run launch with selectable suites: **Smoke**, **Forms**, **Validation**
- Playwright execution with screenshots on failure
- Per-case results, summaries, and run history
- Ownership checks on every resource
- Rate limiting, Helmet, CORS, input validation

## Prerequisites

- **Node.js** 18+ and npm
- **MongoDB** running locally (or a MongoDB Atlas connection string)
- Playwright will download Chromium on first install

## Quick start

### 1. Clone / extract

```bash
cd formmaster
```

### 2. Backend

```bash
cd server
cp .env.example .env
# Edit .env if needed (MongoDB URI, JWT_SECRET)
npm install
npx playwright install chromium
npm run dev
```

API runs at `http://localhost:5000`.

### 3. Frontend (new terminal)

```bash
cd client
npm install
npm run dev
```

App runs at `http://localhost:5173`.

### 4. Use the app

1. Open http://localhost:5173  
2. Register an account  
3. Create a project with a **public** https URL you are allowed to test  
4. Select suites and click **Run tests**  
5. View results from the Dashboard  

> **Safety:** By default the runner blocks `localhost` and private IP ranges.  
> For local demo targets set in `server/.env`:  
> `ALLOW_LOCALHOST=true`  
> (and optionally `ALLOW_PRIVATE=true`)

## Environment variables (`server/.env`)

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | `5000` | API port |
| `MONGODB_URI` | `mongodb://127.0.0.1:27017/formmaster` | MongoDB connection |
| `JWT_SECRET` | (required in prod) | Secret for signing tokens |
| `JWT_EXPIRES_IN` | `7d` | Token lifetime |
| `CLIENT_URL` | `http://localhost:5173` | CORS origin |
| `PLAYWRIGHT_HEADLESS` | `true` | Headless browser |
| `ALLOW_LOCALHOST` | unset | Set `true` to allow localhost targets |
| `ALLOW_PRIVATE` | unset | Set `true` to allow private IPs |

## API overview

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/api/auth/register` | No | Register |
| POST | `/api/auth/login` | No | Login |
| GET | `/api/auth/me` | Yes | Current user |
| GET/POST | `/api/projects` | Yes | List / create projects |
| GET/PUT/DELETE | `/api/projects/:id` | Yes | Project CRUD |
| GET/POST | `/api/runs` | Yes | List / create runs |
| GET | `/api/runs/:id` | Yes | Run + case results |
| GET | `/api/health` | No | Health check |

## Test suites

- **Smoke** – page loads, has title, no JS errors on load  
- **Forms** – form present, inputs present, submit control present  
- **Validation** – required fields / HTML5 validity, email format (when present)

## Project structure

```
formmaster/
├── client/                 # React (Vite) frontend
│   └── src/
│       ├── api.js
│       ├── context/
│       ├── pages/
│       └── components/
├── server/                 # Express API + Playwright
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/       # Playwright runner
│   │   └── index.js
│   └── uploads/            # Screenshots
└── README.md
```

## Notes

- Runs execute asynchronously after creation; refresh the run detail page to see progress.
- Screenshots are stored under `server/uploads/` and served at `/uploads/...`.
- This is an educational / internal QA helper, not a full commercial test platform.

## License

MIT – use freely for learning and authorized testing.
