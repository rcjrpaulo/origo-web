import { describe, expect, it } from 'vitest';
import { mountSuspended } from '@nuxt/test-utils/runtime';
import { flushPromises } from '@vue/test-utils';
import Multiselect from 'vue-multiselect';
import Swal from 'sweetalert2';
import { fakeApi, IBGE } from './helpers/fakeApi';
import { citiesMg, citiesSp, clientMg, states, plans } from './helpers/fixtures';
import { currentPath, waitForRoute } from './helpers/route';
import { logIn } from './helpers/session';
import Edit from '~/pages/clients/[id]/edit.vue';

/** `GET /clients/:id` returns the client without `can_delete` (ClientResource) */
const { can_delete: _, ...clientFromApi } = clientMg;

function readyApi() {
  const api = fakeApi();
  api.on('GET', '/clients/7', { body: { data: clientFromApi } });
  api.on('GET', '/plans', { body: { data: plans } });
  api.on('GET', `${IBGE}/estados`, { body: states });
  api.on('GET', `${IBGE}/estados/35/municipios`, { body: citiesSp });
  api.on('GET', `${IBGE}/estados/31/municipios`, { body: citiesMg });
  return api;
}

async function openEdit() {
  logIn();
  const wrapper = await mountSuspended(Edit, { route: '/clients/7/edit' });
  await flushPromises();
  return wrapper;
}

type EditWrapper = Awaited<ReturnType<typeof openEdit>>;

const valueOf = (wrapper: EditWrapper, selector: string) =>
  wrapper.find<HTMLInputElement | HTMLSelectElement>(selector).element.value;

