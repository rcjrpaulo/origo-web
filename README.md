# origo-web

[![CI](https://github.com/rcjrpaulo/origo-web/actions/workflows/ci.yml/badge.svg)](https://github.com/rcjrpaulo/origo-web/actions/workflows/ci.yml)

Front end of a simple **client and plan** management app, with login. It is the counterpart of
[origo-api](https://github.com/rcjrpaulo/origo-api) (Laravel + Sanctum): this project only shows the
screens and talks to that API.

> Study project from 2021 (Nuxt 2), updated in **December 2026** to the current
> versions of everything. The screens and the login flow are still the same. The interface is in Brazilian
> Portuguese; the code, the page addresses and the API contract are in English.

## Screens

Screenshots of the project running locally, with fictitious data.

<img src="docs/screenshots/clients.png" alt="Client list with the view, edit and delete buttons" width="800">

| Login                                                                  | New client                                                                             | View client                                                                 |
| ---------------------------------------------------------------------- | -------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| <img src="docs/screenshots/login.png" alt="Login screen" height="300"> | <img src="docs/screenshots/new-client.png" alt="Form to create a client" height="300"> | <img src="docs/screenshots/client.png" alt="Data of a client" height="300"> |

## Technical highlights

- **One form to create and edit:** it receives the client as a prop and returns the data in an event; the pages only take
  care of the API call.
- **Tests mount the real pages** and replace only the network. They check the body sent to the API and what shows up when it
  refuses. Minimum coverage of 99% in CI.
- **Session with Pinia and a cookie**, checked against the API on reload, and routes closed by default: a new page is born
  requiring a login.
- **TypeScript in the tests and templates too**, checked on every PR along with lint and build.

## What it has

- Public home page, login and user registration
- Client list with pagination
- Create, view, edit and delete a client (with the client's plans)
- States and cities come from the public locations API of IBGE, the Brazilian statistics bureau
- Client pages only open with a login; without one the app redirects to `/login`

## Business rules

What the system does, in simple words, and where each rule is in the code.
The rules marked with **(API)** are decided by origo-api; the front end only
shows the result.

### Login, registration and logout

1. The login uses email and password. When it works, the API returns a token, the
   app stores that token in the `origo_token` cookie (30 days), fetches the user
   data and opens the client list. — `app/stores/auth.ts` (`login`),
   `app/pages/login.vue`
2. Only someone with the token **and** the user data loaded counts as logged in.
   — `app/stores/auth.ts` (`loggedIn`)
3. When the app is opened or reloaded with a stored token, it checks the token
   against the API. If the API refuses, the token is discarded and the person is a
   visitor again. — `app/stores/auth.ts` (`init`)
4. Registration asks for name, email and password. When it works, the app logs in
   by itself and opens the client list. The user email cannot be repeated
   **(API)**. — `app/pages/register.vue`
5. Logout notifies the API, deletes the token and the user data and goes back to
   the login. If the API does not answer, the local session is deleted all the same. —
   `app/stores/auth.ts` (`logout`), `app/layouts/default.vue`
6. Every request to the API carries the token of the logged-in user. —
   `app/plugins/api.ts`

### Protected pages

7. Only the home page (`/`), the login (`/login`) and the registration
   (`/register`) are public. Every other page requires a login; without one the person is
   sent to `/login`. — `app/middleware/auth.global.ts`
8. The menu changes with the session: a visitor sees Home, Login and Cadastrar; a logged-in
   user sees the greeting with the name, Home, Logout and Clientes. —
   `app/layouts/default.vue`

### Clients

9. The client list comes in pages (30 per page **(API)**), with one button
   per page. — `app/pages/clients/index.vue`
10. Every client needs a name, email, phone, state, city and birth
    date. The form does not submit without them and tells which one is missing. —
    `app/components/ClientForm.vue`
11. The client email cannot be repeated **(API)**. If it is, the app shows the
    error and the person stays on the form.
12. The phone is typed with the mask `(##) #########`.
13. State and city are chosen from lists that come from IBGE. Changing the state
    reloads the cities. What is stored is the **name** of the state and the
    **name** of the city.
14. When editing, the stored state and city come selected. —
    `app/components/ClientForm.vue` (`fillForm`)
15. The view client screen is read only. — `app/pages/clients/[id]/show.vue`
16. To delete, the app always asks for confirmation first. —
    `app/pages/clients/index.vue` (`deleteUser`)
17. **A client from the state of São Paulo who has the Free plan cannot be
    deleted (API).** For that client the Deletar (delete) button does not even appear in the list
    (the API sends `can_delete: false`); if the request reaches the API
    anyway, it refuses and the app shows the reason.

### Plans

18. The plans (Free, Basic and Plus in the sample data) come ready from the API. The
    app does not create, edit or delete plans; it only lists them to be chosen in the client.
19. A client can have several plans, only one or none: the plans field is the
    only one that is not required.
20. When the client is saved, exactly the list of plans chosen on the screen applies:
    what was removed goes out, what was selected goes in **(API)**. There is no rule
    about which client can have which plan.

### Errors

21. When the API refuses something, the app shows an alert with the error
    number and the message the API sent. Without a message, it shows "Houve um erro
    inesperado"; without an answer from the API (down), it shows "Erro 500". —
    `app/utils/alerts.ts`
22. An empty required field shows an alert with the name of the field (for example
    "Nome obrigatório !").

## Stack

| What              | Version                                               |
| ----------------- | ----------------------------------------------------- |
| Nuxt              | 4.7 (SPA mode, `ssr: false`)                          |
| Vue / Vue Router  | 3.5 / 5.7                                             |
| State and session | Pinia 4 (`app/stores/auth.ts`)                        |
| HTTP              | Nuxt `$fetch` (`app/plugins/api.ts` provides `$api`)  |
| Visual            | Bootstrap 5.3                                         |
| Alerts            | SweetAlert2 11                                        |
| Plan selection    | vue-multiselect 3                                     |
| Mask              | maska 3                                               |
| Quality           | TypeScript 6, ESLint 10 (`@nuxt/eslint`), Prettier 3  |
| Tests             | Vitest 5 + `@nuxt/test-utils` 4, minimum coverage 99% |
| Node              | 24 (or 22.22+)                                        |

The token returned by the login is kept in the `origo_token` cookie and sent as
`Authorization: Bearer <token>` in every call to the API.

## How to run

Start **origo-api** first (by default at `http://127.0.0.1:8000`).

```bash
# 1. configuration
cp .env.example .env        # adjust NUXT_PUBLIC_API_BASE if the API is at another address

# 2. dependencies (npm; the project uses only package-lock.json)
npm install

# 3. development, at http://localhost:3000
npm run dev
```

## Production build

```bash
npm run build      # generates .output/
npm run start      # starts the build (node .output/server/index.mjs), port 3000
```

With the Node server, `NUXT_PUBLIC_API_BASE`, `PORT` and `HOST` are read at
startup, with no need for a new build:

```bash
NUXT_PUBLIC_API_BASE=https://my-api.example/api/v1 PORT=8080 npm run start
```

To host it as a static site, use `npm run generate` (output in
`.output/public`). In that case the API URL is fixed at build time.

## Tests

The tests are in `test/nuxt/` and run with Vitest inside the Nuxt environment
(`@nuxt/test-utils`). They mount the real pages and replace only two
things: the network (a fake `fetch` that answers like origo-api and IBGE) and the
SweetAlert alerts. The API does not need to be running.

```bash
npm test             # runs everything and measures coverage; fails below 99%
npm run coverage     # the same, and generates the browsable report at coverage/index.html
npm run test:watch   # keeps running while you edit
```

Coverage is measured over all the code in `app/` (pages, layout,
component, composables, middleware, plugin, store and utils) and has to be at **99% or more** in
statements, branches, functions and lines (`vitest.config.ts`). The only folder
left out is `app/types/`, which has type declarations only and generates no
code.

## Development

```bash
npm run lint          # ESLint + Prettier check (lint:fix fixes)
npm run format        # formats the code (format:check only checks)
npm run typecheck     # type checking (vue-tsc), tests included
```

Husky checks the commit message (Conventional Commits), the changed files and, before a push, lint, types and
tests. CI repeats everything and runs the build.

Project guide, for people and AI agents: [AGENTS.md](AGENTS.md). Decisions and the responsibility of each folder:
[docs/agents/architecture.md](docs/agents/architecture.md).

## Structure

```
app/
  components/ClientForm.vue  form to create and edit a client
  composables/               data loading: plans, client and IBGE locations
  layouts/default.vue        top menu
  middleware/auth.global.ts  route protection
  pages/                     index, login, register, clients/*
  plugins/api.ts             API HTTP client ($api)
  stores/auth.ts             session: token, user, login and logout
  types/                     formats the API returns
  utils/                     error alerts and conversion of the client for the API
public/                      static files
test/nuxt/                   tests (one file per page or piece)
  helpers/                   fake API, sample data and session shortcuts
```

## License

[MIT](LICENSE).
