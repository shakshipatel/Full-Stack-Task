# Backend (Laravel API)

This folder assumes a standard Laravel 10+ installation. If you do not have it yet:

```
composer create-project laravel/laravel .
php artisan key:generate
```

After installing, drop in the files from this folder (routes, models, controllers, command, migration) or merge them with the generated ones. Key steps:

1. Configure `.env` with `DB_CONNECTION=sqlite` (or MySQL) and set `APP_URL=http://localhost:8000`.
2. Run migrations and seed:

```
php artisan migrate
php artisan db:seed --class=ArticleSeeder
```

3. Scrape the 5 oldest BeyondChats blogs:

```
php artisan articles:scrape-beyondchats --limit=5
```

4. Serve the API:

```
php artisan serve --host=0.0.0.0 --port=8000
```

API routes (see routes/api.php):

- GET /api/articles (paginated list)
- GET /api/articles/{id}
- POST /api/articles
- PATCH /api/articles/{id}
- DELETE /api/articles/{id}

The Article schema: title, slug (unique), content (long text), source_url, references (JSON), version ("original" or "updated"), timestamps.
