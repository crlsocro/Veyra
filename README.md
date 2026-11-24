# Veyra – Training starter

A local-first starter containing:
- ASP.NET Core 10 Web API
- EF Core + PostgreSQL
- React + TypeScript + Vite web app
- Training module: exercise library, strength workouts, running sessions, overview statistics

Authentication is intentionally not included. Do not expose this unauthenticated API to the public internet.

## Requirements
- .NET 10 SDK
- Node.js 20.19+ or 22.12+
- pnpm (or npm)
- Docker Desktop

## 1. Start PostgreSQL

From the repository root:

```powershell
docker compose up -d
```

The local database is `veyra`, user `veyra`, password `veyra-local-only`.
Change this before using the project outside local development.

## 2. Start the API

```powershell
cd backend
dotnet restore
dotnet run --project Veyra.Api
```

The API listens on `http://localhost:5080` and `https://localhost:7080` (depending on launch profile).
OpenAPI JSON: `http://localhost:5080/openapi/v1.json`.

On first run, the development app creates the database schema using `EnsureCreated`.
For a longer-lived project, switch to EF Core migrations before making schema changes:
```powershell
dotnet tool install --global dotnet-ef
dotnet ef migrations add InitialCreate --project Veyra.Infrastructure --startup-project Veyra.Api
dotnet ef database update --project Veyra.Infrastructure --startup-project Veyra.Api
```
Then replace `EnsureCreatedAsync` in `Program.cs` with `MigrateAsync`.

## 3. Start the web app

In another terminal:

```powershell
cd frontend/Veyra.Web
pnpm install
pnpm dev
```

Open `http://localhost:5173`.

If you use npm instead:
```powershell
npm install
npm run dev
```

## API endpoints

- `GET /api/training/overview`
- `GET /api/training/exercises`
- `POST /api/training/exercises`
- `GET /api/training/workouts`
- `GET /api/training/workouts/{id}`
- `POST /api/training/workouts`
- `GET /api/training/runs`
- `POST /api/training/runs`

Example strength workout:
```json
{
  "name": "Upper body",
  "performedAtUtc": "2026-11-24T08:00:00Z",
  "notes": "Morning session",
  "exercises": [
    {
      "exerciseId": "EXERCISE_GUID",
      "sets": [
        { "reps": 8, "weightKg": 60 },
        { "reps": 8, "weightKg": 60 }
      ]
    }
  ]
}
```

Example running session:
```json
{
  "performedAtUtc": "2026-11-24T16:00:00Z",
  "distanceKm": 5.2,
  "durationSeconds": 1680,
  "averageHeartRate": 145,
  "notes": "Easy run"
}
```

## Notes
- The starter seeds a small exercise library when the database is empty.
- Running pace is calculated as duration / distance.
- This is a development foundation, not a production-ready deployment.
- No authentication, user separation, rate limiting, or production secrets are configured yet.
"# Veyra" 
