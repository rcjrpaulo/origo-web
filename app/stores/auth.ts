import type { User } from '~/types';

interface Credentials {
  email: string;
  password: string;
}

/**
 * User session (replaces the old @nuxtjs/auth, `local` scheme):
 * the Sanctum token is kept in a cookie and sent as `Authorization: Bearer`.
 */
export const useAuthStore = defineStore('auth', () => {
  const nuxtApp = useNuxtApp();
  const token = useCookie<string | null>('origo_token', {
    default: () => null,
    maxAge: 60 * 60 * 24 * 30,
    sameSite: 'lax',
  });
  const user = ref<User | null>(null);
  const ready = ref(false);

  const loggedIn = computed(() => Boolean(token.value && user.value));

  function reset() {
    token.value = null;
    user.value = null;
  }

  async function fetchUser() {
    const response = await nuxtApp.$api<{ user: User }>('/auth/user');
    user.value = response.user;
  }

  async function login(credentials: Credentials) {
    const response = await nuxtApp.$api<{ token: string }>('/auth/login', {
      method: 'POST',
      body: credentials,
    });
    token.value = response.token;
    await fetchUser();
  }

  async function logout() {
    try {
      await nuxtApp.$api('/auth/logout', { method: 'POST' });
    } catch {
      // token already invalid in the API: clearing the local session is enough
    }
    reset();
  }

  /** Restores the session from the cookie (once, on the first navigation) */
  async function init() {
    if (ready.value) return;
    if (token.value) {
      try {
        await fetchUser();
      } catch {
        reset();
      }
    }
    ready.value = true;
  }

  return { token, user, ready, loggedIn, init, login, logout };
});
