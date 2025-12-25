# Node Worker

Node script to: fetch latest article from Laravel API, search Google, scrape top 2 external articles, call Gemini to rewrite, and publish an updated article back to the API.

## Setup
```
cd node-worker
npm install
cp .env.example .env
# set API_BASE_URL and GEMINI_API_KEY
npm start
```

Notes:
- Uses Playwright to search Google, Cheerio to scrape content, and @google/generative-ai with the Gemini API.
- Expects the Laravel API running at `API_BASE_URL` (default http://localhost:8000/api).
