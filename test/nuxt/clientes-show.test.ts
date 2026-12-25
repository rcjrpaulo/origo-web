import { describe, expect, it } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import { flushPromises } from '@vue/test-utils'
import Multiselect from 'vue-multiselect'
import Swal from 'sweetalert2'
import { fakeApi } from './helpers/fakeApi'
import { clienteMg, planos } from './helpers/dados'
import { entrar } from './helpers/sessao'
import Show from '~/pages/clientes/[id]/show.vue'

async function abreCliente() {
  entrar()
  const wrapper = await mountSuspended(Show, { route: '/clientes/7/show' })
  await flushPromises()
  return wrapper
}

describe('ver cliente', () => {
  it('mostra os dados do cliente da rota, tudo só para leitura', async () => {
    const api = fakeApi()
    api.on('GET', '/clientes/7', { body: { data: clienteMg } })
    api.on('GET', '/planos', { body: { data: planos } })

    const wrapper = await abreCliente()

    expect(api.callsTo('GET', '/clientes/7')).toHaveLength(1)
    const campos = wrapper.findAll<HTMLInputElement>('input.form-control')
    expect(
      Object.fromEntries(campos.map((c) => [c.element.id, c.element.value])),
    ).toEqual({
      nome: 'Laurice Liger',
      email: 'lliger0@php.net',
      telefone: '(35) 971740954',
      estado: 'Minas Gerais',
      cidade: 'Areado',
      data_de_nascimento: '1992-10-25',
    })
    expect(campos.every((c) => c.element.disabled)).toBe(true)
    const multiselect = wrapper.findComponent(Multiselect)
    expect(multiselect.props('disabled')).toBe(true)
    expect(
      wrapper.findAll('.multiselect__tag').map((tag) => tag.text()),
    ).toEqual(['Basic', 'Plus'])
    expect(wrapper.find('a[href="/clientes"]').text()).toBe('Voltar')
    expect(wrapper.find('button[type=submit]').exists()).toBe(false)
  })

  it('cliente que não existe: mostra o erro da API e nenhum campo', async () => {
    const api = fakeApi()
    api.on('GET', '/clientes/7', {
      status: 404,
      body: { error: 'No query results for model [App\\Models\\Cliente] 7' },
    })
    api.on('GET', '/planos', { body: { data: planos } })

    const wrapper = await abreCliente()

    expect(Swal.fire).toHaveBeenCalledExactlyOnceWith(
      'Erro 404',
      'No query results for model [App\\Models\\Cliente] 7',
      'error',
    )
    expect(wrapper.find('#nome').exists()).toBe(false)
  })

  it('falha ao carregar os planos: mostra o erro da API', async () => {
    const api = fakeApi()
    api.on('GET', '/clientes/7', { body: { data: clienteMg } })
    api.on('GET', '/planos', {
      status: 401,
      body: { error: 'Unauthenticated.' },
    })

    await abreCliente()

    expect(Swal.fire).toHaveBeenCalledExactlyOnceWith(
      'Erro 401',
      'Unauthenticated.',
      'error',
    )
  })
})
