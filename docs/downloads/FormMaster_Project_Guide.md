# FormMaster – Project Guide (How to Run)

This guide walks you through running the complete **MERN + Playwright** FormMaster project after downloading the zip.

---

## 1. Requirements

| Tool | Version | Notes |
|------|---------|--------|
| Node.js | 18 or newer | Includes npm |
| MongoDB | 6+ or Atlas | Local install or cloud free tier |
| Git (optional) | — | Only if cloning instead of zip |

Check versions:

```bash
node -v
npm -v
```

---

## 2. Extract the project

```bash
unzip formmaster.zip
cd formmaster
```

You should see:

```
formmaster/
  client/
  server/
  README.md
  PROJECT_GUIDE.md
```

---

## 3. Configure the backend

```bash
cd server
cp .env.example .env
```

Open `.env` and set at least:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/formmaster
JWT_SECRET=replace_with_a_long_random_string
CLIENT_URL=http://localhost:5173
```

**MongoDB Atlas users:** paste your full connection string into `MONGODB_URI`.

**Local testing against localhost sites:** add:

```env
ALLOW_LOCALHOST=true
```

---

## 4. Install backend dependencies & Playwright

```bash
# still inside server/
npm install
npx playwright install chromium
```

Start the API (development with auto-reload):

```bash
npm run dev
```

You should see:

```
MongoDB connected
FormMaster API listening on http://localhost:5000
```

Keep this terminal open.

---

## 5. Install & start the frontend

Open a **new terminal**:

```bash
cd formmaster/client
npm install
npm run dev
```

Vite will print something like:

```
  ➜  Local:   http://localhost:5173/
```

Open that URL in your browser.

---

## 6. First-time usage

1. Click **Create one** and register (name, email, password ≥ 8 chars).
2. Go to **Projects** → **New project**.
3. Enter a name and a **public** `https://` URL you are allowed to test.
4. Select suites (Smoke / Forms / Validation).
5. Click **Run tests**.
6. Return to **Dashboard** and open the run to see live results.

Runs execute in the background. The run detail page polls every few seconds while status is `queued` or `running`.

---

## 7. Common problems

| Symptom | Fix |
|---------|-----|
| `MongoServerError` / connection refused | Start MongoDB locally or fix Atlas URI & network access |
| CORS error in browser | Ensure `CLIENT_URL` matches the Vite URL |
| Playwright browser missing | Re-run `npx playwright install chromium` inside `server/` |
| Target URL blocked | Only public http(s) hosts are allowed by default; set `ALLOW_LOCALHOST=true` for local demos |
| Port already in use | Change `PORT` in `.env` or free port 5000 / 5173 |

Health check:

```bash
curl http://localhost:5000/api/health
```

---

## 8. Production-style build (optional)

```bash
# Frontend
cd client
npm run build
# Serve the dist/ folder with any static host, or configure Express to serve it

# Backend
cd server
NODE_ENV=production node src/index.js
```

Use a strong `JWT_SECRET` and never commit `.env`.

---

## 9. Project purpose (reminder)

FormMaster is a **learning / internal QA helper**. It is not a substitute for professional penetration testing, load testing, or testing sites you do not own or have permission to probe. Always test only authorized targets.

---

Happy testing!
