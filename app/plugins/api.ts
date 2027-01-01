/**
 * `$api`: HTTP client for origo-api (replaces the old @nuxtjs/axios).
 * Uses the base URL from the runtime config and sends the token of the logged-in user.
 */
export default defineNuxtPlugin(() => {
  const config = useRuntimeConfig();
  const auth = useAuthStore();

  const api = $fetch.create({
    baseURL: config.public.apiBase,
    headers: { Accept: 'application/json' },
    onRequest({ options }) {
      if (auth.token) {
        options.headers.set('Authorization', `Bearer ${auth.token}`);
      }
    },
  });

  return { provide: { api } };
});
