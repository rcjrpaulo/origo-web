import { usuario } from './dados';
import { useAuthStore } from '~/stores/auth';

/** Deixa a sessão como a de um usuário logado */
export function entrar() {
  const auth = useAuthStore();
  auth.token = 'token-de-teste';
  auth.user = { ...usuario };
  auth.ready = true;
  return auth;
}

/** Deixa a sessão como a de um visitante (sem login) */
export function sair() {
  const auth = useAuthStore();
  auth.token = null;
  auth.user = null;
  auth.ready = true;
  return auth;
}
