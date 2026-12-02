import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { FelixSqliteDatabase } from './src/database/sqliteDatabase.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const DB_PATH = path.resolve(__dirname, 'data', 'felix-office.db');
const db = new FelixSqliteDatabase(DB_PATH);

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, runtime: 'web-server' });
  });

  // Tasks API
  app.get('/api/tasks', (_req, res) => {
    try {
      res.json(db.getTasks());
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Failed to load tasks' });
    }
  });

  app.post('/api/tasks', (req, res) => {
    try {
      const task = db.createTask(req.body ?? {});
      res.status(201).json(task);
    } catch (err) {
      res.status(400).json({ error: err instanceof Error ? err.message : 'Invalid task payload' });
    }
  });

  app.patch('/api/tasks/:id', (req, res) => {
    try {
      const updated = db.updateTask(req.params.id, req.body ?? {});
      if (!updated) {
        res.status(404).json({ error: 'Task not found' });
        return;
      }
      res.json(updated);
    } catch (err) {
      res.status(400).json({ error: err instanceof Error ? err.message : 'Failed to update task' });
    }
  });

  app.delete('/api/tasks/:id', (req, res) => {
    try {
      const deleted = db.deleteTask(req.params.id);
      res.json({ deleted });
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Failed to delete task' });
    }
  });

  // Reminders API
  app.get('/api/reminders', (_req, res) => {
    try {
      res.json(db.getReminders());
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Failed to load reminders' });
    }
  });

  app.post('/api/reminders', (req, res) => {
    try {
      const reminder = db.createReminder(req.body ?? {});
      res.status(201).json(reminder);
    } catch (err) {
      res.status(400).json({ error: err instanceof Error ? err.message : 'Invalid reminder payload' });
    }
  });

  app.patch('/api/reminders/:id', (req, res) => {
    try {
      const updated = db.updateReminder(req.params.id, req.body ?? {});
      if (!updated) {
        res.status(404).json({ error: 'Reminder not found' });
        return;
      }
      res.json(updated);
    } catch (err) {
      res.status(400).json({ error: err instanceof Error ? err.message : 'Failed to update reminder' });
    }
  });

  app.delete('/api/reminders/:id', (req, res) => {
    try {
      const deleted = db.deleteReminder(req.params.id);
      res.json({ deleted });
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Failed to delete reminder' });
    }
  });

  // Settings API
  app.get('/api/settings', (_req, res) => {
    try {
      res.json(db.getSettings());
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Failed to load settings' });
    }
  });

  app.put('/api/settings', (req, res) => {
    try {
      const saved = db.saveSettings(req.body ?? {});
      res.json(saved);
    } catch (err) {
      res.status(400).json({ error: err instanceof Error ? err.message : 'Invalid settings payload' });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Felix Office Assistant server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
