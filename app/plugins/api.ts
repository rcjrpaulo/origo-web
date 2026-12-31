/**
 * `$api`: cliente HTTP da origo-api (substitui o antigo @nuxtjs/axios).
 * Usa a URL base do runtime config e envia o token do usuário logado.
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
