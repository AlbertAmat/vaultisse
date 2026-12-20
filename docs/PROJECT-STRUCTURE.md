# Project structure

How Vaultisse is put together: the repository layout, the frontend, the backend and
how they talk to each other. To run it from source, see [DEVELOPMENT.md](DEVELOPMENT.md).

## Repository layout

```
vaultisse/
├── client/                # Vue 3 + Vuetify frontend (see client/README.md)
│   └── src/
│       ├── views/         # Page components, grouped by feature
│       ├── controller/    # Page controllers (state + logic)
│       ├── service/       # ApplicationService (app-wide state)
│       ├── model/         # Domain TypeScript models
│       ├── router/        # Vue Router configuration
│       ├── components/    # Shared UI components
│       └── plugins/       # i18n, Vuetify, API client setup (api.ts)
├── admin/                 # Vue 3 + Vuetify admin portal (optional, see docs/ADMIN.md)
├── packages/              # Shared workspace packages (client, admin + future browser extensions)
│   ├── types/             # @vaultisse/types: API request/response types
│   └── api-client/        # @vaultisse/api-client: axios clients (user API and admin API)
├── server/                # Express + TypeScript REST API
│   └── src/
│       ├── admin/         # The admin portal's API, auth, settings, security (own port, off by default)
│       ├── routes/        # One Express router per resource
│       ├── middlewares/   # requireAuth (JWT) middleware
│       ├── types/         # Server-side types (DB rows, route inputs)
│       ├── utils/         # Logger, etc.
│       └── assets/        # Static login/register pages, prod client bundle
├── assets/
│   └── db/                # SQL schema (databaseSchema.sql) + upgrade/ (dated upgrade files)
├── package.json           # npm workspaces root (client, admin, server, packages/*) + release version anchor
├── package-lock.json      # the single lockfile for all workspaces
├── Dockerfile             # production image, built from the repo root
└── LICENSE
```

## Architecture

Vaultisse is a classic **SPA + REST API** monorepo: a Vue 3 single-page app talks to
an Express/PostgreSQL backend over a JSON API. In production the backend also serves
the built frontend, so the whole app runs as a single Node.js process behind one port.

```
┌─────────────────────────┐        HTTPS / cookies        ┌──────────────────────────┐
│  client/  (Vue 3 SPA)   │ ─────────────────────────────▶ │  server/ (Express API)  │
│  Vuetify UI components  │ ◀───────────────────────────── │  JWT auth, business      │
│  built with Vite        │        JSON over /api/rest     │  logic, PostgreSQL       │
└─────────────────────────┘                                └────────────┬─────────────┘
                                                                         │
                                                                         ▼
                                                              ┌────────────────────┐
                                                              │   PostgreSQL DB    │
                                                              └────────────────────┘
```

### Client (frontend)

Located in [`client/`](../client). A Vue 3 + Vuetify 3 single-page application built with
Vite.

- **`src/views/`** – one folder per feature area (book, authors, categories, customers,
  locations, dashboard, search, settings, docs, legal). Each contains the page-level
  Vue components for that feature.
- **`src/controller/`** – view controllers that hold page state/logic and call
  services, keeping `.vue` files focused on markup (`BaseController.ts` is the shared
  base class).
- **`src/service/`** – `ApplicationService.ts`, the app-wide state holder. The HTTP
  calls (one service per resource) live in the shared `packages/api-client` package
  and are used through the `api` object from `src/plugins/api.ts`
  (e.g. `api.books.getBook(12)`).
- **`src/model/`** – TypeScript classes/interfaces mirroring the domain entities
  (book, author, category, customer, location, format, language, user).
- **`src/router/`** – Vue Router setup; each feature has its own route file under
  `src/router/routes/`.
