/** Pages that open without a login. All the others require one. */
const PUBLIC_PAGES = ['/', '/login', '/register'];

/**
 * Route protection (replaces the old `auth` middleware from @nuxtjs/auth):
 * without a login, any page that is not public redirects to `/login`.
 */
export default defineNuxtRouteMiddleware(async to => {
  const auth = useAuthStore();
  await auth.init();

  if (PUBLIC_PAGES.includes(to.path)) return;
  if (!auth.loggedIn) return navigateTo('/login');
});
