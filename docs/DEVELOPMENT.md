# Development

Running Vaultisse from source, building it and releasing it. For the layout of the code,
see [PROJECT-STRUCTURE.md](PROJECT-STRUCTURE.md). To just run the app, use the Docker image
([DEPLOYMENT.md](DEPLOYMENT.md)).

## Getting started

### Prerequisites

- [Node.js](https://nodejs.org/) 22.x and npm 10.x (used to develop this project;
  other recent LTS versions likely work but aren't tested)
- [PostgreSQL](https://www.postgresql.org/) 13+ (any recent version should do)
- A [Google Books API key](https://developers.google.com/books) (optional — the
  server looks up ISBNs on [Open Library](https://openlibrary.org/developers/api)
  first; a key only adds Google Books on top)
- A [LibraryThing developer key](https://www.librarything.com/services/keys.php) (optional,
  free with any LibraryThing account — used as a third cover-lookup fallback when neither
  Google Books nor Open Library has one; skipped entirely if `LIBRARYTHING_API_KEY` isn't set)

### 1. Clone the repository

```bash
git clone https://github.com/AlbertAmat/vaultisse.git
cd vaultisse
```

### 2. Set up the database

Create a PostgreSQL database and load the schema — `databaseSchema.sql` is always
kept up to date, so this is everything a new install needs:

```bash
createdb vaultisse
psql -d vaultisse -f assets/db/databaseSchema.sql
```

> There is no admin UI for the very first user, and none is needed: `/register` is a
> normal, always-available page regardless of `ALLOW_DEV_AUTH` (see `AuthRoute.ts`) —
> after loading the schema, just start the server and register through it like any
> other account. Inserting a row into `users` directly is only useful if you want to
> skip that page entirely.

The version-named files in `assets/db/upgrade/` (`1.0.0/1.sql`, `1.0.0/2.sql`,
...) are **not** for new installs — they're incremental upgrades for a
database that's already running an older version of the schema (see
[`assets/db/upgrade/README.md`](../assets/db/upgrade/README.md) for the full
convention). If you're upgrading an existing instance instead of setting one
up fresh, you don't need to touch these yourself: the server applies
whatever it's missing automatically on startup (`npm run dev`/`npm start`),
however far behind it is, and records what it's applied so it's never
redone. Manually running one of these files is only for recovery/debugging —
see that directory's README for how.

### 3. Configure the server

Create `server/.env` (this file is git-ignored) with:

```dotenv
API_PORT=3000
DB_HOST=localhost
DB_PORT=5432
DB_NAME=vaultisse
DB_USER=your_db_user
DB_PASSWORD=your_db_password
GOOGLE_BOOKS_API_KEY=            # optional, see Prerequisites
LIBRARYTHING_API_KEY=            # optional, see Prerequisites
LOGGER_PATH=./logs.log
FRONT_END_URL=http://localhost:5173
JWT_SECRET=replace_with_a_long_random_string
SESSION_TIME=3600000             # milliseconds
ALLOW_DEV_AUTH=false             # NEVER true in production
```

Generate a strong `JWT_SECRET`, for example: `openssl rand -hex 32`.

### 4. Run the server

The repository is an npm workspaces monorepo (`client`, `server`, `packages/*`): install
once, from the repo root.

```bash
npm install            # repo root: installs every workspace
npm run dev:server     # starts the API with tsx watch on API_PORT
```

### 5. Run the client

```bash
npm run dev:client     # starts Vite; proxies /api/rest to the server
```

Open the URL Vite prints (typically `http://localhost:5173/app`) in your browser.

## Building for production

The supported way to run Vaultisse is the Docker image (see [DEPLOYMENT.md](DEPLOYMENT.md)),
built from the [`Dockerfile`](../Dockerfile). There is no packaged zip/PM2 deployment.

To run it without Docker, clone the repo and build both halves yourself:

```bash
npm install                            # repo root: installs every workspace
npm run build -w @vaultisse/client     # -> client/dist
npm run build -w @vaultisse/server     # type-check + bundle -> server/dist/index.js
```

Then run `NODE_ENV=production node index.js` (with the environment from `.env.example`)
from a folder laid out like the Docker image (see the runtime stage of the
[`Dockerfile`](../Dockerfile); the paths are resolved in `server/src/utils/Paths.ts`):

```
index.js        <- server/dist/index.js
node_modules/   <- `npm ci --omit=dev -w @vaultisse/server` from the repo root
assets/         <- server/src/assets (login.html, register.html)
client/         <- client/dist
db/upgrade/     <- assets/db/upgrade
```

The server serves the built client itself, so a single Node.js process is all you need.

## Releasing a new version

The repository root has a `package.json` that exists solely to anchor the release
version (the workspaces aren't published packages and keep their own internal
version fields). To cut a release:

```bash
npm version patch   # or: minor / major
git push --follow-tags
```

`npm version` bumps `package.json`, commits it, and creates a `vX.Y.Z` git tag.
Pushing that tag triggers `.github/workflows/docker-release.yml`, which builds the
Docker image, pushes `ghcr.io/albertamat/vaultisse:X.Y.Z` and `:latest`, and creates
a matching GitHub Release with auto-generated notes.

For a beta, give `npm version` an explicit prerelease version (`npm version 1.3.7-beta.1`).
A tag with a suffix is published as `ghcr.io/albertamat/vaultisse:1.3.7-beta.1` only (never
`:latest`) and its GitHub Release is marked as a prerelease.

The running app version is available at `GET /api/rest/app/version` (unauthenticated),
useful for confirming what's actually deployed.

The first time you release, open the new package under **Packages** on the GitHub repo
and set its visibility (packages default to private) so `docker pull` works without
authentication on your server.
