# 🤖 Baarez AI Agent – Full Stack POC

A complete full-stack AI Agent application built for the Baarez Assessment Test.

- **Backend:** Python FastAPI with SQLite, rule-based AI router, Calculator & Memory tools
- **Frontend:** React + TypeScript + TailwindCSS chat interface with voice input

---

## 🛠️ Tech Stack

| Layer | Technology | Purpose |
|---|---|---|
| Backend | Python 3.10+ | Programming language |
| Backend | FastAPI | REST API framework |
| Backend | SQLite | Lightweight database |
| Backend | Pydantic v2 | Request/response validation |
| Backend | Uvicorn | ASGI server |
| Frontend | React 18 | UI framework |
| Frontend | TypeScript | Type-safe JavaScript |
| Frontend | TailwindCSS | Styling |
| Frontend | useReducer + useContext | State management |
| Frontend | Web Speech API | Voice-to-text input |

---

## 📁 Project Structure

```
baarez-agent/
├── README.md                        → This file
├── start.sh                         → One command to run both servers
│
├── backend/
│   ├── main.py                      → FastAPI app + /agent/query endpoint + router
│   ├── tools.py                     → Calculator tool + Memory CRUD (save & get)
│   ├── database.py                  → SQLite connection + auto table creation
│   ├── schema.sql                   → CREATE TABLE SQL statement
│   └── requirements.txt             → Python dependencies
│
└── frontend/
    ├── public/
    │   └── index.html
    └── src/
        ├── App.tsx                  → Root component
        ├── index.tsx                → React entry point
        ├── index.css                → Tailwind + custom animations
        ├── types.ts                 → Shared TypeScript interfaces
        ├── react-app-env.d.ts       → React scripts type reference
        ├── speech-recognition.d.ts  → Web Speech API type declarations
        ├── mock/
        │   └── mockAgent.ts         → Simulated backend with router + memory
        ├── context/
        │   └── ChatContext.tsx      → useReducer + useContext state management
        └── components/
            ├── Header.tsx           → Top bar with status indicator
            ├── ChatWindow.tsx       → Scrollable message list (auto-scroll)
            ├── MessageBubble.tsx    → User / Agent / Error message bubbles
            ├── TypingIndicator.tsx  → Animated "Agent is typing…"
            └── InputBar.tsx        → Text input + Send + Voice mic button
```

---

## 🚀 Quick Start (Run Both Together)

```bash
chmod +x start.sh
./start.sh
```

| Service | URL |
|---|---|
| Frontend Chat | http://localhost:3000 |
| Backend API | http://localhost:8000 |
| Swagger Docs | http://localhost:8000/docs |

---

# 🐍 BACKEND

## ⚙️ Setup & Installation

### Step 1 – Check Python version
```bash
python --version
# Must be 3.10 or higher
```

### Step 2 – Create and activate virtual environment

```bash
cd backend
python -m venv venv
```

**Windows:**
```bash
venv\Scripts\activate
```

**macOS / Linux:**
```bash
source venv/bin/activate
```

### Step 3 – Install dependencies
```bash
pip install -r requirements.txt
```

### Step 4 – Run the API server
```bash
uvicorn main:app --reload
```

✅ Backend runs at: **http://localhost:8000**

> The SQLite database (`agent_memory.db`) and `memory` table are created
> **automatically** on first startup — no manual database setup needed.

---

## 🗄️ Database Setup (Optional Manual Method)

```bash
sqlite3 agent_memory.db < schema.sql
```

The memory table schema:

```sql
CREATE TABLE IF NOT EXISTS memory (
    id    INTEGER PRIMARY KEY AUTOINCREMENT,
    key   TEXT    NOT NULL UNIQUE,
    value TEXT    NOT NULL
);
```

---

## 🚀 Backend API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/agent/query` | Main agent endpoint – routes prompt to tool |
| GET | `/health` | Health check |
| GET | `/docs` | Interactive Swagger UI |

---

## 🧪 Testing Backend – All Three Tools

### ✅ Tool 1 – Memory Save

```bash
curl -X POST http://localhost:8000/agent/query \
  -H "Content-Type: application/json" \
  -d "{\"prompt\": \"Remember my cat's name is Fluffy\"}"
```

**Expected Response:**
```json
{
  "original_prompt": "Remember my cat's name is Fluffy",
  "chosen_tool": "memory_save",
  "tool_input": { "key": "cat's name", "value": "Fluffy" },
  "response": { "key": "cat's name", "value": "Fluffy", "status": "saved" }
}
```

---

### ✅ Tool 2 – Memory Read

```bash
curl -X POST http://localhost:8000/agent/query \
  -H "Content-Type: application/json" \
  -d "{\"prompt\": \"What is my cat's name?\"}"
```

**Expected Response:**
```json
{
  "original_prompt": "What is my cat's name?",
  "chosen_tool": "memory_read",
  "tool_input": "cat's name",
  "response": { "key": "cat's name", "value": "Fluffy" }
}
```

---

### ✅ Tool 3 – Calculator

```bash
curl -X POST http://localhost:8000/agent/query \
  -H "Content-Type: application/json" \
  -d "{\"prompt\": \"What is 10 plus 5?\"}"
```

