import { describe, expect, it } from 'vitest';
import { mountSuspended } from '@nuxt/test-utils/runtime';
import { flushPromises } from '@vue/test-utils';
import Swal from 'sweetalert2';
import { fakeApi } from './helpers/fakeApi';
import { user } from './helpers/fixtures';
import { currentPath, waitForRoute } from './helpers/route';
import Login from '~/pages/login.vue';
import Register from '~/pages/register.vue';

describe('login page', () => {
  it('right login: calls the API with email and password and goes to /clients', async () => {
    const api = fakeApi();
    api.on('POST', '/auth/login', { body: { token: '1|abc' } });
    api.on('GET', '/auth/user', { body: { user: user } });
    const wrapper = await mountSuspended(Login, { route: '/login' });

    await wrapper.find('input[type=email]').setValue('admin@admin.com');
    await wrapper.find('input[type=password]').setValue('admin');
    await wrapper.find('form').trigger('submit');
    await flushPromises();

    expect(api.callsTo('POST', '/auth/login')[0]!.body).toEqual({
      email: 'admin@admin.com',
      password: 'admin',
    });
    expect(useAuthStore().loggedIn).toBe(true);
    await waitForRoute('/clients');
    expect(Swal.fire).not.toHaveBeenCalled();
  });

  it('wrong login: shows the API error and stays on /login', async () => {
    const api = fakeApi();
    api.on('POST', '/auth/login', {
      status: 422,
      body: { error: 'The credentials sent are incorrect. ' },
    });
    const wrapper = await mountSuspended(Login, { route: '/login' });

    await wrapper.find('input[type=password]').setValue('wrong');
    await wrapper.find('form').trigger('submit');
    await flushPromises();

    expect(Swal.fire).toHaveBeenCalledExactlyOnceWith('Erro 422', 'The credentials sent are incorrect. ', 'error');
    expect(useAuthStore().loggedIn).toBe(false);
    expect(currentPath()).toBe('/login');
  });

  it('email and password are required and warn when missing', async () => {
    const wrapper = await mountSuspended(Login, { route: '/login' });
    const email = wrapper.find('input[type=email]');
    const password = wrapper.find('input[type=password]');
    expect(email.attributes('required')).toBeDefined();
    expect(password.attributes('required')).toBeDefined();

    await email.trigger('invalid');
    expect(Swal.fire).toHaveBeenLastCalledWith('Erro', 'Email obrigatório !', 'error');

    await password.trigger('invalid');
    expect(Swal.fire).toHaveBeenLastCalledWith('Erro', 'Senha obrigatória !', 'error');
  });
});

describe('registration page', () => {
  it('registers, logs in by itself and goes to /clients', async () => {
    const api = fakeApi();
    api.on('POST', '/auth/register', {
      body: { user: { id: 2, name: 'Ana', email: 'ana@test.com' } },
    });
    api.on('POST', '/auth/login', { body: { token: '2|def' } });
    api.on('GET', '/auth/user', {
      body: { user: { id: 2, name: 'Ana', email: 'ana@test.com' } },
    });
    const wrapper = await mountSuspended(Register, { route: '/register' });

    await wrapper.find('input[type=text]').setValue('Ana');
    await wrapper.find('input[type=email]').setValue('ana@test.com');
    await wrapper.find('input[type=password]').setValue('secret');
    await wrapper.find('form').trigger('submit');
    await flushPromises();

    expect(api.callsTo('POST', '/auth/register')[0]!.body).toEqual({
      name: 'Ana',
      email: 'ana@test.com',
      password: 'secret',
    });
    expect(api.callsTo('POST', '/auth/login')[0]!.body).toEqual({
      email: 'ana@test.com',
      password: 'secret',
    });
    expect(useAuthStore().user?.name).toBe('Ana');
    await waitForRoute('/clients');
  });

  it('email already registered: shows the error, does not log in and stays on /register', async () => {
    const api = fakeApi();
    api.on('POST', '/auth/register', {
      status: 422,
      body: { error: 'The email has already been taken. ' },
    });
    const wrapper = await mountSuspended(Register, { route: '/register' });

    await wrapper.find('form').trigger('submit');
    await flushPromises();

    expect(Swal.fire).toHaveBeenCalledExactlyOnceWith('Erro 422', 'The email has already been taken. ', 'error');
    expect(api.callsTo('POST', '/auth/login')).toHaveLength(0);
    expect(useAuthStore().loggedIn).toBe(false);
    expect(currentPath()).toBe('/register');
  });

  it('name, email and password are required and warn when missing', async () => {
    const wrapper = await mountSuspended(Register, { route: '/register' });
    const fields = [
      ['input[type=text]', 'Nome obrigatório !'],
      ['input[type=email]', 'Email obrigatório !'],
      ['input[type=password]', 'Senha obrigatória !'],
    ] as const;

    for (const [selector, message] of fields) {
      const field = wrapper.find(selector);
      expect(field.attributes('required')).toBeDefined();

      await field.trigger('invalid');
      expect(Swal.fire).toHaveBeenLastCalledWith('Erro', message, 'error');
    }
  });
});

it('login and registration open empty, with the name of each field in sight', async () => {
  for (const [page, route] of [
    [Login, '/login'],
    [Register, '/register'],
  ] as const) {
    const fields = (await mountSuspended(page, { route })).findAll('input');

    for (const field of fields) {
      expect(field.element.value).toBe('');
      expect(field.attributes('placeholder')).toBe(field.attributes('aria-label'));
    }
  }
});

it('the login and registration fields have a name for screen readers', async () => {
  const labels = async (page: typeof Login | typeof Register, route: string) =>
    (await mountSuspended(page, { route })).findAll('input').map(field => field.attributes('aria-label'));

  expect(await labels(Login, '/login')).toEqual(['Email', 'Senha']);
  expect(await labels(Register, '/register')).toEqual(['Nome', 'Email', 'Senha']);
});
