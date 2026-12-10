# OctoFit Tracker architecture

OctoFit Tracker is a three-tier application for a school fitness program. The starter code includes API contracts and intentionally incomplete implementation points so you can use GitHub Copilot agent mode in a test-driven loop.

![Three-tier OctoFit architecture](../.github/images/octofit-architecture.svg)

## Tier boundaries

- **Presentation tier**: React 19, Vite, React Router, Bootstrap, and a shared API client in `octofit-tracker/frontend/src`.
- **Logic tier**: Express and TypeScript routes/services in `octofit-tracker/backend/src` expose `/api/*` behavior on port `8000`.
- **Data tier**: Mongoose models and seed data in `octofit-tracker/backend/src/models` and `src/scripts/seed.ts` persist to MongoDB on port `27017`.

## Ports and environment rules

- MongoDB: `27017`
- Express API: `8000`
- Vite frontend: `5173`
- The browser calls relative `/api` paths. Vite proxies them to `http://localhost:8000`, so the unauthenticated API port stays private in Codespaces. `VITE_API_BASE_URL` can override the base URL.

## API contract

| Capability | Method and path | Expected behavior |
| --- | --- | --- |
| Activity tracking | `GET /api/activities`, `POST /api/activities` | List and create valid activity records. POST accepts `userId`, `teamId`, `type`, and `minutes`; `userId` and `teamId` must be well-formed IDs for an existing user and team; otherwise respond with a deliberate 4xx (never a 500 from a cast error). A created activity stores the submitted `user`, `team`, `type`, and `minutes` plus computed `points` and `occurredAt`. |
| Teams | `GET /api/teams`, `POST /api/teams` | List and create teams with members. Created and listed teams keep the submitted `name` and `mascot`. Reject a team without a name with `400`. |
| Leaderboard | `GET /api/leaderboard` | Return teams ordered by the sum of their activity points, highest first. Each entry has `teamName`, `totalPoints`, and a 1-based `rank`. |
| Workout suggestions | `GET /api/workouts/suggestions/:userEmail` | Recommend workouts from recent activity patterns for the matching seeded user's email address. The first suggestion's `focus` matches that user's goal or recent activity, with a `reason` explaining why. An email with no matching user returns a deliberate 4xx (for example, `404`). |

## Implementation decisions

Record your plan here before editing code.

- Presentation tier decision: Keep all HTTP calls in the shared API client in `octofit-tracker/frontend/src` using relative `/api` paths (overridable with `VITE_API_BASE_URL`). Components only render data and form state; no business rules (points, ranking, suggestions) live in React.
- Logic tier decision: Express + TypeScript routes stay thin (parse request, call service, map result to status code). Services in `octofit-tracker/backend/src` own validation and business rules, and return deliberate 4xx errors for invalid input instead of letting Mongoose errors surface as 500s.
- Data tier decision: Mongoose models in `src/models` define the schemas (User, Team, Activity) and required fields; `src/scripts/seed.ts` provides deterministic users, teams and activities for tests. MongoDB runs on `27017` and is only accessed from the backend.
- Activity tracking approach: `POST /api/activities` validates `userId` and `teamId` with `mongoose.isValidObjectId` before querying, returns `400` for malformed IDs and `404` when the user or team does not exist, then stores `user`, `team`, `type`, `minutes`, computed `points` and `occurredAt`. `GET /api/activities` lists stored records.
- Team management approach: `POST /api/teams` returns `400` when `name` is missing, otherwise persists `name`, `mascot` and `members`; `GET /api/teams` returns teams keeping the submitted `name` and `mascot`.
- Leaderboard approach: Use a MongoDB aggregation that groups activities by team and sums `points`, joins team names, sorts by `totalPoints` descending, and assigns a 1-based `rank` to each entry (`teamName`, `totalPoints`, `rank`).
- Workout suggestions approach: Look up the user by email (`404` if not found), read the user's goal and recent activities, and return suggestions whose first item has a `focus` matching the goal or most frequent recent activity type, plus a `reason` explaining the choice.

## Test plan

Record the commands you run and what each failure means.

Implementation order: data tier → API (activities, teams, leaderboard, workouts) → frontend → builds. Re-run the relevant command after each change and keep MongoDB running (`ps aux | grep mongod`) before data and API tests.

- Data-tier command: `npm run test:data --prefix octofit-tracker/backend` — failures mean models, required fields or seed data do not match the contract.
- API command: `npm run test:api --prefix octofit-tracker/backend` — failures mean a route/service returns the wrong status code, shape or ordering (e.g. 500 instead of 4xx, missing `points`, wrong `rank`).
- Frontend command: `npm test --prefix octofit-tracker/frontend` — failures mean components or the API client do not call the expected `/api` paths or render the returned data.
- Backend build command: `npm run build --prefix octofit-tracker/backend` — failures mean TypeScript type errors in routes, services or models.
- Frontend build command: `npm run build --prefix octofit-tracker/frontend` — failures mean compile or import errors in the React app.
