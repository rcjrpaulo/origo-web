/** Páginas que abrem sem login. Todas as outras exigem login. */
const PAGINAS_PUBLICAS = ['/', '/login', '/register'];

/**
 * Proteção de rotas (substitui o antigo middleware `auth` do @nuxtjs/auth):
 * sem login, qualquer página que não seja pública manda para `/login`.
 */
export default defineNuxtRouteMiddleware(async to => {
  const auth = useAuthStore();
  await auth.init();

  if (PAGINAS_PUBLICAS.includes(to.path)) return;
  if (!auth.loggedIn) return navigateTo('/login');
});
