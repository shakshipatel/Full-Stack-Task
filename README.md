# BeyondChats Full-Stack Assignment (by Shakshi Patel)

This monorepo contains:

- `backend/` Laravel API for articles (CRUD + scrape command)
- `node-worker/` Node script to search Google, scrape refs, call Gemini, publish updated articles
- `frontend/` Vite + React UI to view original and updated articles

## Quickstart (local)

1. Backend (Laravel)

```
cd backend
composer create-project laravel/laravel .
php artisan key:generate
cp .env.example .env
# use sqlite or update DB_*
php artisan migrate
php artisan db:seed --class=ArticleSeeder
php artisan articles:scrape-beyondchats --limit=5
php artisan serve --host=0.0.0.0 --port=8000
```

2. Node worker

```
cd node-worker
npm install
cp .env.example .env
# set GEMINI_API_KEY (provided) and API_BASE_URL=http://localhost:8000/api
npm start
```

3. Frontend

```
cd frontend
npm install
cp .env.example .env
npm run dev -- --host --port 5173
```

Visit http://localhost:5173 to see articles.

## Data flow

```mermaid
graph TD
  A[Scrape BeyondChats (php artisan articles:scrape-beyondchats)] --> B[(Laravel DB: articles)]
  B --> C[Laravel CRUD API /api/articles]
  D[Node worker] -->|GET latest| C
  D -->|Google search + scrape| E[External blogs]
  D -->|Gemini rewrite| F[Updated article]
  F -->|POST /api/articles| C
  C --> G[React UI fetch]
```

## Assumptions & choices

- SQLite for simplest local setup; can switch to MySQL/Postgres via `.env`.
- Google search via Playwright headless browser to avoid needing a paid SERP API.
- LLM: Gemini 2.5 Flash using the provided API key.
- References stored as JSON array on each article; `version` marks `original` vs `updated`.

## What to review

- Backend routes and Article model/migration in [backend/routes/api.php](backend/routes/api.php), [backend/app/Http/Controllers/ArticleController.php](backend/app/Http/Controllers/ArticleController.php), [backend/database/migrations/2024_01_01_000000_create_articles_table.php](backend/database/migrations/2024_01_01_000000_create_articles_table.php)
- Scraper command [backend/app/Console/Commands/ScrapeBeyondChats.php](backend/app/Console/Commands/ScrapeBeyondChats.php)
- Node workflow [node-worker/src/index.js](node-worker/src/index.js)
- React UI [frontend/src/App.jsx](frontend/src/App.jsx)

## Testing ideas

- Run `php artisan test` after wiring Laravel (not included here).
- Hit `GET http://localhost:8000/api/articles` to confirm seeding worked.
- Run `npm start` in node-worker and verify a new `version=updated` record appears.
- Open frontend and ensure both original and updated rows render; open modal to check references.
