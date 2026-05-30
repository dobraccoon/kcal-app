# KCal Server

Spring Boot REST API for the KCal nutrition tracking service.

## Tech Stack

- **Java 21** + **Spring Boot 3.2**
- **PostgreSQL 16** — primary database
- **Spring Data JPA** + **Hibernate** — ORM
- **Flyway** — database migrations
- **Spring Security** + **JWT (JJWT)** — stateless auth
- **SpringDoc OpenAPI 2** — auto-generated API docs (Swagger UI)
- **MapStruct** — DTO mapping (in extended variants)
- **Docker** + **Docker Compose** — containerization

## Prerequisites

- Java 21+
- Maven 3.9+
- PostgreSQL 16 (or use Docker Compose)

## Running Locally

### 1. Start PostgreSQL

```bash
# Using Docker:
docker run -d --name kcal-postgres \
  -e POSTGRES_DB=kcal \
  -e POSTGRES_USER=kcal \
  -e POSTGRES_PASSWORD=kcal_secret \
  -p 5432:5432 \
  postgres:16-alpine
```

### 2. Configure environment

Copy `.env.example` to `.env` and adjust values:

```bash
cp .env.example .env
```

### 3. Run the server

```bash
# Using Maven
mvn spring-boot:run

# Or with custom env vars
SPRING_DATASOURCE_URL=jdbc:postgresql://localhost:5432/kcal \
SPRING_DATASOURCE_USERNAME=kcal \
SPRING_DATASOURCE_PASSWORD=kcal_secret \
JWT_SECRET=your-secret-key-min-256-bits \
mvn spring-boot:run
```

The server starts on **http://localhost:8080**

### 4. Verify

```bash
curl http://localhost:8080/api/auth/me  # should return 401
```

## API Documentation

Swagger UI: **http://localhost:8080/api/swagger-ui.html**
OpenAPI JSON: **http://localhost:8080/api/docs**

## Running with Docker

```bash
# Build image
docker build -t kcal-server .

# Run (requires postgres running)
docker run -p 8080:8080 \
  -e SPRING_DATASOURCE_URL=jdbc:postgresql://host.docker.internal:5432/kcal \
  -e SPRING_DATASOURCE_USERNAME=kcal \
  -e SPRING_DATASOURCE_PASSWORD=kcal_secret \
  -e JWT_SECRET=your-secret-key \
  kcal-server
```

## Running with Docker Compose (from root)

```bash
cd ..  # go to repo root
docker compose up server postgres
```

## Database Migrations

Flyway runs automatically on startup:
- `V1__init.sql` — creates all tables
- `V2__seed_catalog.sql` — seeds 40 catalog products

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login, get JWT |
| GET | `/api/auth/me` | Current user |
| GET | `/api/products` | List products (`?search=&source=all\|catalog\|mine`) |
| POST | `/api/products` | Create personal product |
| PUT | `/api/products/{id}` | Update personal product |
| DELETE | `/api/products/{id}` | Delete personal product |
| GET | `/api/dishes` | List user's dishes (`?search=`) |
| GET | `/api/dishes/{id}` | Get dish |
| POST | `/api/dishes` | Create dish |
| PUT | `/api/dishes/{id}` | Update dish |
| DELETE | `/api/dishes/{id}` | Delete dish |
| GET | `/api/meals` | Get meals for date (`?date=YYYY-MM-DD`) |
| POST | `/api/meals` | Log a meal |
| PUT | `/api/meals/{id}` | Update a meal |
| DELETE | `/api/meals/{id}` | Delete a meal |
| GET | `/api/profile` | Get profile |
| PUT | `/api/profile` | Update profile |
| GET | `/api/export/csv` | Export meals (`?from=&to=`) |
| POST | `/api/import/csv` | Import meals from CSV |

## Authentication

All endpoints (except `/api/auth/*`) require `Authorization: Bearer <token>` header.

## Deployment

### Production Docker Compose

```yaml
environment:
  JWT_SECRET: "use-a-long-random-secret-in-production"
  JWT_EXPIRATION_MS: 86400000  # 24h
  SPRING_DATASOURCE_URL: jdbc:postgresql://postgres:5432/kcal
```

### Health Check

```bash
curl http://your-server/api/auth/me
```

### Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `SPRING_DATASOURCE_URL` | `jdbc:postgresql://localhost:5432/kcal` | DB connection URL |
| `SPRING_DATASOURCE_USERNAME` | `kcal` | DB user |
| `SPRING_DATASOURCE_PASSWORD` | `kcal_secret` | DB password |
| `JWT_SECRET` | dev secret | JWT signing key (min 256 bits) |
| `JWT_EXPIRATION_MS` | `86400000` | Token TTL in ms (default 24h) |
