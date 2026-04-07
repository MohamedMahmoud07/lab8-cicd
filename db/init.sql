CREATE TABLE IF NOT EXISTS tasks (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  status TEXT NOT NULL
);

INSERT INTO tasks (id, name, status) VALUES
  (1, 'Buy groceries', 'pending'),
  (2, 'Finish lab report', 'done'),
  (3, 'Read cloud notes', 'pending'),
  (4, 'Push code to GitHub', 'done'),
  (5, 'Review Docker logs', 'pending'),
  (6, 'Clean EC2 instance', 'pending')
ON CONFLICT (id) DO NOTHING;
