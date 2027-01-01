import { describe, expect, it } from 'vitest';
import { mountSuspended } from '@nuxt/test-utils/runtime';
import { flushPromises } from '@vue/test-utils';
import Multiselect from 'vue-multiselect';
import Swal from 'sweetalert2';
import { fakeApi } from './helpers/fakeApi';
import { clientMg, plans } from './helpers/fixtures';
import { logIn } from './helpers/session';
import Show from '~/pages/clients/[id]/show.vue';

async function openClient() {
  logIn();
  const wrapper = await mountSuspended(Show, { route: '/clients/7/show' });
  await flushPromises();
  return wrapper;
}

describe('show client', () => {
  it('shows the data of the client in the route, all read only', async () => {
    const api = fakeApi();
    api.on('GET', '/clients/7', { body: { data: clientMg } });
    api.on('GET', '/plans', { body: { data: plans } });

    const wrapper = await openClient();

    expect(api.callsTo('GET', '/clients/7')).toHaveLength(1);
    const fields = wrapper.findAll<HTMLInputElement>('input.form-control');
    expect(Object.fromEntries(fields.map(c => [c.element.id, c.element.value]))).toEqual({
      name: 'Laurice Liger',
      email: 'lliger0@php.net',
      phone: '(35) 971740954',
      state: 'Minas Gerais',
      city: 'Areado',
      birth_date: '1992-10-25',
    });
    expect(fields.every(c => c.element.disabled)).toBe(true);
    const multiselect = wrapper.findComponent(Multiselect);
    expect(multiselect.props('disabled')).toBe(true);
    expect(wrapper.findAll('.multiselect__tag').map(tag => tag.text())).toEqual(['Basic', 'Plus']);
    expect(wrapper.find('a[href="/clients"]').text()).toBe('Voltar');
    expect(wrapper.find('button[type=submit]').exists()).toBe(false);
  });

  it('client that does not exist: shows the API error and no field', async () => {
    const api = fakeApi();
    api.on('GET', '/clients/7', {
      status: 404,
      body: { error: 'No query results for model [App\\Models\\Client] 7' },
    });
    api.on('GET', '/plans', { body: { data: plans } });

    const wrapper = await openClient();

    expect(Swal.fire).toHaveBeenCalledExactlyOnceWith(
      'Erro 404',
      'No query results for model [App\\Models\\Client] 7',
      'error'
    );
    expect(wrapper.find('#name').exists()).toBe(false);
  });

  it('failure to load the plans: shows the API error', async () => {
    const api = fakeApi();
    api.on('GET', '/clients/7', { body: { data: clientMg } });
    api.on('GET', '/plans', {
      status: 401,
      body: { error: 'Unauthenticated.' },
    });

    await openClient();

    expect(Swal.fire).toHaveBeenCalledExactlyOnceWith('Erro 401', 'Unauthenticated.', 'error');
  });
});
