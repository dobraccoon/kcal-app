# KCal — Nutrition Tracking Service

A full-stack monorepo for tracking daily nutrition: calories, protein, fat, and carbohydrates (PFCF). Supports a **web app** and a **cross-platform mobile app** (iOS + Android), powered by a **Spring Boot REST API**.

## Repository Structure

```
kcal-app/
├── server/          # Java 21 + Spring Boot 3.2 + PostgreSQL
├── web/             # React 18 + TypeScript + Vite
├── mobile/          # Expo (React Native) — iOS & Android
├── docker-compose.yml
└── uploads/         # Design assets & documentation
```

## Features

- **Authentication** — email/password registration and login with JWT
- **Products** — shared catalog (40+ common foods) + personal products
- **Dishes** — custom recipes composed from products; auto-calculates nutrition per 100g
- **Meals** — log breakfast, lunch, dinner, snacks; track grams per item
- **Dashboard** — today's calorie ring, PFCF bars with goals, meal list
- **Statistics** — browse any past date with date navigation
- **Profile** — daily calorie limit, body-weight-based macro goals
- **Export / Import** — CSV format for full history or date ranges

---

## Quick Start (Docker Compose)

The fastest way to run the entire stack locally:

```bash
git clone <repo-url>
cd kcal-app
docker compose up
```

Services:
| Service | URL |
|---------|-----|
| Web app | http://localhost:3000 |
| Server API | http://localhost:8080 |
| Swagger UI | http://localhost:8080/api/swagger-ui.html |
| PostgreSQL | localhost:5432 |

Default credentials (dev only): `kcal / kcal_secret`

---

## Running Each Service

### Server (Spring Boot)

```bash
cd server

# Start PostgreSQL first (see server/README.md)
# Then:
mvn spring-boot:run
```

→ See **[server/README.md](./server/README.md)** for full details.

### Web App (React + Vite)

```bash
cd web
npm install
cp .env.example .env.local  # set VITE_API_URL
npm run dev
```

Opens at **http://localhost:3000**

→ See **[web/README.md](./web/README.md)** for full details.

### Mobile App (Expo)

```bash
cd mobile
npm install
cp .env.example .env  # set EXPO_PUBLIC_API_URL to your local IP
npx expo start
```

Scan QR with Expo Go, or run `npm run ios` / `npm run android`.

→ See **[mobile/README.md](./mobile/README.md)** for full details.

---

## Production Deployment

### Full stack with Docker Compose

```bash
# Clone repository on your server
git clone <repo-url>
cd kcal-app

# Set production secrets in docker-compose.yml or use env file
export JWT_SECRET="your-very-long-random-production-secret"
export POSTGRES_PASSWORD="your-db-password"

docker compose up -d
```

### Individual services

| Service | Deployment |
|---------|-----------|
| Server | Docker container or any JVM host (JAR) |
| Web | Static files (Vercel, Netlify, S3) or Docker+Nginx |
| Mobile | EAS Build → App Store / Google Play |

---

## API

The server exposes a REST API documented via Swagger UI.

Base URL: `http://localhost:8080/api`

Authentication: `Authorization: Bearer <jwt>`

Key endpoints:
- `POST /auth/register` — sign up
- `POST /auth/login` — sign in
- `GET /meals?date=YYYY-MM-DD` — daily meals
- `GET /products?search=&source=all|catalog|mine`
- `GET /export/csv` — download CSV history

Full API docs: `/api/swagger-ui.html`

---

## Development

### Prerequisites

| Tool | Version |
|------|---------|
| Java | 21+ |
| Maven | 3.9+ |
| Node.js | 20+ |
| Docker | 24+ |
| Expo CLI | latest |

### Environment Variables

| Service | File | Key Variable |
|---------|------|-------------|
| Server | `.env` | `JWT_SECRET`, `SPRING_DATASOURCE_*` |
| Web | `.env.local` | `VITE_API_URL` |
| Mobile | `.env` | `EXPO_PUBLIC_API_URL` |

### Database Migrations

Flyway runs automatically on server startup. Migration files are in `server/src/main/resources/db/migration/`.

---

## Architecture

```
Mobile (Expo RN)  Web (React/Vite)
       ↓                  ↓
       └──── HTTP/JWT ────┘
                  ↓
         Spring Boot Server
                  ↓
            PostgreSQL DB
```

- **Stateless** JWT auth — no sessions, scales horizontally
- **Nutrition snapshots** — meal items store nutrition at time of logging (dish recipe changes don't affect past logs)
- **Catalog products** are read-only shared data; personal products are user-scoped
- **Dishes** are private per user; composed only of products (no nesting)
