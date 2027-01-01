import { describe, expect, it } from 'vitest';
import { fakeApi } from './helpers/fakeApi';
import { user } from './helpers/fixtures';
import { currentPath } from './helpers/route';
import { logIn } from './helpers/session';

const protectedPages = ['/clients', '/clients/create', '/clients/1/show', '/clients/1/edit'];
const publicPages = ['/', '/login', '/register'];

describe('route protection (auth middleware)', () => {
  it.each(protectedPages)('without a login, %s redirects to /login', async path => {
    await useRouter().push(path);

    expect(currentPath()).toBe('/login');
  });

  it.each(publicPages)('without a login, %s opens normally', async path => {
    await useRouter().push(path);

    expect(currentPath()).toBe(path);
  });

  it.each(protectedPages)('with a login, %s opens normally', async path => {
    logIn();

    await useRouter().push(path);

    expect(currentPath()).toBe(path);
  });

  it('with a login, /login and /register are still accessible', async () => {
    logIn();

    await useRouter().push('/login');
    expect(currentPath()).toBe('/login');

    await useRouter().push('/register');
    expect(currentPath()).toBe('/register');
  });

  it('restores the session of the stored token before deciding', async () => {
    const api = fakeApi();
    api.on('GET', '/auth/user', { body: { user: user } });
    const auth = useAuthStore();
    auth.token = '1|stored';
    auth.ready = false;

    await useRouter().push('/clients');

    expect(currentPath()).toBe('/clients');
    expect(auth.loggedIn).toBe(true);
  });

  it('invalid stored token: discards it and redirects to /login', async () => {
    const api = fakeApi();
    api.on('GET', '/auth/user', {
      status: 401,
      body: { error: 'Unauthenticated.' },
    });
    const auth = useAuthStore();
    auth.token = '1|invalid';
    auth.ready = false;

    await useRouter().push('/clients');

    expect(currentPath()).toBe('/login');
    expect(auth.token).toBeNull();
  });
});
