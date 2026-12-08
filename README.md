# SwiftParcel — Courier Booking & Tracking System

**Course:** ITUE301 — Advanced Web Development Frameworks (Set A)  
**Roll Number:** `24dit003` · **Batch:** `A`  
**Repository:** `itue301-exam-24dit003-A`

---

## Folder Structure

- `/backend` — Express.js REST API, Mongoose schemas (`Customer`, `Hub`, `Parcel`), JWT + RBAC middleware, `node-cache`, and Node.js `EventEmitter` async notifications.
- `/frontend` — React (Vite) SPA with `AuthContext`, React Router, `ParcelCard`, live fare calculation, and lazy-loaded `AgentPanel`.

---

## Setup & Run Instructions

### 1. MongoDB Setup
1. Start local MongoDB Server (`mongodb://127.0.0.1:27017`) or obtain a MongoDB Atlas connection string.
2. Set `MONGO_URI` in `backend/.env` (use `backend/.env.example` as template).
3. Seed initial hubs (3 operational + 1 non-operational) and demo customer/agent accounts:
   ```bash
   cd backend
   npm run seed
   ```
   - Demo Customer: `sakshi@swiftparcel.in` / `customer123`
   - Demo Agent: `agent@swiftparcel.in` / `agent123`

### 2. Backend Setup
> The backend starts with `node server.js` or `npm start`.

```bash
cd backend
cp .env.example .env
npm install
npm start
```
Server runs on `http://localhost:5000` (configured via `PORT` in `backend/.env`).

### 3. Frontend Setup
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```
Frontend runs on `http://localhost:5173` and calls `VITE_API_URL` (`http://localhost:5000`).

---

## Task 2: Lazy Loading Bundle Size Comparison

Measured via `npm run build` (`vite build`) before and after switching `AgentPanel` to `React.lazy(() => import('./pages/AgentPanel'))` with `<Suspense>`:

| Build Variant | Main JS Bundle (`index-*.js`) | Main JS Gzip | Separate Lazy Chunk |
| --- | --- | --- | --- |
| Before lazy loading (static import) | `283.10 kB` | `88.89 kB` | None |
| After lazy loading (`React.lazy` + `Suspense`) | `280.99 kB` | `88.63 kB` | `AgentPanel-DProRIpc.js` (`3.63 kB`, gzip `1.52 kB`) |

---

## Task 3: Richardson Maturity Model Level

The SwiftParcel API reaches **Level 2 (HTTP Verbs & Status Codes)** of the Richardson Maturity Model.  
It exposes distinct resource-oriented URIs (`/api/v1/auth/*`, `/api/v1/hubs`, `/api/v1/parcels`, `/api/v1/parcels/:id/cancel`, `/api/v1/parcels/:id/status`) rather than a single RPC endpoint, and uses standard HTTP verbs (`GET`, `POST`, `PATCH`) paired with semantic HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`), without HATEOAS hypermedia links (Level 3).

---

## Task 5(b): Hub Cache Response-Time Evidence (`GET /api/v1/hubs`)

Measured end-to-end request latencies across 3 cache misses (`X-Cache: MISS`, served from MongoDB) and 3 cache hits (`X-Cache: HIT`, served from `node-cache` with 60s TTL):

| Trial | `X-Cache: MISS` (ms) | `X-Cache: HIT` (ms) |
| --- | --- | --- |
| Run 1 | `6.41 ms` | `3.14 ms` |
| Run 2 | `5.58 ms` | `3.44 ms` |
| Run 3 | `4.05 ms` | `2.42 ms` |
| **Average** | **`5.35 ms`** | **`3.00 ms`** |

Cache hits are ~44% faster on average because `node-cache` serves the serialized hub list directly from in-memory RAM and completely avoids MongoDB query round-trips and Mongoose document processing.

---

## Task 5(d): Scaling Analysis (3 Backend Instances Behind a Load Balancer)

With `node-cache` stored inside each instance's local RAM, calling `PATCH /api/v1/hubs/:id` only invalidates the cache on the single instance that receives the request, leaving the other two instances serving stale hub availability until their 60-second TTL expires. Similarly, an in-process `EventEmitter` handles `'parcel-booked'` events only inside the originating Node.js process, so background work cannot be distributed across instances and pending 2-second notifications are lost if that instance crashes or restarts. To fix both, replace `node-cache` with a shared external cache such as **Redis** (so all instances read and invalidate one shared `hubs:all` key) and replace `EventEmitter` with a durable message broker / queue such as **BullMQ (Redis)** or **RabbitMQ** consumed by worker processes. Externalizing both cache state and event queues keeps every Express instance **stateless**, allowing the load balancer to route requests to any replica safely and enabling horizontal scaling.
