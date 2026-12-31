import { describe, expect, it } from 'vitest';
import { nextTick } from 'vue';
import { fakeApi } from './helpers/fakeApi';
import { usuario } from './helpers/dados';

describe('sessão (store auth)', () => {
  it('login guarda o token, busca o usuário e passa a estar logado', async () => {
    const api = fakeApi();
    api.on('POST', '/auth/login', { body: { token: '1|abc' } });
    api.on('GET', '/auth/user', { body: { user: usuario } });
    const auth = useAuthStore();
    expect(auth.loggedIn).toBe(false);

    await auth.login({ email: 'admin@admin.com', password: 'admin' });

    expect(api.callsTo('POST', '/auth/login')[0]!.body).toEqual({
      email: 'admin@admin.com',
      password: 'admin',
    });
    expect(auth.token).toBe('1|abc');
    expect(auth.user).toEqual(usuario);
    expect(auth.loggedIn).toBe(true);
    // o usuário é buscado já com o token novo
    const pedidoDoUsuario = api.callsTo('GET', '/auth/user')[0]!;
    expect(pedidoDoUsuario.headers.get('authorization')).toBe('Bearer 1|abc');
    // e o token fica no cookie, para sobreviver ao recarregar a página
    await nextTick();
    expect(document.cookie).toContain('origo_token=1%7Cabc');
  });

  it('login com credenciais erradas: propaga o erro e continua deslogado', async () => {
    const api = fakeApi();
    api.on('POST', '/auth/login', {
      status: 422,
      body: { error: 'The credentials sent are incorrect. ' },
    });
    const auth = useAuthStore();

    await expect(auth.login({ email: 'admin@admin.com', password: 'errada' })).rejects.toMatchObject({
      data: { error: expect.any(String) },
    });

    expect(auth.token).toBeNull();
    expect(auth.loggedIn).toBe(false);
    expect(api.callsTo('GET', '/auth/user')).toHaveLength(0);
  });

  it('só está logado com token E usuário', () => {
    const auth = useAuthStore();
    auth.token = '1|abc';
    expect(auth.loggedIn).toBe(false);

    auth.user = usuario;
    expect(auth.loggedIn).toBe(true);

    auth.token = null;
    expect(auth.loggedIn).toBe(false);
  });

  it('logout avisa a API e limpa token, usuário e cookie', async () => {
    const api = fakeApi();
    api.on('POST', '/auth/login', { body: { token: '1|abc' } });
    api.on('GET', '/auth/user', { body: { user: usuario } });
    api.on('POST', '/auth/logout', { status: 204 });
    const auth = useAuthStore();
    await auth.login({ email: 'admin@admin.com', password: 'admin' });

    await auth.logout();

    const pedido = api.callsTo('POST', '/auth/logout')[0]!;
    expect(pedido.headers.get('authorization')).toBe('Bearer 1|abc');
    expect(auth.token).toBeNull();
    expect(auth.user).toBeNull();
    expect(auth.loggedIn).toBe(false);
    await nextTick();
    expect(document.cookie).not.toContain('origo_token=1');
  });

  it('logout limpa a sessão local mesmo se a API recusar (token já inválido)', async () => {
    const api = fakeApi();
    api.on('POST', '/auth/logout', {
      status: 401,
      body: { error: 'Unauthenticated.' },
    });
    const auth = useAuthStore();
    auth.token = '1|vencido';
    auth.user = usuario;

    await expect(auth.logout()).resolves.toBeUndefined();

    expect(auth.token).toBeNull();
    expect(auth.user).toBeNull();
  });

  describe('init (restaura a sessão ao abrir o app)', () => {
    it('sem token salvo: não chama a API e fica como visitante', async () => {
      const api = fakeApi();
      const auth = useAuthStore();
      auth.ready = false;

      await auth.init();

      expect(api.calls).toHaveLength(0);
      expect(auth.ready).toBe(true);
      expect(auth.loggedIn).toBe(false);
    });

    it('com token válido salvo: busca o usuário e fica logado', async () => {
      const api = fakeApi();
      api.on('GET', '/auth/user', { body: { user: usuario } });
      const auth = useAuthStore();
      auth.token = '1|salvo';
      auth.ready = false;

      await auth.init();

      expect(auth.user).toEqual(usuario);
      expect(auth.loggedIn).toBe(true);
      expect(auth.ready).toBe(true);
    });

    it('com token inválido salvo: descarta o token', async () => {
      const api = fakeApi();
      api.on('GET', '/auth/user', {
        status: 401,
        body: { error: 'Unauthenticated.' },
      });
      const auth = useAuthStore();
      auth.token = '1|invalido';
      auth.ready = false;

      await auth.init();

      expect(auth.token).toBeNull();
      expect(auth.loggedIn).toBe(false);
      expect(auth.ready).toBe(true);
    });

    it('roda só uma vez', async () => {
      const api = fakeApi();
      api.on('GET', '/auth/user', { body: { user: usuario } });
      const auth = useAuthStore();
      auth.token = '1|salvo';
      auth.ready = false;

      await auth.init();
      await auth.init();

      expect(api.callsTo('GET', '/auth/user')).toHaveLength(1);
    });
  });
});
