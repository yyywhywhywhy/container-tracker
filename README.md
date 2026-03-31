# ContainerTrack

A full-stack shipping container tracker built with React (Vite), Node.js + Express, and PostgreSQL.

## Project Structure

```
container-tracker/
├── frontend/          # Vite + React + Tailwind CSS
├── backend/           # Express REST API + pg (node-postgres)
├── .env.example       # Environment variable template
└── docker-compose.yml # Spin up backend + PostgreSQL together
```

## Prerequisites

- Node.js 18+
- PostgreSQL 15+ (or Docker)

---

## Setup

### 1. Clone and configure environment

```bash
cp .env.example backend/.env
# Edit backend/.env with your DB credentials
```

### 2. Create the database and run schema

```bash
psql -U postgres -c "CREATE DATABASE container_tracker;"
psql -U postgres -d container_tracker -f backend/db/schema.sql
```

### 3. Install dependencies

```bash
# Backend
cd backend && npm install

# Frontend
cd ../frontend && npm install
```

### 4. Start the servers

```bash
# Terminal 1 — API (http://localhost:3001)
cd backend && npm run dev

# Terminal 2 — Frontend (http://localhost:5173)
cd frontend && npm run dev
```

---

## Docker (alternative)

```bash
# Start backend + PostgreSQL
docker-compose up -d

# Then run schema
docker-compose exec db psql -U postgres -d container_tracker -f /docker-entrypoint-initdb.d/schema.sql

# Start frontend separately
cd frontend && npm install && npm run dev
```

---

## API Reference

| Method | Endpoint                  | Description              |
|--------|---------------------------|--------------------------|
| GET    | `/api/containers`         | List all containers      |
| GET    | `/api/containers?status=` | Filter by status         |
| GET    | `/api/containers?search=` | Search by number / port  |
| GET    | `/api/containers/:id`     | Get one container        |
| POST   | `/api/containers`         | Create container         |
| PUT    | `/api/containers/:id`     | Update container         |
| DELETE | `/api/containers/:id`     | Delete container         |

All responses follow the shape `{ data, message, error }`.

---

## Container Status Flow

```
Booked → In Transit → At Port → Delivered
                                    ↑
                  Delayed (can occur at any stage)
```