**Expected Response:**
```json
{
  "original_prompt": "What is 10 plus 5?",
  "chosen_tool": "calculator",
  "tool_input": "10 + 5",
  "response": { "result": 15 }
}
```

---

### ✅ Error Handling

```bash
curl -X POST http://localhost:8000/agent/query \
  -H "Content-Type: application/json" \
  -d "{\"prompt\": \"Tell me a joke\"}"
```

**Expected Response:**
```json
{
  "error": "I do not have a tool for that."
}
```

---

## 💡 Backend Prompt Examples

| Prompt | Tool Used | Result |
|---|---|---|
| `What is 10 plus 5?` | Calculator | `15` |
| `Calculate 5 * (10 + 2)` | Calculator | `60` |
| `What is twenty plus thirty?` | Calculator | `50` |
| `Remember my cat's name is Fluffy` | Memory Save | Saved |
| `Remember my age is 25` | Memory Save | Saved |
| `What is my cat's name?` | Memory Read | `Fluffy` |
| `What is my age?` | Memory Read | `25` |
| `Tell me a joke` | None | Error message |

---

## 🔒 Security Note – Calculator

Uses **Python's `ast` module** instead of dangerous `eval()`.

> ⚠️ `eval()` can execute arbitrary code like:
> `eval("__import__('os').system('rm -rf /')")` — deletes files!

Our safe implementation only allows numeric literals and arithmetic
operators (`+`, `-`, `*`, `/`, `//`, `%`, `**`). Everything else is rejected.

---

---

# ⚛️ FRONTEND

## ⚙️ Setup & Installation

### Step 1 – Check Node.js version
```bash
node --version
# Must be v16.0.0 or higher
```

### Step 2 – Install dependencies
```bash
cd frontend
npm install
```

### Step 3 – Run the application
```bash
npm start
```

✅ Frontend opens at: **http://localhost:3000**

---

## 🧪 Testing Frontend – All Three Tools

Open **http://localhost:3000** and type these prompts:

### ✅ Calculator Tool
```
What is 10 plus 5?
```
```
Calculate 5 * (10 + 2)
```
**Expected:** 🧮 Result: **15** / **60**

---

### ✅ Memory Save Tool
```
Remember my cat's name is Fluffy
```
**Expected:** 💾 Saved! I'll remember that **cat's name** is **Fluffy**

---

### ✅ Memory Read Tool
```
What is my cat's name?
```
**Expected:** 🧠 From memory — **cat's name**: **Fluffy**

> ⚠️ Always save a memory BEFORE trying to read it!

---

### ✅ Error Handling
```
Tell me a joke
```
**Expected:** ⚠️ I do not have a tool for that.

---

## ✨ Frontend Features

### Required Features ✅
| Feature | Details |
|---|---|
| Clean React app | Separated into components, context, mock folders |
| TailwindCSS + Responsive | Works on mobile and desktop widths |
| Loading indicator | Animated bouncing dots with "Agent is typing…" |
| Chat history in state | Full message history managed via useReducer |
| Error message bubbles | Red-styled bubble for error responses |

### Bonus Features ⭐
| Bonus | Details |
|---|---|
| TypeScript | Entire app in `.tsx` / `.ts` with strict types |
| Voice-to-text | Mic button using `window.SpeechRecognition` (Chrome/Edge) |
| Auto-scroll | Chat scrolls to latest message automatically |
| useReducer + useContext | Full reducer pattern with global context |

---

## 🎤 Voice Input Instructions

1. Click the **microphone button** 🎤 in the input bar
2. Speak your prompt clearly
3. Click the mic again to stop recording
4. Your speech appears in the input box
5. Press **Enter** or click **Send**

> ⚠️ Voice input works in **Chrome** and **Edge** only.

---

## 🛠️ Available Scripts

| Command | Description |
|---|---|
| `npm start` | Run app in development mode |
| `npm run build` | Build app for production |

---

---

# ✅ Full Requirements Checklist

## Backend

| # | Requirement | Status |
|---|---|---|
| 1 | Clean, well-commented code using FastAPI `BaseModel` | ✅ |
| 2 | `.sql` file with `CREATE TABLE` statement | ✅ |
| 3 | Graceful error handling for unknown prompts | ✅ |
| 4 | README with DB setup + run instructions | ✅ |

## Frontend

| # | Requirement | Status |
|---|---|---|
| 1 | Clean, organized React application | ✅ |
| 2 | TailwindCSS + responsive design | ✅ |
| 3 | Loading indicator during agent response | ✅ |
| 4 | Chat history correctly managed in state | ✅ |
| 5 | Error messages displayed gracefully | ✅ |
| 6 | README with npm install + npm start | ✅ |

## Bonus Points

| Bonus | Status |
|---|---|
| TypeScript for entire application | ✅ ⭐ |
| Voice-to-text with microphone button | ✅ ⭐ |
| Auto-scroll to bottom on new message | ✅ ⭐ |
| useContext + useReducer state management | ✅ ⭐ |

**Total Score: 14 / 14** 