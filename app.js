const express = require('express');
const { Pool } = require('pg');

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 3000;
const DATABASE_URL =
  process.env.DATABASE_URL ||
  'postgresql://postgres:postgres@db:5432/tasksdb';

const seedTasks = [
  { id: 1, name: 'Buy groceries', status: 'pending' },
  { id: 2, name: 'Finish lab report', status: 'done' },
  { id: 3, name: 'Read cloud notes', status: 'pending' },
  { id: 4, name: 'Push code to GitHub', status: 'done' },
  { id: 5, name: 'Review Docker logs', status: 'pending' },
  { id: 6, name: 'Clean EC2 instance', status: 'pending' },
  { id: 7, name: 'Tea', status: 'pending' }
];

const pool = new Pool({
  connectionString: DATABASE_URL
});

async function waitForDb(retries = 20, delayMs = 3000) {
  for (let i = 1; i <= retries; i++) {
    try {
      const client = await pool.connect();
      client.release();
      console.log('Connected to PostgreSQL');
      return;
    } catch (err) {
      console.log(`Database not ready yet (${i}/${retries}): ${err.message}`);
      if (i === retries) throw err;
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }
}

async function initDb() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS tasks (
      id INTEGER PRIMARY KEY,
      name TEXT NOT NULL,
      status TEXT NOT NULL
    )
  `);

  for (const task of seedTasks) {
    await pool.query(
      `
      INSERT INTO tasks (id, name, status)
      VALUES ($1, $2, $3)
      ON CONFLICT (id) DO NOTHING
      `,
      [task.id, task.name, task.status]
    );
  }
}

app.get('/', (req, res) => {
  res.send('Lab 8 CI/CD app is running');
});

app.get('/tasks', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM tasks ORDER BY id ASC');
    res.json(result.rows);
  } catch (err) {
    console.error('Error fetching tasks:', err.message);
    res.status(500).json({ error: 'Failed to fetch tasks' });
  }
});

app.post('/tasks', async (req, res) => {
  const { id, name, status } = req.body;

  if (!id || !name || !status) {
    return res.status(400).json({
      error: 'id, name, and status are required'
    });
  }

  try {
    const result = await pool.query(
      `
      INSERT INTO tasks (id, name, status)
      VALUES ($1, $2, $3)
      RETURNING *
      `,
      [id, name, status]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error('Error inserting task:', err.message);
    res.status(500).json({ error: 'Failed to insert task' });
  }
});

async function start() {
  try {
    await waitForDb();
    await initDb();
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (err) {
    console.error('App startup failed:', err.message);
    process.exit(1);
  }
}

start();
