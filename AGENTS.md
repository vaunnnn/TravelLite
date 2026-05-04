# AGENTS.md

## Project overview

Single Express server + vanilla frontend. Browser hits `/api/city/:name`, server fans out to OpenWeather, OpenTripMap, and REST Countries, aggregates the response, returns JSON. Frontend pages (`index.html`, `city.html`) consume this endpoint.

## Commands

```bash
npm run dev      # start with nodemon (http://localhost:3000)
npm start        # start without auto-reload
```

No tests, no lint, no typecheck, no build step.

## Architecture gotcha

The directories `backend/controllers/`, `backend/routes/`, `backend/services/`, and `backend/config/` contain **placeholder files (comments only)**. The actual logic lives entirely in `backend/server.js`. Do not edit the stubs expecting them to be wired in — they are not imported or required anywhere.

## Environment

Requires `.env` at repo root with:

```
PORT=3000
OPENWEATHER_API_KEY=<key>
OPENTRIPMAP_API_KEY=<key>
```

If `OPENWEATHER_API_KEY` is missing or set to `your_openweather_api_key_here`, the server returns mock weather data so the UI still works for demos.

## Frontend

Served as static files from `frontend/` via `express.static`. Vanilla HTML/CSS/JS — no framework, no bundler. Two pages: `index.html` (search) and `city.html` (results). JS files in `frontend/js/`, CSS in `frontend/css/`.
