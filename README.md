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
| After lazy loading (`React.lazy` + `Suspense`) | `292.47 kB` | `91.37 kB` | `AgentPanel-Cq4udZeY.js` (`4.13 kB`, gzip `1.69 kB`) |

---

## Task 3: Richardson Maturity Model Level

The SwiftParcel API reaches **Level 2 (HTTP Verbs & Status Codes)** of the Richardson Maturity Model.  
It exposes distinct resource-oriented URIs (`/api/v1/auth/*`, `/api/v1/hubs`, `/api/v1/parcels`, `/api/v1/parcels/:id/cancel`, `/api/v1/parcels/:id/status`) rather than a single RPC endpoint, and uses standard HTTP verbs (`GET`, `POST`, `PATCH`) paired with semantic HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`), without HATEOAS hypermedia links (Level 3).

---

## Task 4: MongoDB + Mongoose Schema Design, Validation & Error Mapping

Yes — Task 4 is fully implemented in `backend/models/` (`Customer`, `Hub`, `Parcel`), `backend/seed/seed.js`, `backend/routes/parcelRoutes.js`, and `backend/middleware/errorHandler.js`:

- **Collections (`{ timestamps: true }`):**
  - `Customer`: `name` (required), `email` (required, unique, lowercase), `password` (required, `select: false`), `phone` (String), `role` (`customer | agent | admin`, default `customer`).
  - `Hub`: `name` (required), `city` (required), `pincode` (required, 6-digit regex `/^\d{6}$/`), `isOperational` (Boolean, default `true`).
  - `Parcel`: `trackingId` (required, unique), `customerId` (ref `Customer`), `originHubId` (ref `Hub`), `destinationCity` (required), `weightKg` (min `0.1`, max `30`), `serviceType` (`standard | express`), `charge` (min `0`), `status` (`booked | in-transit | out-for-delivery | delivered | cancelled`), with compound index `{ customerId: 1, createdAt: -1 }`.
- **Seeded Data (`npm run seed`):** 4 hubs (Ahmedabad, Surat, Vadodara operational; Rajkot with `isOperational: false`) plus demo customer and agent accounts.
- **Business Rules Verified:**
  - `POST /api/v1/parcels` rejects non-operational/missing hubs (`400`), computes `charge = Math.round((50 + 20 * weightKg) * (serviceType === 'express' ? 1.5 : 1))` server-side ignoring client-supplied charges, generates `SP...` `trackingId`, and returns `201`.
  - `PATCH /api/v1/parcels/:id/cancel` allows cancellation only when `status === 'booked'` (else `400`).
  - `PATCH /api/v1/parcels/:id/status` enforces strict forward-only transitions (`booked -> in-transit -> out-for-delivery -> delivered`, returning `400` on skipped/backward transitions).
  - `GET /api/v1/parcels/my` filters by `req.user.id`, sorts newest first, and populates `originHubId` (`name city`).
- **Mongoose Error Mapping (`errorHandler.js`):**
  - `ValidationError` → `400` with `{ success: false, message, errors: [...] }`
  - Duplicate Key (`code: 11000`, e.g., duplicate email) → `409` `{ success: false, message: "Duplicate value for email: record already exists" }`
  - Invalid ObjectId (`CastError`) → `400` `{ success: false, message: "Invalid _id format" }`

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
