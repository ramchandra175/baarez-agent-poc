#!/bin/bash
# ============================================================
# start.sh – Start both Backend and Frontend together
# ============================================================
# Usage:
#   chmod +x start.sh
#   ./start.sh
# ============================================================

echo ""
echo "🤖 ======================================"
echo "    Baarez AI Agent – Full Stack POC"
echo "========================================"
echo ""

# ── Backend Setup ──────────────────────────────────────────
echo "📦 Setting up Backend..."
cd backend

if [ ! -d "venv" ]; then
  echo "   Creating Python virtual environment..."
  python3 -m venv venv
fi

source venv/bin/activate

echo "   Installing Python dependencies..."
pip install -r requirements.txt -q

echo "   Starting FastAPI server on http://localhost:8000 ..."
uvicorn main:app --reload --port 8000 &
BACKEND_PID=$!
echo "   ✅ Backend running (PID: $BACKEND_PID)"

# ── Frontend Setup ──────────────────────────────────────────
cd ../frontend
echo ""
echo "📦 Setting up Frontend..."

if [ ! -d "node_modules" ]; then
  echo "   Installing npm dependencies (this may take a minute)..."
  npm install
fi

echo "   Starting React app on http://localhost:3000 ..."
echo ""
echo "========================================"
echo "  ✅ Backend  → http://localhost:8000"
echo "  ✅ Swagger  → http://localhost:8000/docs"
echo "  ✅ Frontend → http://localhost:3000"
echo "========================================"
echo ""
echo "  Press Ctrl+C to stop everything."
echo ""

npm start

kill $BACKEND_PID 2>/dev/null
echo "Stopped."