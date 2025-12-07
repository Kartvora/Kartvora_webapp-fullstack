// Simple Express backend with SQLite (better-sqlite3)
const express = require('express');
const cors = require('cors');
const Database = require('better-sqlite3');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());

const dbFile = path.join(__dirname, 'data.sqlite');
const db = new Database(dbFile);
db.pragma('journal_mode = WAL');

// Initialize
db.prepare(`
  CREATE TABLE IF NOT EXISTS todos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    done INTEGER NOT NULL DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`).run();

// Routes
app.get('/api/todos', (req, res) => {
  const rows = db.prepare('SELECT id, title, done, created_at FROM todos ORDER BY id DESC').all();
  res.json(rows.map(r => ({ ...r, done: !!r.done })));
});

app.post('/api/todos', (req, res) => {
  const { title } = req.body;
  if (!title || !title.trim()) return res.status(400).json({ error: 'title required' });
  const info = db.prepare('INSERT INTO todos (title) VALUES (?)').run(title.trim());
  const row = db.prepare('SELECT id, title, done, created_at FROM todos WHERE id = ?').get(info.lastInsertRowid);
  res.status(201).json({ ...row, done: !!row.done });
});

app.put('/api/todos/:id', (req, res) => {
  const id = Number(req.params.id);
  const { title, done } = req.body;
  const existing = db.prepare('SELECT * FROM todos WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'not found' });
  db.prepare('UPDATE todos SET title = COALESCE(?, title), done = COALESCE(?, done) WHERE id = ?')
    .run(title ?? existing.title, done ? 1 : 0, id);
  const row = db.prepare('SELECT id, title, done, created_at FROM todos WHERE id = ?').get(id);
  res.json({ ...row, done: !!row.done });
});

app.delete('/api/todos/:id', (req, res) => {
  const id = Number(req.params.id);
  db.prepare('DELETE FROM todos WHERE id = ?').run(id);
  res.json({ success: true });
});

// Serve static frontend (optional) if built into ../frontend/dist
const frontendDist = path.join(__dirname, '..', 'frontend', 'dist');
const serveStatic = require('serve-static');
if (require('fs').existsSync(frontendDist)) {
  app.use('/', serveStatic(frontendDist));
  app.get('*', (req, res) => {
    res.sendFile(path.join(frontendDist, 'index.html'));
  });
}

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log('Backend started on port', PORT));
