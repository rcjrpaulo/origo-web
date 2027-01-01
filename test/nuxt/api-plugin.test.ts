import { describe, expect, it } from 'vitest';
import { API, fakeApi } from './helpers/fakeApi';
import { logIn } from './helpers/session';

describe('API HTTP client ($api)', () => {
  it('uses the base URL from the runtime config (default: local API, with /api/v1 only once)', async () => {
    const api = fakeApi();
    api.on('GET', '/plans', { body: { data: [] } });

    await useNuxtApp().$api('/plans');

    expect(useRuntimeConfig().public.apiBase).toBe('http://127.0.0.1:8000/api/v1');
    expect(api.calls[0]!.url).toBe(`${API}/plans`);
    expect(api.calls[0]!.url).toBe('http://127.0.0.1:8000/api/v1/plans');
  });

  it('asks for JSON and, without a login, does not send Authorization', async () => {
    const api = fakeApi();
    api.on('GET', '/plans', { body: { data: [] } });

    await useNuxtApp().$api('/plans');

    expect(api.calls[0]!.headers.get('accept')).toBe('application/json');
    expect(api.calls[0]!.headers.has('authorization')).toBe(false);
  });

  it('logged in, sends the token as Bearer in every call', async () => {
    const api = fakeApi();
    api.on('GET', '/plans', { body: { data: [] } });
    logIn();

    await useNuxtApp().$api('/plans');

    expect(api.calls[0]!.headers.get('authorization')).toBe('Bearer test-token');
  });
});
