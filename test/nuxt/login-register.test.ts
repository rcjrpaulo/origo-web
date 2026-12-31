import { describe, expect, it } from 'vitest';
import { mountSuspended } from '@nuxt/test-utils/runtime';
import { flushPromises } from '@vue/test-utils';
import Swal from 'sweetalert2';
import { fakeApi } from './helpers/fakeApi';
import { usuario } from './helpers/dados';
import { caminhoAtual, esperaRota } from './helpers/rota';
import Login from '~/pages/login.vue';
import Register from '~/pages/register.vue';

describe('página de login', () => {
  it('login certo: chama a API com email e senha e vai para /clientes', async () => {
    const api = fakeApi();
    api.on('POST', '/auth/login', { body: { token: '1|abc' } });
    api.on('GET', '/auth/user', { body: { user: usuario } });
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
    await esperaRota('/clientes');
    expect(Swal.fire).not.toHaveBeenCalled();
  });

  it('login errado: mostra o erro da API e continua em /login', async () => {
    const api = fakeApi();
    api.on('POST', '/auth/login', {
      status: 422,
      body: { error: 'The credentials sent are incorrect. ' },
    });
    const wrapper = await mountSuspended(Login, { route: '/login' });

    await wrapper.find('input[type=password]').setValue('errada');
    await wrapper.find('form').trigger('submit');
    await flushPromises();

    expect(Swal.fire).toHaveBeenCalledExactlyOnceWith('Erro 422', 'The credentials sent are incorrect. ', 'error');
    expect(useAuthStore().loggedIn).toBe(false);
    expect(caminhoAtual()).toBe('/login');
  });

  it('email e senha são obrigatórios e avisam quando faltam', async () => {
    const wrapper = await mountSuspended(Login, { route: '/login' });
    const email = wrapper.find('input[type=email]');
    const senha = wrapper.find('input[type=password]');
    expect(email.attributes('required')).toBeDefined();
    expect(senha.attributes('required')).toBeDefined();

    await email.trigger('invalid');
    expect(Swal.fire).toHaveBeenLastCalledWith('Erro', 'Email obrigatório !', 'error');

    await senha.trigger('invalid');
    expect(Swal.fire).toHaveBeenLastCalledWith('Erro', 'Senha obrigatória !', 'error');
  });
});

describe('página de cadastro', () => {
  it('cadastra, faz o login sozinho e vai para /clientes', async () => {
    const api = fakeApi();
    api.on('POST', '/auth/register', {
      body: { user: { id: 2, name: 'Ana', email: 'ana@teste.com' } },
    });
    api.on('POST', '/auth/login', { body: { token: '2|def' } });
    api.on('GET', '/auth/user', {
      body: { user: { id: 2, name: 'Ana', email: 'ana@teste.com' } },
    });
    const wrapper = await mountSuspended(Register, { route: '/register' });

    await wrapper.find('input[type=text]').setValue('Ana');
    await wrapper.find('input[type=email]').setValue('ana@teste.com');
    await wrapper.find('input[type=password]').setValue('segredo');
    await wrapper.find('form').trigger('submit');
    await flushPromises();

    expect(api.callsTo('POST', '/auth/register')[0]!.body).toEqual({
      name: 'Ana',
      email: 'ana@teste.com',
      password: 'segredo',
    });
    expect(api.callsTo('POST', '/auth/login')[0]!.body).toEqual({
      email: 'ana@teste.com',
      password: 'segredo',
    });
    expect(useAuthStore().user?.name).toBe('Ana');
    await esperaRota('/clientes');
  });

  it('email já cadastrado: mostra o erro, não loga e continua em /register', async () => {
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
    expect(caminhoAtual()).toBe('/register');
  });

  it('nome, email e senha são obrigatórios e avisam quando faltam', async () => {
    const wrapper = await mountSuspended(Register, { route: '/register' });
    const campos = [
      ['input[type=text]', 'Nome obrigatório !'],
      ['input[type=email]', 'Email obrigatório !'],
      ['input[type=password]', 'Senha obrigatória !'],
    ] as const;

    for (const [seletor, mensagem] of campos) {
      const campo = wrapper.find(seletor);
      expect(campo.attributes('required')).toBeDefined();

      await campo.trigger('invalid');
      expect(Swal.fire).toHaveBeenLastCalledWith('Erro', mensagem, 'error');
    }
  });
});

it('login e cadastro abrem vazios, com o nome de cada campo à vista', async () => {
  for (const [pagina, route] of [
    [Login, '/login'],
    [Register, '/register'],
  ] as const) {
    const campos = (await mountSuspended(pagina, { route })).findAll('input');

    for (const campo of campos) {
      expect(campo.element.value).toBe('');
      expect(campo.attributes('placeholder')).toBe(campo.attributes('aria-label'));
    }
  }
});

it('os campos de login e cadastro têm nome para leitores de tela', async () => {
  const nomes = async (pagina: typeof Login | typeof Register, route: string) =>
    (await mountSuspended(pagina, { route })).findAll('input').map(campo => campo.attributes('aria-label'));

  expect(await nomes(Login, '/login')).toEqual(['Email', 'Senha']);
  expect(await nomes(Register, '/register')).toEqual(['Nome', 'Email', 'Senha']);
});
