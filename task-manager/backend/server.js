const express = require('express');
const cors = require('cors');
const { v4: uuidv4 } = require('uuid');

const app = express();
const PORT = process.env.PORT || 5000;

// ─── Middleware ───────────────────────────────────────────────────────────────
app.use(cors());
app.use(express.json());

// ─── In-Memory Store ──────────────────────────────────────────────────────────
let tasks = [
  {
    id: uuidv4(),
    title: 'Review project requirements',
    completed: true,
    priority: 'high',
    dueDate: null,
    createdAt: new Date(Date.now() - 86400000).toISOString(), // yesterday
  },
  {
    id: uuidv4(),
    title: 'Set up the development environment',
    completed: false,
    priority: 'medium',
    dueDate: new Date(Date.now() + 86400000 * 2).toISOString(), // 2 days from now
    createdAt: new Date(Date.now() - 3600000).toISOString(), // 1 hour ago
  },
  {
    id: uuidv4(),
    title: 'Buy groceries for the week',
    completed: false,
    priority: 'low',
    dueDate: new Date(Date.now() + 86400000).toISOString(), // tomorrow
    createdAt: new Date().toISOString(),
  },
  {
    id: uuidv4(),
    title: 'Write documentation for API',
    completed: false,
    priority: 'high',
    dueDate: new Date(Date.now() + 86400000 * 3).toISOString(), // 3 days
    createdAt: new Date().toISOString(),
  },
];

// ─── Routes ───────────────────────────────────────────────────────────────────

/**
 * GET /tasks
 * Query params: ?search=keyword&priority=high&status=pending
 */
app.get('/tasks', (req, res) => {
  let result = [...tasks];

  // Search by title
  const { search, priority, status } = req.query;
  if (search) {
    const q = search.toLowerCase();
    result = result.filter((t) => t.title.toLowerCase().includes(q));
  }

  // Filter by priority
  if (priority && ['low', 'medium', 'high'].includes(priority)) {
    result = result.filter((t) => t.priority === priority);
  }

  // Filter by status
  if (status === 'completed') {
    result = result.filter((t) => t.completed);
  } else if (status === 'pending') {
    result = result.filter((t) => !t.completed);
  }

  // Sort: incomplete first, then by createdAt descending
  result.sort((a, b) => {
    if (a.completed !== b.completed) return a.completed ? 1 : -1;
    return new Date(b.createdAt) - new Date(a.createdAt);
  });

  // Stats
  const stats = {
    total: tasks.length,
    completed: tasks.filter((t) => t.completed).length,
    pending: tasks.filter((t) => !t.completed).length,
    highPriority: tasks.filter((t) => t.priority === 'high' && !t.completed).length,
  };

  res.json({ success: true, data: result, count: result.length, stats });
});

/**
 * POST /tasks
 * Body: { title, priority?, dueDate? }
 */
app.post('/tasks', (req, res) => {
  const { title, priority, dueDate } = req.body;

  if (!title || typeof title !== 'string' || title.trim() === '') {
    return res.status(400).json({
      success: false,
      error: 'Title is required and must be a non-empty string.',
    });
  }

  const validPriorities = ['low', 'medium', 'high'];
  const taskPriority = validPriorities.includes(priority) ? priority : 'medium';

  const newTask = {
    id: uuidv4(),
    title: title.trim(),
    completed: false,
    priority: taskPriority,
    dueDate: dueDate || null,
    createdAt: new Date().toISOString(),
  };

  tasks.push(newTask);
  res.status(201).json({ success: true, data: newTask });
});

/**
 * PATCH /tasks/:id
 * Toggles completed status
 */
app.patch('/tasks/:id', (req, res) => {
  const { id } = req.params;
  const taskIndex = tasks.findIndex((t) => t.id === id);

  if (taskIndex === -1) {
    return res.status(404).json({ success: false, error: 'Task not found.' });
  }

  tasks[taskIndex] = {
    ...tasks[taskIndex],
    completed: !tasks[taskIndex].completed,
  };

  res.json({ success: true, data: tasks[taskIndex] });
});

/**
 * PUT /tasks/:id
 * Updates task fields (title, priority, dueDate)
 * Body: { title?, priority?, dueDate? }
 */
app.put('/tasks/:id', (req, res) => {
  const { id } = req.params;
  const { title, priority, dueDate } = req.body;

  const taskIndex = tasks.findIndex((t) => t.id === id);
  if (taskIndex === -1) {
    return res.status(404).json({ success: false, error: 'Task not found.' });
  }

  if (title !== undefined) {
    if (typeof title !== 'string' || title.trim() === '') {
      return res.status(400).json({
        success: false,
        error: 'Title must be a non-empty string.',
      });
    }
    tasks[taskIndex].title = title.trim();
  }

  if (priority !== undefined) {
    const validPriorities = ['low', 'medium', 'high'];
    if (validPriorities.includes(priority)) {
      tasks[taskIndex].priority = priority;
    }
  }

  if (dueDate !== undefined) {
    tasks[taskIndex].dueDate = dueDate;
  }

  res.json({ success: true, data: tasks[taskIndex] });
});

/**
 * DELETE /tasks/:id
 */
app.delete('/tasks/:id', (req, res) => {
  const { id } = req.params;
  const taskIndex = tasks.findIndex((t) => t.id === id);

  if (taskIndex === -1) {
    return res.status(404).json({ success: false, error: 'Task not found.' });
  }

  tasks.splice(taskIndex, 1);
  res.json({ success: true, message: `Task ${id} deleted successfully.` });
});

/**
 * DELETE /tasks  (clear completed)
 * Body: { clearCompleted: true }
 */
app.post('/tasks/clear-completed', (req, res) => {
  const before = tasks.length;
  tasks = tasks.filter((t) => !t.completed);
  const removed = before - tasks.length;
  res.json({ success: true, message: `Cleared ${removed} completed tasks.`, removed });
});

// ─── 404 Handler ──────────────────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ success: false, error: 'Route not found.' });
});

// ─── Global Error Handler ─────────────────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ success: false, error: 'Internal server error.' });
});

// ─── Start Server ─────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`✅ Task Manager API running on http://localhost:${PORT}`);
});

module.exports = app;
