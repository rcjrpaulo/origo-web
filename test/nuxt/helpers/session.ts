import { user } from './fixtures';
import { useAuthStore } from '~/stores/auth';

/** Sets the session to that of a logged-in user */
export function logIn() {
  const auth = useAuthStore();
  auth.token = 'test-token';
  auth.user = { ...user };
  auth.ready = true;
  return auth;
}

/** Sets the session to that of a visitor (no login) */
export function logOut() {
  const auth = useAuthStore();
  auth.token = null;
  auth.user = null;
  auth.ready = true;
  return auth;
}
