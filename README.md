# IncidentFlow — Engineering Incident & Triage Tracker

## 1. Project Name & Description
**IncidentFlow** is a full-stack **MERN** (MongoDB, Express.js, React.js, Node.js) application built to solve a practical engineering workflow problem: small engineering and DevOps teams often track production incidents across scattered chat threads and spreadsheets, losing visibility into severity, ownership, status transitions, and root-cause notes. IncidentFlow centralizes incident logging, live triage filtering, status workflows, and chronological timeline updates in one lightweight interface.

## 2. Features & Functionality
- **Log & Validate Incidents**: Create incidents with title, affected service, severity (`low`, `medium`, `high`, `critical`), assignee, and description with both client-side and Mongoose schema validation.
- **Live Operational Metrics**: Real-time summary bar showing Total Incidents, Active/Open, Critical Active, and Resolved counts via MongoDB aggregation.
- **Search, Filter & Sort**: Filter by status (`open`, `investigating`, `mitigated`, `resolved`), severity, keyword search (title, description, service, assignee), and sort order.
- **Triage & Resolution Workflow**: Update status, reassign ownership, and document root cause / mitigation notes. Automatically records status transitions in the incident timeline and sets `resolvedAt` timestamps.
- **Chronological Timeline Notes**: Append timestamped updates from engineers during active incident response.
- **Centralized Error Handling**: Handles malformed MongoDB ObjectIds (`400`), schema validation errors (`400`), missing records (`404`), and unexpected server errors (`500`) cleanly.

## 3. Technologies Used
- **MongoDB & Mongoose**: Document storage, text/field indexes, pre-save hooks, and aggregation pipelines.
- **Express.js & Node.js**: RESTful API (`GET`, `POST`, `PATCH`, `DELETE`), CORS configuration, and centralized error middleware.
- **React.js & Vite**: Modular component architecture, React hooks, debounced search filtering, and Vite `/api` dev proxy.
- **Testing**: Node built-in test runner (`node --test`), `supertest`, and `mongodb-memory-server` for isolated API + MongoDB integration testing.

## 4. Application Architecture
```text
incidentflow/
├── client/                     # React + Vite frontend
│   ├── src/
│   │   ├── api/incidentApi.js  # Fetch wrapper & structured error parsing
│   │   ├── components/         # Header, StatsBar, FilterBar, IncidentList, IncidentForm, IncidentDetail
│   │   ├── App.jsx             # Top-level state & workflow orchestration
│   │   └── index.css           # Responsive dark-mode UI styles
│   └── vite.config.js          # Proxies /api requests to Express backend
└── server/                     # Node.js + Express + Mongoose backend
    ├── src/
    │   ├── config/db.js        # MongoDB connection helper
    │   ├── models/Incident.js  # Mongoose schema, validation, pre-save hooks
    │   ├── controllers/        # CRUD, timeline, and aggregation logic
    │   ├── routes/             # REST endpoints (/api/incidents)
    │   ├── middleware/         # ObjectId/body validation & error handler
    │   ├── app.js              # Express app configuration
    │   ├── server.js           # HTTP server & DB bootstrap
    │   └── seed.js             # Optional sample data seeder
    └── tests/incident.test.js  # End-to-end API + MongoDB integration tests
```

### API Endpoints
- `GET /api/health` — Health check
- `GET /api/incidents` — List incidents (supports `status`, `severity`, `search`, `sort`) + aggregated stats
- `GET /api/incidents/:id` — Fetch a single incident
- `POST /api/incidents` — Create a new incident
- `PATCH /api/incidents/:id` — Update status, assignee, or root cause
- `POST /api/incidents/:id/timeline` — Append a timeline update
- `DELETE /api/incidents/:id` — Delete an incident

## 5. Setup & Installation Instructions
### Prerequisites
- Node.js (v18+ recommended) and npm
- MongoDB (local `mongod` or a MongoDB Atlas connection string)

### Install Dependencies
```bash
# Backend
cd server
npm install
cp .env.example .env
# Update MONGODB_URI in server/.env if using MongoDB Atlas

# Frontend
cd ../client
npm install
```

## 6. Instructions to Run the Application
### Run Backend & Frontend (2 terminals)
```bash
# Terminal 1: Start Express API (http://localhost:5001)
# Option A — with your MongoDB / Atlas URI in server/.env:
cd server
npm run dev

# Option B — quick local demo (auto-starts in-memory MongoDB + seeds sample data):
cd server
npm run dev:demo

# Terminal 2: Start React + Vite frontend (http://localhost:5173)
cd client
npm run dev
```

### Optional: Seed Sample Data
```bash
cd server
node src/seed.js
```

### Run Automated Integration Tests
```bash
cd server
npm test
```

## 7. Screenshots / Demonstration
> Add screenshots or a short screen recording of the running application here before submitting your GitHub repository.

## 8. AI Development Experience (Code0 VS Code Extension)
> Open this project in VS Code with the **Code0** extension (`frigga.code0`) and document your hands-on experience using it during development, debugging, and verification.

## 9. Specific Tasks Completed with Code0 (3–5 Activities)
> Document 3–5 concrete activities you performed with Code0 in VS Code (e.g., component review, API validation, database schema check, debugging, or test generation), including:
> 1. **Task & Prompt/Context** — What you asked Code0 to assist with
> 2. **How Code0 Helped** — What suggestions or code it produced
> 3. **Independent Verification** — How you tested/verified the behavior yourself
> 4. **Final Outcome** — Result in the codebase

## Known Limitations
- Single-workspace model without user authentication/JWT (intended for lightweight internal team triage).
- Timeline updates and incident deletions do not currently have role-based access control.
- Real-time multi-user updates require manual refresh or action triggers (WebSockets/SSE not included in v1).
