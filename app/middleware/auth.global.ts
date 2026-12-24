declare module '#app' {
  interface PageMeta {
    /** `false` ou `'guest'`: página pública. Sem valor: exige login. */
    auth?: false | 'guest'
  }
}

/**
 * Proteção de rotas (mesma convenção do antigo middleware `auth`):
 * toda página exige login, exceto as marcadas com `auth: false` ou `'guest'`.
 */
export default defineNuxtRouteMiddleware(async (to) => {
  const auth = useAuthStore()
  await auth.init()

  if (to.meta.auth === false || to.meta.auth === 'guest') return
  if (!auth.loggedIn) return navigateTo('/login')
})
