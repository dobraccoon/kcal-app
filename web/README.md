# KCal Web

React web application for the KCal nutrition tracking service.

## Tech Stack

- **React 18** + **TypeScript**
- **Vite 5** — build tool
- **React Router 6** — client-side routing
- **TanStack Query v5** — server state management
- **Axios** — HTTP client
- **CSS Modules** — component styling
- **Nginx** — production serving

## Prerequisites

- Node.js 20+
- npm or yarn
- KCal server running (see `../server/README.md`)

## Running Locally

### 1. Install dependencies

```bash
cd web
npm install
```

### 2. Configure environment

```bash
cp .env.example .env.local
# Edit .env.local:
# VITE_API_URL=http://localhost:8080/api
```

### 3. Start dev server

```bash
npm run dev
```

Opens at **http://localhost:3000**

The dev server proxies `/api/*` to the Spring Boot server automatically.

## Building for Production

```bash
npm run build
# Output goes to dist/
```

Preview production build:
```bash
npm run preview
```

## Docker Build

```bash
# Build with default API URL (proxied via nginx)
docker build -t kcal-web .

# Build with specific API URL
docker build --build-arg VITE_API_URL=https://api.your-domain.com/api -t kcal-web .

# Run
docker run -p 3000:80 kcal-web
```

## Docker Compose (from root)

```bash
cd ..
docker compose up web server postgres
```

Web UI available at **http://localhost:3000**

## Screens

| Route | Screen |
|-------|--------|
| `/auth` | Login / Register |
| `/` | Dashboard (today's meals, calorie summary) |
| `/stats` | Statistics (any date, date navigation) |
| `/products` | Products (catalog + personal) |
| `/dishes` | Dishes (personal recipes) |
| `/profile` | Profile, goals, CSV export/import |

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `VITE_API_URL` | `/api` | Backend API base URL |

## Deployment

### Static hosting (Vercel, Netlify)

```bash
npm run build
# Deploy dist/ folder
# Set VITE_API_URL env var to your server URL
```

### Docker + Nginx

The included `Dockerfile` and `nginx.conf` handle:
- React SPA routing (`try_files`)
- API proxy to backend
- Gzip compression

```bash
docker build -t kcal-web .
docker run -p 80:80 kcal-web
```
