# origo-web — guide for agents

Study front end: management of clients and plans, with login. A Nuxt SPA that talks to
[origo-api](https://github.com/rcjrpaulo/origo-api) (Laravel + Sanctum). The business rules, numbered, are in
`README.md`.

| File                                  | When to read                                              |
| ------------------------------------- | --------------------------------------------------------- |
| `README.md`, section "Business rules" | Before changing any behavior                              |
| `docs/agents/architecture.md`         | Before creating a page, component, composable or API call |
| `docs/agents/testing.md`              | Before writing or changing a test                         |
| `docs/agents/skills/`                 | Guides to plan, implement, review, test and simplify      |

## Language

Code, routes, tests, documentation and commits are in English. Everything the user reads on the screen (labels, buttons,
alerts, `aria-label`) stays in Portuguese, and the tests check it in Portuguese.

## Absolute constraints

- **The contract belongs to origo-api.** Do not change the path, method or body of a call unless the change exists there.
- **The rule is decided by the API.** The front end shows the result: who can be deleted comes in `can_delete`, never from
  a calculation made here.
- **`origo_token` is the name of the session cookie.** Changing it logs everybody out.
- **State and city are stored by name**, not by the IBGE id.
- **`ssr: false` stays.** Data loading and session rely on the browser; turning SSR on means rethinking both.
- **Fictitious data in tests, screenshots and examples.** The repository is public.

## Stack

Nuxt 4 (SPA), Vue 3, Pinia, TypeScript, Bootstrap 5, SweetAlert2, vue-multiselect and maska. Vitest with
`@nuxt/test-utils`, ESLint (`@nuxt/eslint`), Prettier and Husky.

## Folder structure

```
app/
  components/ClientForm.vue   form to create and edit a client
  composables/                usePlans, useClient, useLocations (IBGE)
  layouts/default.vue         top menu
  middleware/auth.global.ts   route protection
  pages/                      index, login, register, clients/*
  plugins/api.ts              API HTTP client ($api)
  stores/auth.ts              session: token, user, login and logout
  types/index.ts              formats the API returns
  utils/                      alerts and conversion of the client for the API
test/nuxt/                    tests; helpers/ has the fake API and the data
```

## Commands

| Command                                   | What it does                                                   |
| ----------------------------------------- | -------------------------------------------------------------- |
| `npm run dev`                             | Development at http://localhost:3000 (needs origo-api running) |
| `npm run lint`                            | ESLint and Prettier check (`npm run lint:fix` fixes ESLint)    |
| `npm run format:check` / `npm run format` | Prettier                                                       |
| `npm run typecheck`                       | Types, including the tests                                     |
| `npm test`                                | Tests with a minimum coverage of 99%                           |
| `npm run coverage`                        | The same, with a report at `coverage/index.html`               |
| `npm run build` / `npm run start`         | Generates and starts `.output/`                                |

After creating a component or composable, run `npx nuxt prepare` if lint or the types do not find it.

## Lint, formatting and hooks

- ESLint limits: 400 lines per file, 80 per function, complexity 15. In `app/`, `console` is an error.
- `eslint.config.mjs` extends what Nuxt generates in `.nuxt/`. Without `nuxt prepare` (it runs on `npm install`) it does
  not open.
- Husky: `commit-msg` requires Conventional Commits, `pre-commit` runs lint-staged, `pre-push` runs lint, types and tests.

## Git and publishing

- Main branch: `master`. Work goes on its own branch and gets in through a PR.
- Commits in English, in the format `type: description`, with the reason in the body when it is not obvious.
- The project has no automatic publishing.

## Security

- `.env` is not versioned; `.env.example` lists the variables. Everything in `runtimeConfig.public` reaches the browser:
  never put a secret there.
- Calls to origo-api only through `$api`, which sends the token. Third-party calls use plain `$fetch`, so that the token
  does not leak.
- Do not use `v-html` with API data.

## Definition of Done

- [ ] `npm run lint`, `npm run typecheck`, `npm test` and `npm run build` pass
- [ ] New tests cover success, error and edge cases
- [ ] The changed screen was opened at 1280x900 and 390x844, with no new error in the console
- [ ] Did a rule or the structure change? `README.md` and `docs/agents/` followed
