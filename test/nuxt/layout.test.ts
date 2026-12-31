import { describe, expect, it } from 'vitest';
import { mountSuspended } from '@nuxt/test-utils/runtime';
import { flushPromises } from '@vue/test-utils';
import { fakeApi } from './helpers/fakeApi';
import { caminhoAtual, esperaRota } from './helpers/rota';
import { entrar } from './helpers/sessao';
import App from '~/app.vue';
import Layout from '~/layouts/default.vue';

const links = (wrapper: { findAll: (s: string) => { text: () => string }[] }) =>
  wrapper.findAll('.nav-link').map(link => link.text());

describe('layout (menu do topo)', () => {
  it('visitante vê Home, Login e Cadastrar', async () => {
    const wrapper = await mountSuspended(Layout);

    expect(links(wrapper)).toEqual(['Home', 'Login', 'Cadastrar']);
  });

  it('logado vê saudação, Home, Logout e Clientes', async () => {
    entrar();

    const wrapper = await mountSuspended(Layout);

    expect(links(wrapper)).toEqual(['Olá, Administrator', 'Home', 'Logout', 'Clientes']);
  });

  it('mostra o conteúdo da página dentro do layout', async () => {
    const wrapper = await mountSuspended(Layout, {
      slots: { default: () => 'conteúdo da página' },
    });

    expect(wrapper.text()).toContain('conteúdo da página');
  });

  it('Logout encerra a sessão na API e vai para /login', async () => {
    const api = fakeApi();
    api.on('POST', '/auth/logout', { status: 204 });
    const auth = entrar();
    const wrapper = await mountSuspended(Layout, { route: '/clientes' });

    await wrapper.find('a[href="#"].nav-link').trigger('click');
    await flushPromises();

    expect(api.callsTo('POST', '/auth/logout')).toHaveLength(1);
    expect(auth.loggedIn).toBe(false);
    await esperaRota('/login');
    expect(links(wrapper)).toEqual(['Home', 'Login', 'Cadastrar']);
  });

  it('em telas pequenas o botão abre e fecha o menu', async () => {
    const wrapper = await mountSuspended(Layout);
    const menu = wrapper.find('#navbarSupportedContent');
    const botao = wrapper.find('button.navbar-toggler');
    expect(menu.classes()).not.toContain('show');
    expect(botao.attributes('aria-expanded')).toBe('false');

    await botao.trigger('click');
    expect(menu.classes()).toContain('show');
    expect(botao.attributes('aria-expanded')).toBe('true');

    await botao.trigger('click');
    expect(menu.classes()).not.toContain('show');
  });
});

describe('app', () => {
  it('abre a home pública dentro do layout', async () => {
    const wrapper = await mountSuspended(App, { route: '/' });
    await flushPromises();

    expect(wrapper.find('nav .navbar-brand').text()).toBe('origo-web');
    expect(wrapper.find('h1').text()).toBe('Home');
  });

  it('visitante que abre /clientes cai na tela de login', async () => {
    const wrapper = await mountSuspended(App, { route: '/clientes' });
    await flushPromises();

    expect(caminhoAtual()).toBe('/login');
    expect(wrapper.text()).toContain('Entre com suas credenciais');
  });
});
