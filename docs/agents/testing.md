# Tests

`npm test` runs Vitest in the Nuxt environment (`@nuxt/test-utils`, happy-dom) and requires 99% coverage in `app/`. The only
exclusion is `app/types/`, which has types only.

The pages are mounted for real. Only the network and the SweetAlert alerts are replaced.

| Helper                | Use                                                                                     |
| --------------------- | --------------------------------------------------------------------------------------- |
| `helpers/fakeApi.ts`  | Fake `fetch`: `api.on(method, path, response)` and `api.callsTo(...)` to check the body |
| `helpers/fixtures.ts` | Fictitious clients, plans, states and cities, in the origo-api format                   |
| `helpers/session.ts`  | `logIn()` and `logOut()`                                                                |
| `helpers/route.ts`    | `waitForRoute()` and `currentPath()`                                                    |
| `setup.ts`            | Every test starts as a visitor, on the home page, with the alert "confirmed"            |

## Conventions

- One file per page or piece. Screen rules are tested on the page; `client-form.test.ts` covers only the contract of the
  form (props and event).
- Check what the person sees and what the API receives, not internal variables. The texts on the screen are in Portuguese.
- Every submit test checks the whole body. Every flow has the case where the API refuses.
- Did the origo-api contract change? Change `helpers/fixtures.ts` and `app/types/` together.

happy-dom does not compute layout, and `trigger('submit')` does not go through the validation of required fields. Both are
checked in the browser.
