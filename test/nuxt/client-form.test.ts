import { describe, expect, it } from 'vitest';
import { mountSuspended } from '@nuxt/test-utils/runtime';
import { flushPromises } from '@vue/test-utils';
import { fakeApi, IBGE } from './helpers/fakeApi';
import { citiesMg, citiesSp, clientMg, states, plans } from './helpers/fixtures';
import ClientForm from '~/components/ClientForm.vue';

async function openForm() {
  const api = fakeApi();
  api.on('GET', `${IBGE}/estados`, { body: states });
  api.on('GET', `${IBGE}/estados/31/municipios`, { body: citiesMg });
  api.on('GET', `${IBGE}/estados/35/municipios`, { body: citiesSp });
  const client = structuredClone(clientMg);
  const wrapper = await mountSuspended(ClientForm, { props: { client, plans, saveLabel: 'Salvar' } });
  await flushPromises();
  return { wrapper, client };
}

describe('client form', () => {
  it('emits what was typed in the save event, without changing the client it received', async () => {
    const { wrapper, client } = await openForm();

    await wrapper.find('#name').setValue('Another name');
    await wrapper.find('#state').setValue('35');
    await flushPromises();
    await wrapper.find('form').trigger('submit');

    expect(wrapper.emitted('save')).toHaveLength(1);
    expect(wrapper.emitted('save')![0]![0]).toMatchObject({ name: 'Another name', state: 'São Paulo' });
    expect(client).toEqual(clientMg);
  });

  it('changing the state changes the list of cities and leaves the city unselected', async () => {
    const { wrapper } = await openForm();

    await wrapper.find('#state').setValue('35');
    await flushPromises();

    expect(wrapper.findAll('#city option').map(o => o.text())).toEqual(['Araraquara', 'Limeira']);
    expect(wrapper.find<HTMLSelectElement>('#city').element.selectedIndex).toBe(-1);
  });

  it('the button text comes from the page', async () => {
    const { wrapper } = await openForm();

    expect(wrapper.find('button[type=submit]').text()).toBe('Salvar');
  });
});
