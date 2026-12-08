# SwiftParcel — Courier Booking & Tracking System

**Course:** ITUE301 — Advanced Web Development Frameworks (Set A)  
**Student:** `24dit003` (Batch `A`)

## Project Structure

- `/backend` — Express.js REST API, Mongoose models, JWT & RBAC middleware, `node-cache`, and Node.js `EventEmitter` notifications.
- `/frontend` — React (Vite) SPA with React Router, `AuthContext`, lazy-loaded `AgentPanel`, and parcel booking/tracking UI.

## Setup & Run Instructions

### 1. MongoDB Setup
Ensure MongoDB Server is running locally on `mongodb://127.0.0.1:27017` (or set `MONGO_URI` in `backend/.env` to your MongoDB Atlas connection string).

### 2. Backend Setup
```bash
cd backend
cp .env.example .env
npm install
npm run seed
npm start
```
The backend starts via `node server.js` (`npm start`) on `http://localhost:5000`.

### 3. Frontend Setup
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

*(Performance measurements, Richardson Maturity Model analysis, cache timing table, and scaling analysis will be added as each task is completed and verified.)*
