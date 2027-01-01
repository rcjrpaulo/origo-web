import { describe, expect, it } from 'vitest';
import { nextTick } from 'vue';
import { fakeApi } from './helpers/fakeApi';
import { user } from './helpers/fixtures';

describe('session (auth store)', () => {
  it('login stores the token, fetches the user and becomes logged in', async () => {
    const api = fakeApi();
    api.on('POST', '/auth/login', { body: { token: '1|abc' } });
    api.on('GET', '/auth/user', { body: { user: user } });
    const auth = useAuthStore();
    expect(auth.loggedIn).toBe(false);

    await auth.login({ email: 'admin@admin.com', password: 'admin' });

    expect(api.callsTo('POST', '/auth/login')[0]!.body).toEqual({
      email: 'admin@admin.com',
      password: 'admin',
    });
    expect(auth.token).toBe('1|abc');
    expect(auth.user).toEqual(user);
    expect(auth.loggedIn).toBe(true);
    // the user is already fetched with the new token
    const userRequest = api.callsTo('GET', '/auth/user')[0]!;
    expect(userRequest.headers.get('authorization')).toBe('Bearer 1|abc');
    // and the token stays in the cookie, to survive a page reload
    await nextTick();
    expect(document.cookie).toContain('origo_token=1%7Cabc');
  });

  it('login with wrong credentials: propagates the error and stays logged out', async () => {
    const api = fakeApi();
    api.on('POST', '/auth/login', {
      status: 422,
      body: { error: 'The credentials sent are incorrect. ' },
    });
    const auth = useAuthStore();

    await expect(auth.login({ email: 'admin@admin.com', password: 'wrong' })).rejects.toMatchObject({
      data: { error: expect.any(String) },
    });

    expect(auth.token).toBeNull();
    expect(auth.loggedIn).toBe(false);
    expect(api.callsTo('GET', '/auth/user')).toHaveLength(0);
  });

  it('is logged in only with a token AND a user', () => {
    const auth = useAuthStore();
    auth.token = '1|abc';
    expect(auth.loggedIn).toBe(false);

    auth.user = user;
    expect(auth.loggedIn).toBe(true);

    auth.token = null;
    expect(auth.loggedIn).toBe(false);
  });

  it('logout notifies the API and clears token, user and cookie', async () => {
    const api = fakeApi();
    api.on('POST', '/auth/login', { body: { token: '1|abc' } });
    api.on('GET', '/auth/user', { body: { user: user } });
    api.on('POST', '/auth/logout', { status: 204 });
    const auth = useAuthStore();
    await auth.login({ email: 'admin@admin.com', password: 'admin' });

    await auth.logout();

    const request = api.callsTo('POST', '/auth/logout')[0]!;
    expect(request.headers.get('authorization')).toBe('Bearer 1|abc');
    expect(auth.token).toBeNull();
    expect(auth.user).toBeNull();
    expect(auth.loggedIn).toBe(false);
    await nextTick();
    expect(document.cookie).not.toContain('origo_token=1');
  });

  it('logout clears the local session even if the API refuses (token already invalid)', async () => {
    const api = fakeApi();
    api.on('POST', '/auth/logout', {
      status: 401,
      body: { error: 'Unauthenticated.' },
    });
    const auth = useAuthStore();
    auth.token = '1|expired';
    auth.user = user;

    await expect(auth.logout()).resolves.toBeUndefined();

    expect(auth.token).toBeNull();
    expect(auth.user).toBeNull();
  });

  describe('init (restores the session when the app opens)', () => {
    it('without a stored token: does not call the API and stays a visitor', async () => {
      const api = fakeApi();
      const auth = useAuthStore();
      auth.ready = false;

      await auth.init();

      expect(api.calls).toHaveLength(0);
      expect(auth.ready).toBe(true);
      expect(auth.loggedIn).toBe(false);
    });

    it('with a valid stored token: fetches the user and is logged in', async () => {
      const api = fakeApi();
      api.on('GET', '/auth/user', { body: { user: user } });
      const auth = useAuthStore();
      auth.token = '1|stored';
      auth.ready = false;

      await auth.init();

      expect(auth.user).toEqual(user);
      expect(auth.loggedIn).toBe(true);
      expect(auth.ready).toBe(true);
    });

    it('with an invalid stored token: discards the token', async () => {
      const api = fakeApi();
      api.on('GET', '/auth/user', {
        status: 401,
        body: { error: 'Unauthenticated.' },
      });
      const auth = useAuthStore();
      auth.token = '1|invalid';
      auth.ready = false;

      await auth.init();

      expect(auth.token).toBeNull();
      expect(auth.loggedIn).toBe(false);
      expect(auth.ready).toBe(true);
    });

    it('runs only once', async () => {
      const api = fakeApi();
      api.on('GET', '/auth/user', { body: { user: user } });
      const auth = useAuthStore();
      auth.token = '1|stored';
      auth.ready = false;

      await auth.init();
      await auth.init();

      expect(api.callsTo('GET', '/auth/user')).toHaveLength(1);
    });
  });
});
