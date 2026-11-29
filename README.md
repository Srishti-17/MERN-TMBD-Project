# ReelList — MERN Movie Watchlist

A MERN stack movie watchlist built for the Infyle Technologies technical screening task.

## Requirements
- Node.js 18+ (Node 20 LTS recommended)
- MongoDB Atlas database
- TMDB Read Access Token

## Project structure
- `client/` — React + Vite frontend
- `server/` — Express backend using MVC
- `server/models/` — Mongoose schema
- `server/controllers/` — request/response logic
- `server/routes/` — API route definitions
- `server/services/` — TMDB API integration
- `server/middlewares/` — upload and error middleware
- `server/uploads/` — locally stored custom posters (git-ignored)

## Setup

### 1. Configure backend
```bash
cd server
npm install
```
Copy `.env.example` to `.env` and fill in:
- `MONGODB_URI`: your MongoDB Atlas connection string
- `TMDB_READ_ACCESS_TOKEN`: your TMDB API Read Access Token
- `CLIENT_URL=http://localhost:5173`
- `PORT=5000`

Never put TMDB credentials in the frontend or commit `.env`.

### 2. Start backend
From the `server` folder:
```bash
npm run dev
```
Backend runs at `http://localhost:5000`.
Health check: `http://localhost:5000/health`.

### 3. Configure frontend
Open a second terminal:
```bash
cd client
npm install
```
Copy `client/.env.example` to `client/.env` (default local API URL is already set).

### 4. Start frontend
From the `client` folder:
```bash
npm run dev
```
Open `http://localhost:5173`.

## API routes
| Method | Route | Purpose |
|---|---|---|
| GET | `/health` | Health check |
| GET | `/api/tmdb/movies` | Get featured / popular movies list |
| GET | `/api/tmdb/popular` | Alias for popular movies list |
| GET | `/api/tmdb/search?query=` | Search TMDB (defaults to popular if query empty) |
| GET | `/api/tmdb/movie/:tmdbId` | Movie details |
| POST | `/api/watchlist` | Import movie (`{ "tmdbId": 123 }`) |
| GET | `/api/watchlist?status=&search=` | List/filter/search |
| GET | `/api/watchlist/:id` | Get one item |
| PUT | `/api/watchlist/:id` | Update status, rating, notes |
| PATCH | `/api/watchlist/:id/poster` | Upload custom poster (`poster` field) |
| DELETE | `/api/watchlist/:id` | Delete item |

## Notes and assumptions
- This is a single shared watchlist; authentication is intentionally omitted as permitted by the task.
- Ratings are accepted only when status is `done`, and must be integers from 1 to 10.
- Notes are limited to 500 characters.
- Custom posters accept JPEG, PNG, or WebP up to 2 MB.
- Uploaded poster files are stored locally in `server/uploads/`. On Render free tier, local files are temporary and may be lost after restart/redeploy; this is accepted by the assignment. Production should use persistent storage.
- Configure the deployed frontend URL in `CLIENT_URL` for CORS. Configure `VITE_API_URL` in the Vercel frontend environment.
- Set up an uptime pinger to request the deployed `/health` endpoint every 5 minutes.
- TMDB attribution is displayed in the app footer.

## Deployment outline
1. Create MongoDB Atlas M0 cluster and database user; allow network access as required by the assignment.
2. Deploy `server/` as a Render Web Service with root directory `server`, build command `npm install`, start command `npm start`; add environment variables in Render.
3. Deploy `client/` to Vercel and set `VITE_API_URL` to the Render backend URL.
4. Set `CLIENT_URL` in Render to the deployed Vercel URL.
5. Configure an uptime monitor for `https://YOUR-BACKEND/health`.
