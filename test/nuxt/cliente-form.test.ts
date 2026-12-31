import { describe, expect, it } from 'vitest';
import { mountSuspended } from '@nuxt/test-utils/runtime';
import { flushPromises } from '@vue/test-utils';
import { fakeApi, IBGE } from './helpers/fakeApi';
import { cidadesMG, cidadesSP, clienteMg, estados, planos } from './helpers/dados';
import ClienteForm from '~/components/ClienteForm.vue';

async function abreFormulario() {
  const api = fakeApi();
  api.on('GET', `${IBGE}/estados`, { body: estados });
  api.on('GET', `${IBGE}/estados/31/municipios`, { body: cidadesMG });
  api.on('GET', `${IBGE}/estados/35/municipios`, { body: cidadesSP });
  const cliente = structuredClone(clienteMg);
  const wrapper = await mountSuspended(ClienteForm, { props: { cliente, planos, rotuloSalvar: 'Salvar' } });
  await flushPromises();
  return { wrapper, cliente };
}

describe('formulário de cliente', () => {
  it('devolve o que foi digitado no evento salvar, sem alterar o cliente recebido', async () => {
    const { wrapper, cliente } = await abreFormulario();

    await wrapper.find('#nome').setValue('Outro nome');
    await wrapper.find('#estado').setValue('35');
    await flushPromises();
    await wrapper.find('form').trigger('submit');

    expect(wrapper.emitted('salvar')).toHaveLength(1);
    expect(wrapper.emitted('salvar')![0]![0]).toMatchObject({ nome: 'Outro nome', estado: 'São Paulo' });
    expect(cliente).toEqual(clienteMg);
  });

  it('trocar o estado troca a lista de cidades e deixa a cidade por escolher', async () => {
    const { wrapper } = await abreFormulario();

    await wrapper.find('#estado').setValue('35');
    await flushPromises();

    expect(wrapper.findAll('#cidade option').map(o => o.text())).toEqual(['Araraquara', 'Limeira']);
    expect(wrapper.find<HTMLSelectElement>('#cidade').element.selectedIndex).toBe(-1);
  });

  it('o texto do botão vem da página', async () => {
    const { wrapper } = await abreFormulario();

    expect(wrapper.find('button[type=submit]').text()).toBe('Salvar');
  });
});