describe('edit client', () => {
  it('loads the client in the route with its state and city already selected', async () => {
    const api = readyApi();

    const wrapper = await openEdit();

    expect(api.callsTo('GET', '/clients/7')).toHaveLength(1);
    expect(valueOf(wrapper, '#name')).toBe('Laurice Liger');
    expect(valueOf(wrapper, '#email')).toBe('lliger0@php.net');
    expect(valueOf(wrapper, '#phone')).toBe('(35) 971740954');
    expect(valueOf(wrapper, '#birth_date')).toBe('1992-10-25');
    // the stored state ("Minas Gerais") becomes IBGE id 31 and loads the cities
    expect(valueOf(wrapper, '#state')).toBe('31');
    expect(wrapper.findAll('#city option').map(o => o.text())).toEqual(['Areado', 'Belo Horizonte']);
    expect(valueOf(wrapper, '#city')).toBe('Areado');
    const multiselect = wrapper.findComponent(Multiselect);
    expect(multiselect.props('options')).toEqual(plans);
    expect(multiselect.props('modelValue')).toEqual(clientMg.plans);
  });

  it('saves with PUT (state name, plan ids), notifies and goes back to the list', async () => {
    const api = readyApi();
    api.on('PUT', '/clients/7', { body: { id: 7 } });
    const wrapper = await openEdit();

    await wrapper.find('#name').setValue('Laurice Edited');
    await wrapper.find('#email').setValue('laurice@test.com');
    await wrapper.find('#phone').setValue('35911112222');
    await wrapper.find('#birth_date').setValue('1990-01-31');
    await wrapper.find('#state').setValue('35');
    await flushPromises();
    await wrapper.find('#city').setValue('Limeira');
    await wrapper.findComponent(Multiselect).setValue([plans[0]]);
    await wrapper.find('form').trigger('submit');
    await flushPromises();

    expect(api.callsTo('PUT', '/clients/7')[0]!.body).toEqual({
      id: 7,
      name: 'Laurice Edited',
      email: 'laurice@test.com',
      phone: '(35) 911112222',
      state: 'São Paulo',
      city: 'Limeira',
      birth_date: '1990-01-31',
      plans: [1],
    });
    expect(Swal.fire).toHaveBeenCalledExactlyOnceWith('Sucesso !', 'Cliente atualizado com sucesso !', 'success');
    await waitForRoute('/clients');
  });

  it('removing every plan sends an empty list', async () => {
    const api = readyApi();
    api.on('PUT', '/clients/7', { body: { id: 7 } });
    const wrapper = await openEdit();

    await wrapper.findComponent(Multiselect).setValue([]);
    await wrapper.find('form').trigger('submit');
    await flushPromises();

    expect(api.callsTo('PUT', '/clients/7')[0]!.body).toMatchObject({
      state: 'Minas Gerais',
      plans: [],
    });
    await waitForRoute('/clients');
  });

  it('client state missing from the IBGE list: nothing selected and the stored state is kept on save', async () => {
    const api = readyApi();
    api.on('GET', '/clients/7', {
      body: { data: { ...clientFromApi, state: 'Old State' } },
    });
    api.on('PUT', '/clients/7', { body: { id: 7 } });
    const wrapper = await openEdit();
    expect(wrapper.find<HTMLSelectElement>('#state').element.selectedIndex).toBe(-1);
    expect(wrapper.findAll('#city option')).toHaveLength(0);
    expect(Swal.fire).not.toHaveBeenCalled();

    await wrapper.find('form').trigger('submit');
    await flushPromises();

    expect(api.callsTo('PUT', '/clients/7')[0]!.body).toMatchObject({
      state: 'Old State',
    });
  });

  it('API error on save: shows the error and stays on the edit page', async () => {
    const api = readyApi();
    api.on('PUT', '/clients/7', {
      status: 422,
      body: { error: 'The email has already been taken. ' },
    });
    const wrapper = await openEdit();

    await wrapper.find('form').trigger('submit');
    await flushPromises();

    expect(Swal.fire).toHaveBeenCalledExactlyOnceWith('Erro 422', 'The email has already been taken. ', 'error');
    expect(currentPath()).toBe('/clients/7/edit');
  });

  it('client that does not exist: shows the error, does not show the fields and saves nothing', async () => {
    const api = readyApi();
    api.on('GET', '/clients/7', {
      status: 404,
      body: { error: 'No query results for model [App\\Models\\Client] 7' },
    });

    const wrapper = await openEdit();

    expect(Swal.fire).toHaveBeenCalledExactlyOnceWith(
      'Erro 404',
      'No query results for model [App\\Models\\Client] 7',
      'error'
    );
    expect(wrapper.find('#name').exists()).toBe(false);
    expect(api.callsTo('GET', `${IBGE}/estados`)).toHaveLength(0);

    await wrapper.find('form').trigger('submit');
    await flushPromises();
    expect(api.calls.filter(c => c.method === 'PUT')).toHaveLength(0);
  });

  it('every field (except plans) is required and warns when missing', async () => {
    readyApi();
    const wrapper = await openEdit();
    const fields = [
      ['#name', 'Nome obrigatório !'],
      ['#email', 'Email obrigatório !'],
      ['#phone', 'Telefone obrigatório !'],
      ['#state', 'Estado obrigatório !'],
      ['#city', 'Cidade obrigatória !'],
      ['#birth_date', 'Data de Nascimento obrigatória !'],
    ] as const;

    for (const [selector, message] of fields) {
      const field = wrapper.find(selector);
      expect(field.attributes('required')).toBeDefined();

      await field.trigger('invalid');
      expect(Swal.fire).toHaveBeenLastCalledWith('Erro', message, 'error');
    }
    expect(wrapper.findComponent(Multiselect).props('required')).toBe(false);
  });

  it('the phone gets the (##) ######### mask', async () => {
    readyApi();
    const wrapper = await openEdit();
    const phone = wrapper.find<HTMLInputElement>('#phone');

    await phone.setValue('31912345678999');

    expect(phone.element.value).toBe('(31) 912345678');
  });

  it('failure to load the plans: shows the API error', async () => {
    const api = readyApi();
    api.on('GET', '/plans', {
      status: 401,
      body: { error: 'Unauthenticated.' },
    });

    await openEdit();

    expect(Swal.fire).toHaveBeenCalledExactlyOnceWith('Erro 401', 'Unauthenticated.', 'error');
  });

  it('failure to load the states from IBGE: shows an alert and does not fetch cities', async () => {
    const api = readyApi();
    api.on('GET', `${IBGE}/estados`, { status: 404 });

    const wrapper = await openEdit();

    expect(Swal.fire).toHaveBeenCalledExactlyOnceWith(
      'Erro !',
      expect.stringContaining('/localidades/estados'),
      'error'
    );
    expect(wrapper.findAll('#state option')).toHaveLength(0);
    expect(api.calls.filter(c => c.url.includes('municipios'))).toHaveLength(0);
  });

  it('failure to load the cities from IBGE: shows an error alert', async () => {
    const api = readyApi();
    api.on('GET', `${IBGE}/estados/31/municipios`, { status: 404 });

    const wrapper = await openEdit();

    expect(Swal.fire).toHaveBeenCalledExactlyOnceWith(
      'Erro !',
      expect.stringContaining('/estados/31/municipios'),
      'error'
    );
    expect(wrapper.findAll('#city option')).toHaveLength(0);
  });
});
