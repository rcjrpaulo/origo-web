import { describe, expect, it } from 'vitest';
import { fakeApi } from './helpers/fakeApi';
import { usuario } from './helpers/dados';
import { caminhoAtual } from './helpers/rota';
import { entrar } from './helpers/sessao';

const protegidas = ['/clientes', '/clientes/create', '/clientes/1/show', '/clientes/1/edit'];
const publicas = ['/', '/login', '/register'];

describe('proteção de rotas (middleware auth)', () => {
  it.each(protegidas)('sem login, %s manda para /login', async rota => {
    await useRouter().push(rota);

    expect(caminhoAtual()).toBe('/login');
  });

  it.each(publicas)('sem login, %s abre normalmente', async rota => {
    await useRouter().push(rota);

    expect(caminhoAtual()).toBe(rota);
  });

  it.each(protegidas)('com login, %s abre normalmente', async rota => {
    entrar();

    await useRouter().push(rota);

    expect(caminhoAtual()).toBe(rota);
  });

  it('com login, /login e /register continuam acessíveis', async () => {
    entrar();

    await useRouter().push('/login');
    expect(caminhoAtual()).toBe('/login');

    await useRouter().push('/register');
    expect(caminhoAtual()).toBe('/register');
  });

  it('restaura a sessão do token salvo antes de decidir', async () => {
    const api = fakeApi();
    api.on('GET', '/auth/user', { body: { user: usuario } });
    const auth = useAuthStore();
    auth.token = '1|salvo';
    auth.ready = false;

    await useRouter().push('/clientes');

    expect(caminhoAtual()).toBe('/clientes');
    expect(auth.loggedIn).toBe(true);
  });

  it('token salvo inválido: descarta e manda para /login', async () => {
    const api = fakeApi();
    api.on('GET', '/auth/user', {
      status: 401,
      body: { error: 'Unauthenticated.' },
    });
    const auth = useAuthStore();
    auth.token = '1|invalido';
    auth.ready = false;

    await useRouter().push('/clientes');

    expect(caminhoAtual()).toBe('/login');
    expect(auth.token).toBeNull();
  });
});
