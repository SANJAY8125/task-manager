# Task Manager — Full-Stack Web Application

A clean, minimal task management app built with **React** (frontend) and **Express** (backend).

---

## ✨ Features

| Feature | Details |
|---|---|
| **CRUD Operations** | Create, read, toggle complete, edit title, and delete tasks |
| **Filter Tabs** | View All, Pending, or Completed tasks |
| **Stats Bar** | Live counts for total / pending / completed |
| **Loading State** | Spinner while fetching data from the API |
| **Error Handling** | Friendly message + retry button if the backend is unreachable |
| **Inline Editing** | Click ✏️ to rename a task (Enter to save, Esc to cancel) |
| **Responsive UI** | Works on desktop and mobile |
| **Optimistic Updates** | UI updates instantly without refetching the full list |

---

## 📁 Project Structure

```
task-manager/
├── backend/
│   ├── package.json
│   └── server.js            # Express API (5 endpoints)
├── frontend/
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── api/
│   │   │   └── tasksApi.js   # Centralised fetch wrapper
│   │   ├── components/
│   │   │   ├── TaskForm.jsx  # New-task input + button
│   │   │   ├── TaskItem.jsx  # Single task row (toggle, edit, delete)
│   │   │   └── TaskList.jsx  # Filtered list + empty state
│   │   ├── App.js            # Root component (state, handlers, layout)
│   │   ├── App.css           # All styles (design tokens, components)
│   │   ├── index.js          # React entry point
│   │   └── index.css         # Base reset
│   └── package.json
└── README.md
```

---

## 🚀 Setup & Run

### Prerequisites

- **Node.js** ≥ 16
- **npm** ≥ 8

### 1. Start the Backend

```bash
cd task-manager/backend
npm install       # installs express, cors, uuid
npm start         # starts on http://localhost:5000
```

### 2. Start the Frontend

Open a **new terminal**:

```bash
cd task-manager/frontend
npm install       # (already done if you scaffolded with create-react-app)
npm start         # starts on http://localhost:3000
```

The React app will open automatically in your browser. Make sure the backend is running first so the fetch calls succeed.

---

## 🔌 API Endpoints

| Method | Endpoint | Body | Description |
|---|---|---|---|
| `GET` | `/tasks` | — | Return all tasks |
| `POST` | `/tasks` | `{ "title": "string" }` | Create a task |
| `PATCH` | `/tasks/:id` | — | Toggle `completed` |
| `PUT` | `/tasks/:id` | `{ "title": "string" }` | Update title |
| `DELETE` | `/tasks/:id` | — | Delete a task |

All responses follow the shape:

```json
{ "success": true, "data": { ... } }
```

Errors return:

```json
{ "success": false, "error": "message" }
```

---

## 🗃️ Task Data Model

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "title": "Review project requirements",
  "completed": false,
  "createdAt": "2026-04-10T12:00:00.000Z"
}
```

---

## 🧩 Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18 (CRA), functional components, hooks (`useState`, `useEffect`, `useCallback`) |
| Backend | Node.js, Express 4 |
| Storage | In-memory array (no database) |
| IDs | `uuid` v4 |
| Communication | REST / JSON via `fetch` |

---

## 📝 Assumptions

1. **No persistent storage** — tasks reset when the backend restarts. This is by design (in-memory array).
2. **CORS** is enabled so the frontend (port 3000) can call the backend (port 5000).
3. **No authentication** — this is a single-user demo app.
4. **No build step needed for dev** — both servers use hot-reload (`react-scripts start` / `nodemon` or `node`).

---

## 📄 License

MIT — free for personal and commercial use.
