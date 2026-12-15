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
### Incident Dashboard & Filters
![dashboard.png](screenshots/dashboard.png)

### Incident Triage & Timeline Panel
![detail.png](screenshots/detail.png)

### Log New Incident Modal
![create.png](screenshots/create.png)

## 8. AI Development Experience (Code0 VS Code Extension)
I used the **CodeZero AI IDE (`frigga.code0`)** VS Code extension connected via OpenRouter (`Auto (free)`) in **asks first** mode. Because CodeZero proposes a plan before modifying files, it made it easy to review diffs carefully, understand how backend and frontend modules interact, and validate every change locally before accepting it.

![code0-chat.png](screenshots/code0-chat.png)

## 9. Specific Tasks Completed with Code0
1. **Codebase & Aggregation Logic Review (`server/src/controllers/incidentController.js`)**
   - **How Code0 helped**: Explained how query filters (`status`, `severity`, `search`, `sort`) are constructed and how the MongoDB `$group` aggregation pipeline computes `total`, `open`, `critical`, and `resolved` metrics.
   - **Independent verification**: Inspected the aggregation conditions in `incidentController.js` directly and verified via live API responses that `critical` excludes `resolved` incidents while `open` includes `open`, `investigating`, and `mitigated`.
   - **Outcome**: Confirmed dashboard metrics match expected operational triage rules.

2. **Delete Confirmation Guard (`client/src/components/IncidentDetail.jsx`)**
   - **How Code0 helped**: Planned and added a user confirmation prompt before triggering `onDelete(incident._id)` to prevent accidental deletions.
   - **Independent verification**: Tested in Chrome (`http://localhost:5173`) by clicking **Delete** and choosing **Cancel** (incident remained intact) and then **OK** (incident was deleted and stats updated).
   - **Outcome**: Added safer UX around destructive actions.

   ![ui-changes.png](screenshots/ui-changes.png)

3. **Reopen-Incident Integration Test (`server/tests/incident.test.js`)**
   - **How Code0 helped**: Added an automated integration test covering transitioning a `resolved` incident back to `open` and asserting that `resolvedAt` resets to `null`.
   - **Independent verification**: Ran `npm test` in `server/` (`node --test` with `supertest` and `mongodb-memory-server`) and verified all 8 integration tests passed.
   - **Outcome**: Expanded automated coverage for the Mongoose pre-save status hook.

   ![tests-passed.png](screenshots/tests-passed.png)

4. **Offline / Unreachable API Error Handling (`client/src/api/incidentApi.js`)**
   - **How Code0 helped**: Reviewed fetch error paths and improved error messaging when the Express backend is unreachable.
   - **Independent verification**: Stopped the backend (`Ctrl + C`), refreshed Chrome to confirm a clear offline error banner appeared, restarted `npm run dev:demo`, and clicked **Retry** to verify clean recovery.
   - **Outcome**: Cleaner user-facing error recovery during backend downtime.

   ![api-verification.png](screenshots/api-verification.png)


## Known Limitations
- Single-workspace model without user authentication/JWT (intended for lightweight internal team triage).
- Timeline updates and incident deletions do not currently have role-based access control.
- Real-time multi-user updates require manual refresh or action triggers (WebSockets/SSE not included in v1).
