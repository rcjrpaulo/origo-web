import { describe, expect, it, vi } from 'vitest';
import { mountSuspended } from '@nuxt/test-utils/runtime';
import { flushPromises } from '@vue/test-utils';
import Swal from 'sweetalert2';
import { fakeApi } from './helpers/fakeApi';
import { clientMg, clientSpFree, clientsPage } from './helpers/fixtures';
import { logIn } from './helpers/session';
import Index from '~/pages/clients/index.vue';

async function openList() {
  logIn();
  const wrapper = await mountSuspended(Index, { route: '/clients' });
  await flushPromises();
  return wrapper;
}

describe('client list', () => {
  it('fetches page 1 and shows id, name and email with the show and edit links', async () => {
    const api = fakeApi();
    api.on('GET', '/clients?page=1', {
      body: clientsPage([clientSpFree, clientMg]),
    });

    const wrapper = await openList();

    const rows = wrapper.findAll('tbody tr');
    expect(rows).toHaveLength(2);
    const cells = rows[1]!.findAll('td').map(td => td.text());
    expect(cells.slice(0, 3)).toEqual(['7', 'Laurice Liger', 'lliger0@php.net']);
    const links = rows[1]!.findAll('a').map(a => a.attributes('href'));
    expect(links).toEqual(['/clients/7/show', '/clients/7/edit']);
    expect(wrapper.find('a[href="/clients/create"]').text()).toBe('Criar');
  });

  it('shows Deletar only for the client the API says can be deleted', async () => {
    const api = fakeApi();
    api.on('GET', '/clients?page=1', {
      body: clientsPage([clientSpFree, clientMg]),
    });

    const wrapper = await openList();

    const [spFree, mg] = wrapper.findAll('tbody tr');
    // client from São Paulo with the Free plan: can_delete = false
    expect(spFree!.find('.btn-danger').exists()).toBe(false);
    expect(mg!.find('.btn-danger').text()).toBe('Deletar');
  });

  it('pagination: one button per page, highlights the current one and fetches the clicked page', async () => {
    const api = fakeApi();
    api.on('GET', '/clients?page=1', {
      body: clientsPage([clientSpFree], 2),
    });
    api.on('GET', '/clients?page=2', {
      body: clientsPage([clientMg], 2),
    });
    const wrapper = await openList();
    const pageButtons = () => wrapper.findAll('span.btn:not(.btn-danger)');
    expect(pageButtons().map(p => p.text())).toEqual(['1', '2']);
    expect(pageButtons()[0]!.classes()).toContain('btn-primary');
    expect(pageButtons()[1]!.classes()).not.toContain('btn-primary');

    await pageButtons()[1]!.trigger('click');
    await flushPromises();

    expect(api.callsTo('GET', '/clients?page=2')).toHaveLength(1);
    expect(wrapper.find('tbody tr td:nth-child(2)').text()).toBe('Laurice Liger');
    expect(pageButtons()[1]!.classes()).toContain('btn-primary');
    expect(pageButtons()[0]!.classes()).not.toContain('btn-primary');
  });

  it('deleting asks for confirmation and, once confirmed, deletes, reloads and notifies', async () => {
    const api = fakeApi();
    api.on('GET', '/clients?page=1', {
      body: clientsPage([clientSpFree, clientMg]),
    });
    api.on('DELETE', '/clients/7', { status: 204 });
    const wrapper = await openList();
    api.on('GET', '/clients?page=1', {
      body: clientsPage([clientSpFree]),
    });

    await wrapper.find('.btn-danger').trigger('click');
    await flushPromises();

    expect(vi.mocked(Swal.fire).mock.calls[0]![0]).toMatchObject({
      title: 'Tem certeza ?',
      text: 'Você está prestes a deletar um cliente',
      showCancelButton: true,
    });
    expect(api.callsTo('DELETE', '/clients/7')).toHaveLength(1);
    expect(wrapper.findAll('tbody tr')).toHaveLength(1);
    expect(Swal.fire).toHaveBeenLastCalledWith('Sucesso !', 'O cliente foi deletado com sucesso !', 'success');
  });

  it('deleting: if the user cancels, nothing is called in the API', async () => {
    const api = fakeApi();
    api.on('GET', '/clients?page=1', { body: clientsPage([clientMg]) });
    const wrapper = await openList();
    vi.mocked(Swal.fire).mockResolvedValueOnce({ isConfirmed: false } as never);

    await wrapper.find('.btn-danger').trigger('click');
    await flushPromises();

    expect(api.calls.filter(c => c.method === 'DELETE')).toHaveLength(0);
    expect(Swal.fire).toHaveBeenCalledTimes(1);
    expect(wrapper.findAll('tbody tr')).toHaveLength(1);
  });

  it('delete refused by the API (SP + Free plan): shows the reason and keeps the client', async () => {
    const api = fakeApi();
    const reason = 'Impossível deletar um cliente de plano Free do estado de São Paulo';
    api.on('GET', '/clients?page=1', {
      body: clientsPage([{ ...clientSpFree, can_delete: true }]),
    });
    api.on('DELETE', '/clients/1', { status: 403, body: { errors: [reason] } });
    const wrapper = await openList();

    await wrapper.find('.btn-danger').trigger('click');
    await flushPromises();

    expect(Swal.fire).toHaveBeenLastCalledWith('Erro 403', reason, 'error');
    expect(wrapper.findAll('tbody tr')).toHaveLength(1);
  });

  it('deleting the last client of the last page goes back to the previous page', async () => {
    const api = fakeApi();
    api.on('GET', '/clients?page=1', {
      body: clientsPage([clientSpFree], 2),
    });
    api.on('GET', '/clients?page=2', {
      body: clientsPage([clientMg], 2),
    });
    api.on('DELETE', '/clients/7', { status: 204 });
    const wrapper = await openList();
    await wrapper.findAll('span.btn')[1]!.trigger('click');
    await flushPromises();
    // after the delete, page 2 no longer exists
    api.on('GET', '/clients?page=2', { body: clientsPage([], 1) });
    api.on('GET', '/clients?page=1', {
      body: clientsPage([clientSpFree], 1),
    });

    await wrapper.find('.btn-danger').trigger('click');
    await flushPromises();

    const rows = wrapper.findAll('tbody tr');
    expect(rows).toHaveLength(1);
    expect(rows[0]!.text()).toContain('Claudianus Boast');
    const pageButtons = wrapper.findAll('span.btn');
    expect(pageButtons.map(p => p.text())).toEqual(['1']);
    expect(pageButtons[0]!.classes()).toContain('btn-primary');
  });

  it('empty list: table without rows and only page 1', async () => {
    const api = fakeApi();
    api.on('GET', '/clients?page=1', { body: clientsPage([]) });

    const wrapper = await openList();

    expect(wrapper.findAll('tbody tr')).toHaveLength(0);
    expect(wrapper.findAll('span.btn').map(p => p.text())).toEqual(['1']);
  });

  it('failure to load the list: shows the API error', async () => {
    const api = fakeApi();
    api.on('GET', '/clients?page=1', {
      status: 401,
      body: { error: 'Unauthenticated.' },
    });

    const wrapper = await openList();

    expect(Swal.fire).toHaveBeenCalledExactlyOnceWith('Erro 401', 'Unauthenticated.', 'error');
    expect(wrapper.findAll('tbody tr')).toHaveLength(0);
  });

  it('by keyboard: Enter and Space change the page, and the current page is announced', async () => {
    const api = fakeApi();
    api.on('GET', '/clients?page=1', { body: clientsPage([clientMg], 2) });
    api.on('GET', '/clients?page=2', { body: clientsPage([clientSpFree], 2) });
    const wrapper = await openList();
    const pageButton = (n: number) => wrapper.find(`[aria-label="Página ${n}"]`);
    expect(pageButton(1).attributes()).toMatchObject({ role: 'button', tabindex: '0', 'aria-current': 'page' });
    expect(pageButton(2).attributes('aria-current')).toBeUndefined();

    await pageButton(2).trigger('keydown.enter');
    await flushPromises();
    expect(pageButton(2).attributes('aria-current')).toBe('page');

    await pageButton(1).trigger('keydown.space');
    await flushPromises();
    expect(pageButton(1).attributes('aria-current')).toBe('page');
  });

  it.each(['keydown.enter', 'keydown.space'])('by keyboard: %s on Deletar also asks for confirmation', async key => {
    const api = fakeApi();
    api.on('GET', '/clients?page=1', { body: clientsPage([clientMg]) });
    const wrapper = await openList();
    vi.mocked(Swal.fire).mockResolvedValueOnce({ isConfirmed: false } as never);

    await wrapper.find('.btn-danger').trigger(key);
    await flushPromises();

    expect(Swal.fire).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ title: 'Tem certeza ?' }));
    expect(api.calls.filter(c => c.method === 'DELETE')).toHaveLength(0);
  });
});