- **`src/plugins/i18n/`** – Vue I18n configuration and the generated label map used
  for translations (labels themselves are stored in the database — see
  [Internationalization](#internationalization)).
- **`src/components/`** – shared/reusable UI components (dialogs, tables, pickers,
  the barcode/ISBN scanner, label printing, etc.).

The client is served under the `/app` base path (see `vite.config.ts` and
`router/Router.ts`) and never talks to the database directly — everything goes
through the REST API at `/api/rest/*`.

### Server (backend)

Located in [`server/`](../server). A Node.js + Express + TypeScript REST API backed by
PostgreSQL.

- **`src/index.ts`** – process entry point; boots the singleton `AppService`.
- **`src/AppService.ts`** – the application core. Owns the Express app, the
  PostgreSQL connection pool (`pg.Pool`), configuration read from environment
  variables, the logger, and helpers for JWT sessions and password hashing
  (bcrypt). It also wires up global middleware: `helmet` (secure headers),
  `express-rate-limit` (brute-force/DoS mitigation), `cors` (restricted to the
  configured frontend origin), and cookie/body parsing.
The API is layered `types/ → repositories/ → services/ → controllers/ → routes/`,
one set of files per resource (books, authors, categories, locations, loans,
dashboard, customer, import, app, user, auth, ...):

- **`src/routes/`** – one Express router per resource, registered in `Routes.ts`
  under the `/api/rest` prefix: `AppRoute`, `BooksRoute`, `LocationRoute`,
  `CustomerRoute`, `AuthorRoute`, `CategoriesRoute`, `UserRoute`, `DashboardRoute`.
  `AuthRoute` is mounted separately at the root (`/`) and handles login, register,
  logout, OIDC/SSO, and serving the built SPA in production. Routes do nothing but
  wire `middleware → controller.method` for each path — no business logic.
- **`src/controllers/`** – thin HTTP↔service glue: parse the request, call a
  service, map the result (or a thrown `DomainError`) to a response. No SQL, no
  business rules.
- **`src/services/`** – business logic and orchestration. Pure functions of
  `(pool, ...domain args) → domain result` (no Express types), calling one or
  more repositories and throwing a typed `DomainError` subclass (see
  `src/errors/DomainError.ts` — `NotFoundError`, `ConflictError`,
  `ValidationError`, `ForbiddenError`, `UnauthorizedError`, `NotAcceptableError`)
  for expected failures.
- **`src/repositories/`** – data access behind plain exported functions taking
  `Pool | PoolClient` as the first argument: one focused SQL statement each, or
  (for `BookMetadataRepository.ts`/`OidcRepository.ts`) a call to an external
  API/IdP. `withTransaction.ts` wraps a `BEGIN`/`COMMIT`/`ROLLBACK` around a
  callback for the handful of endpoints that write across more than one query.
- **`src/middlewares/AuthMiddleware.ts`** – `requireAuth`/`requireAuthPage`
  guards. Verify the JWT stored in the `token` cookie, check the user still
  exists and isn't disabled, check the session hasn't been individually
  revoked, and silently refresh the cookie when it's close to expiry — see
  [docs/AUTHENTICATION.md](AUTHENTICATION.md). In development, setting
  `ALLOW_DEV_AUTH=true` bypasses login with a fake session — never enable
  this in production.
- **`src/types/`** – one file per resource holding the interfaces its
  repositories return (plus the pre-existing book/stock shapes, search filters,
  and app error types).
- **`src/utils/Logger.ts`** – lightweight file logger (`LOGGER_PATH` env var).
  `src/utils/` otherwise holds small dependency-free helpers (two-factor auth,
  file-signature/ISBN validation, session-cookie option builders) used by the
  layers above but not tied to any one resource.
- **`src/assets/`** – static assets shipped with the API: the standalone
  `login.html`/`register.html` pages, background image, and (in production) the
  built client bundle served from `assets/app`.

Authentication is a JWT in an httpOnly cookie, but not purely stateless:
`requireAuth` also checks a per-user `token_version` counter (bumped on
password change, invalidating every device at once) and a per-login
`user_sessions` row (so "log out this device" in Settings can revoke just
one), on every protected request. Passwords are hashed with bcrypt (12 salt
rounds) and never stored or logged in plaintext. See
[docs/AUTHENTICATION.md](AUTHENTICATION.md) for the full session/revocation model.

### How they talk to each other

- In **development**, Vite runs its own dev server (`npm run dev` in `client/`) and
  proxies any request to `/api/rest/*` to the API (`http://localhost:<API_PORT>` by
  default, see `vite.config.ts`). The API runs separately via `npm run dev` in
  `server/` (`tsx watch`).
- In **production**, the client is built into static files and the Express server
  serves them directly (see `AuthRoute.ts`, which serves `index.html` for `/app` and
  `/app/*`, guarded by `requireAuth`) — there is a single process and a single port.

For deeper dives into specific parts of the codebase (not to be confused with
the in-app `/docs` help pages, which are end-user-facing), see
[the developer docs](README.md).

## Internationalization

The UI currently ships in English, Spanish, Catalan, Italian, French, and German. Labels are stored
in the database (`app_languages` / `app_labels` tables in `databaseSchema.sql`) and
loaded into the client's Vue I18n instance — this keeps translations editable
without a redeploy. The `/docs` help pages are Markdown files rendered per-language
in the client. See [Adding a new language](../CONTRIBUTING.md#adding-a-new-language).
