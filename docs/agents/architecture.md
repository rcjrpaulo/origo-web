# Architecture

Standard Nuxt 4 structure. Each piece has a place, and Nuxt imports by itself what is in `components/`,
`composables/` and `utils/`.

| Piece                       | Responsibility                                                                    | Does not                  |
| --------------------------- | --------------------------------------------------------------------------------- | ------------------------- |
| `pages/`                    | Puts the pieces together, calls the API on save or delete, notifies and navigates | Repeat form fields        |
| `components/ClientForm.vue` | Fields, mask, required checks and the state and city lists                        | Call origo-api            |
| `composables/`              | Fetch data and keep the state of the request                                      | Navigate                  |
| `stores/auth.ts`            | Session, the only state shared between screens                                    | Navigate or show an alert |
| `plugins/api.ts`            | API address and token in every call                                               | Handle errors             |
| `utils/`                    | Functions without state                                                           | Keep state                |

## Creating and editing a client

```
page ── client, plans ──> ClientForm ── save(data) event ──> page ── POST or PUT ──> origo-api
                              └── useLocations ──> IBGE
```

- `ClientForm` works on a copy of `client`: what is typed only reaches the page through the `save` event.
- When editing, `client` starts as `null`. The fields and the IBGE lists only appear after the API answers.
- The form keeps the id of the state, because IBGE needs the id to list the cities, and returns the name, which is what the
  API stores. A stored state that is not in the IBGE list is kept on save.
- `toApiBody` (`utils/clients.ts`) replaces the list of plans with ids when sending.

## Decisions

- **Fetching in `onMounted` with `$api`, without `useFetch`.** The app is an SPA: the double fetch between server and
  browser that `useFetch` solves does not exist.
- **Only the session lives in Pinia.** Client and plans belong to one screen and are fetched when it opens.
- **An IBGE failure does not take the screen down.** It shows an alert and the list stays as it was.
- **Delete and the page numbers are `span` with `role="button"`**, focus and the Enter and Space keys. A `<button>`
  would make this unnecessary; it is the next improvement on that screen.

## When creating a piece

- Component names have two words or more, typed props and declared events.
- A composable starts with `use`, sits directly in `composables/` (Nuxt does not read subfolders) and returns an object
  with refs.
- A rule repeated on two pages becomes a composable or component. Used on one only, it stays on the page.

## References

- [Nuxt: directory structure](https://nuxt.com/docs/4.x/directory-structure)
- [Nuxt: composables](https://nuxt.com/docs/4.x/directory-structure/app/composables)
- [Nuxt: testing](https://nuxt.com/docs/4.x/getting-started/testing)
- [Nuxt ESLint](https://nuxt.com/modules/eslint)
- [Vue: essential rules of the style guide](https://vuejs.org/style-guide/rules-essential.html)
- [Vue: composables](https://vuejs.org/guide/reusability/composables.html)
- [Pinia: core concepts](https://pinia.vuejs.org/core-concepts/)
- [MDN: `role="button"`](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/button_role)
