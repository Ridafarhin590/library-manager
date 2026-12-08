# Library Manager

Two separate apps in one repository:

| Folder | What | Run |
|---|---|---|
| `backend/` | Spring Boot 3 REST API + PostgreSQL (Flyway) | `cd backend` then `.\mvnw spring-boot:run` (set `DB_PASSWORD` first) |
| `frontend/` | Angular admin panel | `cd frontend` then `npm install`, `npm start` (sample data) or `npm run start:local` (real API on :8080) |

The frontend calls the backend only through `/api`, which `frontend/proxy.conf.json` forwards to `http://localhost:8080`.
