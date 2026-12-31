import type { User } from '~/types';

interface Credenciais {
  email: string;
  password: string;
}

/**
 * Sessão do usuário (substitui o antigo @nuxtjs/auth, esquema `local`):
 * o token do Sanctum fica num cookie e vai como `Authorization: Bearer`.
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

  async function login(credenciais: Credenciais) {
    const response = await nuxtApp.$api<{ token: string }>('/auth/login', {
      method: 'POST',
      body: credenciais,
    });
    token.value = response.token;
    await fetchUser();
  }

  async function logout() {
    try {
      await nuxtApp.$api('/auth/logout', { method: 'POST' });
    } catch {
      // token já inválido na API: basta limpar a sessão local
    }
    reset();
  }

  /** Restaura a sessão a partir do cookie (uma vez, na primeira navegação) */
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
