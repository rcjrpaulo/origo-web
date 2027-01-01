import { describe, expect, it } from 'vitest';
import { mountSuspended } from '@nuxt/test-utils/runtime';
import { flushPromises } from '@vue/test-utils';
import { fakeApi } from './helpers/fakeApi';
import { currentPath, waitForRoute } from './helpers/route';
import { logIn } from './helpers/session';
import App from '~/app.vue';
import Layout from '~/layouts/default.vue';

const links = (wrapper: { findAll: (s: string) => { text: () => string }[] }) =>
  wrapper.findAll('.nav-link').map(link => link.text());

describe('layout (top menu)', () => {
  it('a visitor sees Home, Login and Cadastrar', async () => {
    const wrapper = await mountSuspended(Layout);

    expect(links(wrapper)).toEqual(['Home', 'Login', 'Cadastrar']);
  });

  it('a logged-in user sees the greeting, Home, Logout and Clientes', async () => {
    logIn();

    const wrapper = await mountSuspended(Layout);

    expect(links(wrapper)).toEqual(['Olá, Administrator', 'Home', 'Logout', 'Clientes']);
  });

  it('shows the page content inside the layout', async () => {
    const wrapper = await mountSuspended(Layout, {
      slots: { default: () => 'page content' },
    });

    expect(wrapper.text()).toContain('page content');
  });

  it('Logout ends the session in the API and goes to /login', async () => {
    const api = fakeApi();
    api.on('POST', '/auth/logout', { status: 204 });
    const auth = logIn();
    const wrapper = await mountSuspended(Layout, { route: '/clients' });

    await wrapper.find('a[href="#"].nav-link').trigger('click');
    await flushPromises();

    expect(api.callsTo('POST', '/auth/logout')).toHaveLength(1);
    expect(auth.loggedIn).toBe(false);
    await waitForRoute('/login');
    expect(links(wrapper)).toEqual(['Home', 'Login', 'Cadastrar']);
  });

  it('on small screens the button opens and closes the menu', async () => {
    const wrapper = await mountSuspended(Layout);
    const menu = wrapper.find('#navbarSupportedContent');
    const toggler = wrapper.find('button.navbar-toggler');
    expect(menu.classes()).not.toContain('show');
    expect(toggler.attributes('aria-expanded')).toBe('false');

    await toggler.trigger('click');
    expect(menu.classes()).toContain('show');
    expect(toggler.attributes('aria-expanded')).toBe('true');

    await toggler.trigger('click');
    expect(menu.classes()).not.toContain('show');
  });
});

describe('app', () => {
  it('opens the public home page inside the layout', async () => {
    const wrapper = await mountSuspended(App, { route: '/' });
    await flushPromises();

    expect(wrapper.find('nav .navbar-brand').text()).toBe('origo-web');
    expect(wrapper.find('h1').text()).toBe('Home');
  });

  it('a visitor who opens /clients lands on the login screen', async () => {
    const wrapper = await mountSuspended(App, { route: '/clients' });
    await flushPromises();

    expect(currentPath()).toBe('/login');
    expect(wrapper.text()).toContain('Entre com suas credenciais');
  });
});
