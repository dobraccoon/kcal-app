# KCal — Nutrition Tracking Service

A full-stack web application for tracking daily nutrition: calories, protein, fat, and carbohydrates. Responsive PWA with mobile-optimized UI, powered by a **Spring Boot REST API** with AI-assisted features.

## Repository Structure

```
kcal-app/
├── server/              # Java 21 + Spring Boot 3.2 + PostgreSQL
├── web/                 # React 18 + TypeScript + Vite (PWA)
├── caddy/               # Caddy route snippet (/kcal on the host)
├── docker-compose.yml   # Local development
├── docker-compose.prod.yml
├── deploy.sh            # One-command deploy to VPS
└── uploads/             # Design assets & documentation
```

## Features

- **Authentication** — email/password registration and login with JWT
- **Products** — shared catalog (40+ common foods) + personal products
- **AI nutrition auto-fill** — enter product name, get kcal/protein/fat/carbs via Claude
- **Photo identification** — snap a photo of food, AI identifies the product
- **Dishes** — custom recipes composed from products; auto-calculates nutrition per 100g
- **Meals** — log breakfast, lunch, dinner, snacks; track grams per item
- **Dashboard** — today's calorie ring, macro bars with goals, meal list
- **Statistics** — browse any past date with date navigation
- **Profile** — daily calorie limit, body-weight-based macro goals
- **Export / Import** — CSV format for full history or date ranges
- **Responsive PWA** — works on desktop and mobile browsers

---

## Quick Start (Docker Compose)

```bash
git clone <repo-url>
cd kcal-app

# Create .env.local with your secrets (see Environment Variables below)
cp /dev/null .env.local
# Fill in values...

docker compose --env-file .env.local up
```

| Service | URL |
|---------|-----|
| Web app | http://localhost:3000 |
| Server API | http://localhost:8080 |
| Swagger UI | http://localhost:8080/api/swagger-ui.html |
| PostgreSQL | localhost:5432 |

---

## Running Services Separately

### Server (Spring Boot)

```bash
cd server
# Requires PostgreSQL running on localhost:5432
# Set env vars or create server/.env
mvn spring-boot:run
```

### Web App (React + Vite)

```bash
cd web
npm install
# Create web/.env.local with VITE_API_URL=http://localhost:8080/api
npm run dev
```

Opens at **http://localhost:3000** with proxy to backend.

---

## Production Deployment

```bash
# Create .env.prod and .env.deploy with production values
# First time on a fresh server (installs Docker, adds /kcal route to Caddy):
./deploy.sh setup
# Then:
./deploy.sh deploy
```

The deploy script syncs the project to the server via rsync, uploads `.env.prod`, and runs `docker compose` with `--env-file .env.prod`. TLS is terminated by the host Caddy, which routes `https://<host>/kcal/` → web container (127.0.0.1:3083) and `https://<host>/kcal/api/` → server container (127.0.0.1:8083).

Deploy configuration is read from `.env.deploy`:

```env
DEPLOY_USER=your-ssh-user
DEPLOY_HOST=your-server-ip
DEPLOY_DIR=/home/your-ssh-user/kcal-app
PUBLIC_HOST=your-domain.tld   # domain with a valid TLS cert (needed for PWA install)
```

Available commands: `./deploy.sh [setup|deploy|start|stop|logs|caddy]`

---

## API

REST API documented via Swagger UI.

Base URL: `http://localhost:8080/api`

Authentication: `Authorization: Bearer <jwt>`

Key endpoints:
- `POST /auth/register` — sign up
- `POST /auth/login` — sign in
- `GET /meals?date=YYYY-MM-DD` — daily meals
- `GET /products?search=&source=all|catalog|mine`
- `POST /products/lookup-nutrition` — AI nutrition lookup
- `POST /products/identify` — photo identification
- `GET /export/csv` — download CSV history

Full docs: `/api/swagger-ui.html`

---

## Development

### Prerequisites

| Tool | Version |
|------|---------|
| Java | 21+ |
| Maven | 3.9+ |
| Node.js | 20+ |
| Docker | 24+ |

### Environment Variables

All secrets are passed via env files (never committed to git).

**`.env.local`** (for docker-compose, local dev):

```env
# Database
POSTGRES_DB=kcal
POSTGRES_USER=kcal
POSTGRES_PASSWORD=your-db-password

# Spring
SPRING_DATASOURCE_URL=jdbc:postgresql://postgres:5432/kcal
SPRING_DATASOURCE_USERNAME=kcal
SPRING_DATASOURCE_PASSWORD=your-db-password

# JWT (generate: openssl rand -base64 32)
JWT_SECRET=any-long-dev-secret-at-least-256-bits
JWT_EXPIRATION_MS=86400000

# Anthropic AI (optional, for AI features)
ANTHROPIC_API_KEY=sk-ant-xxx-your-key
ANTHROPIC_PROXY_ENABLED=false
ANTHROPIC_PROXY_HOST=
ANTHROPIC_PROXY_PORT=0
ANTHROPIC_PROXY_USER=
ANTHROPIC_PROXY_PASSWORD=
```

**Web** (`web/.env.local`):
```env
VITE_API_URL=http://localhost:8080/api
```

### Database Migrations

Flyway runs automatically on server startup. Migration files are in `server/src/main/resources/db/migration/`.

---

## Architecture

```
        Web (React PWA)
              ↓
         HTTP / JWT
              ↓
      Spring Boot Server ←── Claude API (AI features)
              ↓
        PostgreSQL DB
```

- **Stateless** JWT auth — no sessions, scales horizontally
- **Nutrition snapshots** — meal items store nutrition at time of logging (dish recipe changes don't affect past logs)
- **Catalog products** are read-only shared data; personal products are user-scoped
- **Dishes** are private per user; composed only of products (no nesting)
- **AI integration** — Anthropic Claude for nutrition lookup and photo identification
