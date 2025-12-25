# Frontend (React + Vite)

Displays original and updated articles from the Laravel API with a simple grid + modal.

## Run locally

```
cd frontend
npm install
cp .env.example .env
npm run dev -- --host --port 5173
```

Environment:

- `VITE_API_BASE_URL` defaults to http://localhost:8000/api

Features:

- Fetches articles list
- Shows badges for `version` (original/updated)
- Modal shows full content and reference links
- Responsive grid layout
