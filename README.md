# Fullstack WebApp (Frontend + Backend)
This repository contains:
- `frontend/` — Vite + React app (todo list)
- `backend/` — Express + SQLite API (todos)

Quick start (locally):
1. Start backend:
   - `cd backend`
   - `npm install`
   - `npm start`
2. Start frontend:
   - `cd frontend`
   - `npm install`
   - `npm run dev`

To upload to GitHub:
```bash
git init
git add .
git commit -m "Initial commit"
gh repo create <your-username>/<repo-name> --public --source=. --remote=origin
git push -u origin main
```
Or use the GitHub website to create a new repo and push.
