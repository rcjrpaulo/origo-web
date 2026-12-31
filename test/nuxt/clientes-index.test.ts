import { describe, expect, it, vi } from 'vitest';
import { mountSuspended } from '@nuxt/test-utils/runtime';
import { flushPromises } from '@vue/test-utils';
import Swal from 'sweetalert2';
import { fakeApi } from './helpers/fakeApi';
import { clienteMg, clienteSpFree, paginaDeClientes } from './helpers/dados';
import { entrar } from './helpers/sessao';
import Index from '~/pages/clientes/index.vue';

async function abreLista() {
  entrar();
  const wrapper = await mountSuspended(Index, { route: '/clientes' });
  await flushPromises();
  return wrapper;
}

describe('lista de clientes', () => {
  it('busca a página 1 e mostra id, nome e email com os links de ver e editar', async () => {
    const api = fakeApi();
    api.on('GET', '/clientes?page=1', {
      body: paginaDeClientes([clienteSpFree, clienteMg]),
    });

    const wrapper = await abreLista();

    const linhas = wrapper.findAll('tbody tr');
    expect(linhas).toHaveLength(2);
    const celulas = linhas[1]!.findAll('td').map(td => td.text());
    expect(celulas.slice(0, 3)).toEqual(['7', 'Laurice Liger', 'lliger0@php.net']);
    const links = linhas[1]!.findAll('a').map(a => a.attributes('href'));
    expect(links).toEqual(['/clientes/7/show', '/clientes/7/edit']);
    expect(wrapper.find('a[href="/clientes/create"]').text()).toBe('Criar');
  });

  it('só mostra Deletar para o cliente que a API diz que pode ser deletado', async () => {
    const api = fakeApi();
    api.on('GET', '/clientes?page=1', {
      body: paginaDeClientes([clienteSpFree, clienteMg]),
    });

    const wrapper = await abreLista();

    const [spFree, mg] = wrapper.findAll('tbody tr');
    // cliente de São Paulo com plano Free: pode_deletar = false
    expect(spFree!.find('.btn-danger').exists()).toBe(false);
    expect(mg!.find('.btn-danger').text()).toBe('Deletar');
  });

  it('paginação: um botão por página, destaca a atual e busca a página clicada', async () => {
    const api = fakeApi();
    api.on('GET', '/clientes?page=1', {
      body: paginaDeClientes([clienteSpFree], 2),
    });
    api.on('GET', '/clientes?page=2', {
      body: paginaDeClientes([clienteMg], 2),
    });
    const wrapper = await abreLista();
    const paginas = () => wrapper.findAll('span.btn:not(.btn-danger)');
    expect(paginas().map(p => p.text())).toEqual(['1', '2']);
    expect(paginas()[0]!.classes()).toContain('btn-primary');
    expect(paginas()[1]!.classes()).not.toContain('btn-primary');

    await paginas()[1]!.trigger('click');
    await flushPromises();

    expect(api.callsTo('GET', '/clientes?page=2')).toHaveLength(1);
    expect(wrapper.find('tbody tr td:nth-child(2)').text()).toBe('Laurice Liger');
    expect(paginas()[1]!.classes()).toContain('btn-primary');
    expect(paginas()[0]!.classes()).not.toContain('btn-primary');
  });

  it('deletar pede confirmação e, confirmando, deleta, recarrega e avisa', async () => {
    const api = fakeApi();
    api.on('GET', '/clientes?page=1', {
      body: paginaDeClientes([clienteSpFree, clienteMg]),
    });
    api.on('DELETE', '/clientes/7', { status: 204 });
    const wrapper = await abreLista();
    api.on('GET', '/clientes?page=1', {
      body: paginaDeClientes([clienteSpFree]),
    });

    await wrapper.find('.btn-danger').trigger('click');
    await flushPromises();

    expect(vi.mocked(Swal.fire).mock.calls[0]![0]).toMatchObject({
      title: 'Tem certeza ?',
      text: 'Você está preste a deletar um cliente',
      showCancelButton: true,
    });
    expect(api.callsTo('DELETE', '/clientes/7')).toHaveLength(1);
    expect(wrapper.findAll('tbody tr')).toHaveLength(1);
    expect(Swal.fire).toHaveBeenLastCalledWith('Sucesso !', 'O cliente foi deletado com sucesso !', 'success');
  });

  it('deletar: se o usuário cancelar, nada é chamado na API', async () => {
    const api = fakeApi();
    api.on('GET', '/clientes?page=1', { body: paginaDeClientes([clienteMg]) });
    const wrapper = await abreLista();
    vi.mocked(Swal.fire).mockResolvedValueOnce({ isConfirmed: false } as never);

    await wrapper.find('.btn-danger').trigger('click');
    await flushPromises();

    expect(api.calls.filter(c => c.method === 'DELETE')).toHaveLength(0);
    expect(Swal.fire).toHaveBeenCalledTimes(1);
    expect(wrapper.findAll('tbody tr')).toHaveLength(1);
  });

  it('deletar recusado pela API (SP + plano Free): mostra o motivo e mantém o cliente', async () => {
    const api = fakeApi();
    const motivo = 'Impossível deletar um cliente de plano Free do estado de São Paulo';
    api.on('GET', '/clientes?page=1', {
      body: paginaDeClientes([{ ...clienteSpFree, pode_deletar: true }]),
    });
    api.on('DELETE', '/clientes/1', { status: 403, body: { errors: [motivo] } });
    const wrapper = await abreLista();

    await wrapper.find('.btn-danger').trigger('click');
    await flushPromises();

    expect(Swal.fire).toHaveBeenLastCalledWith('Erro 403', motivo, 'error');
    expect(wrapper.findAll('tbody tr')).toHaveLength(1);
  });

  it('deletar o último cliente da última página volta para a página anterior', async () => {
    const api = fakeApi();
    api.on('GET', '/clientes?page=1', {
      body: paginaDeClientes([clienteSpFree], 2),
    });
    api.on('GET', '/clientes?page=2', {
      body: paginaDeClientes([clienteMg], 2),
    });
    api.on('DELETE', '/clientes/7', { status: 204 });
    const wrapper = await abreLista();
    await wrapper.findAll('span.btn')[1]!.trigger('click');
    await flushPromises();
    // depois de deletar, a página 2 não existe mais
    api.on('GET', '/clientes?page=2', { body: paginaDeClientes([], 1) });
    api.on('GET', '/clientes?page=1', {
      body: paginaDeClientes([clienteSpFree], 1),
    });

    await wrapper.find('.btn-danger').trigger('click');
    await flushPromises();

    const linhas = wrapper.findAll('tbody tr');
    expect(linhas).toHaveLength(1);
    expect(linhas[0]!.text()).toContain('Claudianus Boast');
    const paginas = wrapper.findAll('span.btn');
    expect(paginas.map(p => p.text())).toEqual(['1']);
    expect(paginas[0]!.classes()).toContain('btn-primary');
  });

  it('lista vazia: tabela sem linhas e só a página 1', async () => {
    const api = fakeApi();
    api.on('GET', '/clientes?page=1', { body: paginaDeClientes([]) });

    const wrapper = await abreLista();

    expect(wrapper.findAll('tbody tr')).toHaveLength(0);
    expect(wrapper.findAll('span.btn').map(p => p.text())).toEqual(['1']);
  });

  it('falha ao carregar a lista: mostra o erro da API', async () => {
    const api = fakeApi();
    api.on('GET', '/clientes?page=1', {
      status: 401,
      body: { error: 'Unauthenticated.' },
    });

    const wrapper = await abreLista();

    expect(Swal.fire).toHaveBeenCalledExactlyOnceWith('Erro 401', 'Unauthenticated.', 'error');
    expect(wrapper.findAll('tbody tr')).toHaveLength(0);
  });

  it('pelo teclado: Enter e Espaço trocam de página, e a página atual é anunciada', async () => {
    const api = fakeApi();
    api.on('GET', '/clientes?page=1', { body: paginaDeClientes([clienteMg], 2) });
    api.on('GET', '/clientes?page=2', { body: paginaDeClientes([clienteSpFree], 2) });
    const wrapper = await abreLista();
    const pagina = (n: number) => wrapper.find(`[aria-label="Página ${n}"]`);
    expect(pagina(1).attributes()).toMatchObject({ role: 'button', tabindex: '0', 'aria-current': 'page' });
    expect(pagina(2).attributes('aria-current')).toBeUndefined();

    await pagina(2).trigger('keydown.enter');
    await flushPromises();
    expect(pagina(2).attributes('aria-current')).toBe('page');

    await pagina(1).trigger('keydown.space');
    await flushPromises();
    expect(pagina(1).attributes('aria-current')).toBe('page');
  });

  it.each(['keydown.enter', 'keydown.space'])('pelo teclado: %s em Deletar também pede confirmação', async tecla => {
    const api = fakeApi();
    api.on('GET', '/clientes?page=1', { body: paginaDeClientes([clienteMg]) });
    const wrapper = await abreLista();
    vi.mocked(Swal.fire).mockResolvedValueOnce({ isConfirmed: false } as never);

    await wrapper.find('.btn-danger').trigger(tecla);
    await flushPromises();

    expect(Swal.fire).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ title: 'Tem certeza ?' }));
    expect(api.calls.filter(c => c.method === 'DELETE')).toHaveLength(0);
  });
});
