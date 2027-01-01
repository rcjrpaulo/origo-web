import { describe, expect, it } from 'vitest';
import { mountSuspended } from '@nuxt/test-utils/runtime';
import { flushPromises } from '@vue/test-utils';
import Multiselect from 'vue-multiselect';
import Swal from 'sweetalert2';
import { fakeApi, IBGE } from './helpers/fakeApi';
import { citiesMg, citiesSp, states, plans } from './helpers/fixtures';
import { currentPath, waitForRoute } from './helpers/route';
import { logIn } from './helpers/session';
import Create from '~/pages/clients/create.vue';

function readyApi() {
  const api = fakeApi();
  api.on('GET', '/plans', { body: { data: plans } });
  api.on('GET', `${IBGE}/estados`, { body: states });
  api.on('GET', `${IBGE}/estados/35/municipios`, { body: citiesSp });
  api.on('GET', `${IBGE}/estados/31/municipios`, { body: citiesMg });
  return api;
}

async function openForm() {
  logIn();
  const wrapper = await mountSuspended(Create, { route: '/clients/create' });
  await flushPromises();
  return wrapper;
}

type ClientFormWrapper = Awaited<ReturnType<typeof openForm>>;

async function fillForm(wrapper: ClientFormWrapper) {
  await wrapper.find('#name').setValue('Maria Test');
  await wrapper.find('#email').setValue('maria@test.com');
  await wrapper.find('#phone').setValue('19987654321');
  await wrapper.find('#state').setValue('35');
  await flushPromises();
  await wrapper.find('#city').setValue('Limeira');
  await wrapper.find('#birth_date').setValue('1991-02-03');
}

const texts = (wrapper: ClientFormWrapper, selector: string) => wrapper.findAll(selector).map(el => el.text());

describe('create client', () => {
  it('on opening, loads the plans from the API and the states from IBGE', async () => {
    const api = readyApi();

    const wrapper = await openForm();

    expect(api.callsTo('GET', '/plans')).toHaveLength(1);
    expect(texts(wrapper, '#state option')).toEqual(['Minas Gerais', 'São Paulo']);
    expect(wrapper.findComponent(Multiselect).props('options')).toEqual(plans);
    expect(wrapper.findAll('#city option')).toHaveLength(0);
  });

  it('choosing the state loads the cities of that state', async () => {
    readyApi();
    const wrapper = await openForm();

    await wrapper.find('#state').setValue('35');
    await flushPromises();
    expect(texts(wrapper, '#city option')).toEqual(['Araraquara', 'Limeira']);

    await wrapper.find('#state').setValue('31');
    await flushPromises();
    expect(texts(wrapper, '#city option')).toEqual(['Areado', 'Belo Horizonte']);
  });

  it('the phone gets the (##) ######### mask', async () => {
    readyApi();
    const wrapper = await openForm();
    const phone = wrapper.find<HTMLInputElement>('#phone');

    await phone.setValue('19987654321999');

    expect(phone.element.value).toBe('(19) 987654321');
  });

  it('sends the client with the state name and the plan ids, notifies and goes back to the list', async () => {
    const api = readyApi();
    api.on('POST', '/clients', { body: { id: 19 } });
    const wrapper = await openForm();
    await fillForm(wrapper);
    await wrapper.findComponent(Multiselect).setValue([plans[1], plans[2]]);

    await wrapper.find('form').trigger('submit');
    await flushPromises();

    expect(api.callsTo('POST', '/clients')[0]!.body).toEqual({
      name: 'Maria Test',
      email: 'maria@test.com',
      phone: '(19) 987654321',
      state: 'São Paulo',
      city: 'Limeira',
      birth_date: '1991-02-03',
      plans: [2, 3],
    });
    expect(Swal.fire).toHaveBeenCalledExactlyOnceWith('Sucesso !', 'Cliente criado com sucesso !', 'success');
    await waitForRoute('/clients');
  });

  it('plans are optional: with no plan it sends an empty list', async () => {
    const api = readyApi();
    api.on('POST', '/clients', { body: { id: 19 } });
    const wrapper = await openForm();
    await fillForm(wrapper);

    await wrapper.find('form').trigger('submit');
    await flushPromises();

    expect(api.callsTo('POST', '/clients')[0]!.body).toMatchObject({
      plans: [],
    });
    await waitForRoute('/clients');
  });

  it('API error on create (repeated email): shows the error and stays on the form', async () => {
    const api = readyApi();
    api.on('POST', '/clients', {
      status: 422,
      body: { error: 'The email has already been taken. ' },
    });
    const wrapper = await openForm();
    await fillForm(wrapper);

    await wrapper.find('form').trigger('submit');
    await flushPromises();

    expect(Swal.fire).toHaveBeenCalledExactlyOnceWith('Erro 422', 'The email has already been taken. ', 'error');
    expect(currentPath()).toBe('/clients/create');
    expect(wrapper.find<HTMLInputElement>('#name').element.value).toBe('Maria Test');
  });

  it('without a chosen state it goes empty and the API is the one that refuses', async () => {
    const api = readyApi();
    api.on('POST', '/clients', {
      status: 422,
      body: { error: 'The estado field is required. ' },
    });
    const wrapper = await openForm();
    await wrapper.find('#name').setValue('Maria Test');

    await wrapper.find('form').trigger('submit');
    await flushPromises();

    expect(api.callsTo('POST', '/clients')[0]!.body).toMatchObject({
      name: 'Maria Test',
      state: '',
    });
    expect(Swal.fire).toHaveBeenCalledExactlyOnceWith('Erro 422', 'The estado field is required. ', 'error');
  });

  it('every field (except plans) is required and warns when missing', async () => {
    readyApi();
    const wrapper = await openForm();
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

  it('failure to load the plans: shows the API error', async () => {
    const api = readyApi();
    api.on('GET', '/plans', {
      status: 401,
      body: { error: 'Unauthenticated.' },
    });

    await openForm();

    expect(Swal.fire).toHaveBeenCalledExactlyOnceWith('Erro 401', 'Unauthenticated.', 'error');
  });

  it('failure to load the states from IBGE: shows an error alert', async () => {
    const api = readyApi();
    api.on('GET', `${IBGE}/estados`, { status: 404 });

    const wrapper = await openForm();

    expect(Swal.fire).toHaveBeenCalledExactlyOnceWith(
      'Erro !',
      expect.stringContaining('/localidades/estados'),
      'error'
    );
    expect(wrapper.findAll('#state option')).toHaveLength(0);
  });

  it('failure to load the cities from IBGE: shows an error alert', async () => {
    const api = readyApi();
    api.on('GET', `${IBGE}/estados/35/municipios`, { status: 404 });
    const wrapper = await openForm();

    await wrapper.find('#state').setValue('35');
    await flushPromises();

    expect(Swal.fire).toHaveBeenCalledExactlyOnceWith(
      'Erro !',
      expect.stringContaining('/estados/35/municipios'),
      'error'
    );
    expect(wrapper.findAll('#city option')).toHaveLength(0);
  });
});
