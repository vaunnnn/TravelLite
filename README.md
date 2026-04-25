# TraveLite

A multi-system integration web application that provides users with real-time travel information about a selected city in the Philippines — including weather, country details, and nearby tourist attractions.

## Tech Stack

| Layer    | Technology                        |
| -------- | --------------------------------- |
| Frontend | Vanilla HTML, CSS, JavaScript     |
| Backend  | Node.js, Express.js (API Gateway) |
| APIs     | OpenWeather, REST Countries, OpenTripMap |

## Getting Started

```bash
# 1. Install dependencies
npm install

# 2. Copy .env and add your API keys
#    (OPENWEATHER_API_KEY, OPENTRIPMAP_API_KEY)

# 3. Start the development server
npm run dev
```

The app will be available at `http://localhost:3000`.

## Architecture

```
Client (browser)  →  Express API Gateway  →  External APIs
  index.html             /api/city/:name       ├─ OpenWeather
  city.html              cityController         ├─ REST Countries
                         ├─ weatherService      └─ OpenTripMap
                         ├─ countryService
                         └─ placesService
```

The backend acts as an **API Gateway**: the frontend makes a single request to `/api/city/:name`, and the controller fans out to three external APIs in parallel, aggregates the responses, and returns a unified JSON payload.
