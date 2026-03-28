#!/bin/bash
echo "Starting Quantum Visual Simulator (Next.js Edition)..."

# Avoid port collisions
pkill -f uvicorn
pkill -f "next dev"

# Start backend
cd backend
python3 -m uvicorn main:app --port 8000 &
BACKEND_PID=$!
echo "FastAPI Backend started on port 8000 with PID $BACKEND_PID"

# Start Next.js frontend
cd ../next-frontend
npm run dev -- -p 3000 &
FRONTEND_PID=$!
echo "Next.js Frontend served on http://localhost:3000"

# Open in browser (MacOS)
sleep 4
open http://localhost:3000

# Trap to kill both processes when script is killed
trap "kill $BACKEND_PID $FRONTEND_PID; exit" INT TERM EXIT

echo "Press Ctrl+C to stop both servers."
wait
