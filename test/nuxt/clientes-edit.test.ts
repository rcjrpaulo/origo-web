import { describe, expect, it } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import { flushPromises } from '@vue/test-utils'
import Multiselect from 'vue-multiselect'
import Swal from 'sweetalert2'
import { fakeApi, IBGE } from './helpers/fakeApi'
import {
  cidadesMG,
  cidadesSP,
  clienteMg,
  estados,
  planos,
} from './helpers/dados'
import { caminhoAtual, esperaRota } from './helpers/rota'
import { entrar } from './helpers/sessao'
import Edit from '~/pages/clientes/[id]/edit.vue'

/** `GET /clientes/:id` devolve o cliente sem `pode_deletar` (ClienteResource) */
const { pode_deletar: _, ...clienteDaApi } = clienteMg

function apiPronta() {
  const api = fakeApi()
  api.on('GET', '/clientes/7', { body: { data: clienteDaApi } })
  api.on('GET', '/planos', { body: { data: planos } })
  api.on('GET', `${IBGE}/estados`, { body: estados })
  api.on('GET', `${IBGE}/estados/35/municipios`, { body: cidadesSP })
  api.on('GET', `${IBGE}/estados/31/municipios`, { body: cidadesMG })
  return api
}

async function abreEdicao() {
  entrar()
  const wrapper = await mountSuspended(Edit, { route: '/clientes/7/edit' })
  await flushPromises()
  return wrapper
}

type Edicao = Awaited<ReturnType<typeof abreEdicao>>

const valor = (wrapper: Edicao, seletor: string) =>
  wrapper.find<HTMLInputElement | HTMLSelectElement>(seletor).element.value

describe('editar cliente', () => {
  it('carrega o cliente da rota e já seleciona o estado e a cidade dele', async () => {
    const api = apiPronta()

    const wrapper = await abreEdicao()

    expect(api.callsTo('GET', '/clientes/7')).toHaveLength(1)
    expect(valor(wrapper, '#nome')).toBe('Laurice Liger')
    expect(valor(wrapper, '#email')).toBe('lliger0@php.net')
    expect(valor(wrapper, '#telefone')).toBe('(35) 971740954')
    expect(valor(wrapper, '#data_de_nascimento')).toBe('1992-10-25')
    // estado gravado ("Minas Gerais") vira o id 31 do IBGE e carrega as cidades
    expect(valor(wrapper, '#estado')).toBe('31')
    expect(wrapper.findAll('#cidade option').map((o) => o.text())).toEqual([
      'Areado',
      'Belo Horizonte',
    ])
    expect(valor(wrapper, '#cidade')).toBe('Areado')
    const multiselect = wrapper.findComponent(Multiselect)
    expect(multiselect.props('options')).toEqual(planos)
    expect(multiselect.props('modelValue')).toEqual(clienteMg.planos)
  })

  it('salva com PUT (nome do estado, ids dos planos), avisa e volta para a lista', async () => {
    const api = apiPronta()
    api.on('PUT', '/clientes/7', { body: { id: 7 } })
    const wrapper = await abreEdicao()

    await wrapper.find('#nome').setValue('Laurice Editada')
    await wrapper.find('#email').setValue('laurice@teste.com')
    await wrapper.find('#telefone').setValue('35911112222')
    await wrapper.find('#data_de_nascimento').setValue('1990-01-31')
    await wrapper.find('#estado').setValue('35')
    await flushPromises()
    await wrapper.find('#cidade').setValue('Limeira')
    await wrapper.findComponent(Multiselect).setValue([planos[0]])
    await wrapper.find('form').trigger('submit')
    await flushPromises()

    expect(api.callsTo('PUT', '/clientes/7')[0]!.body).toEqual({
      id: 7,
      nome: 'Laurice Editada',
      email: 'laurice@teste.com',
      telefone: '(35) 911112222',
      estado: 'São Paulo',
      cidade: 'Limeira',
      data_de_nascimento: '1990-01-31',
      planos: [1],
    })
    expect(Swal.fire).toHaveBeenCalledExactlyOnceWith(
      'Sucesso !',
      'Cliente atualizado com sucesso !',
      'success',
    )
    await esperaRota('/clientes')
  })

  it('tirar todos os planos envia a lista vazia', async () => {
    const api = apiPronta()
    api.on('PUT', '/clientes/7', { body: { id: 7 } })
    const wrapper = await abreEdicao()

    await wrapper.findComponent(Multiselect).setValue([])
    await wrapper.find('form').trigger('submit')
    await flushPromises()

    expect(api.callsTo('PUT', '/clientes/7')[0]!.body).toMatchObject({
      estado: 'Minas Gerais',
      planos: [],
    })
    await esperaRota('/clientes')
  })

  it('estado do cliente fora da lista do IBGE: nada selecionado e o estado gravado é mantido ao salvar', async () => {
    const api = apiPronta()
    api.on('GET', '/clientes/7', {
      body: { data: { ...clienteDaApi, estado: 'Estado Antigo' } },
    })
    api.on('PUT', '/clientes/7', { body: { id: 7 } })
    const wrapper = await abreEdicao()
    expect(
      wrapper.find<HTMLSelectElement>('#estado').element.selectedIndex,
    ).toBe(-1)
    expect(wrapper.findAll('#cidade option')).toHaveLength(0)
    expect(Swal.fire).not.toHaveBeenCalled()

    await wrapper.find('form').trigger('submit')
    await flushPromises()

    expect(api.callsTo('PUT', '/clientes/7')[0]!.body).toMatchObject({
      estado: 'Estado Antigo',
    })
  })

  it('erro da API ao salvar: mostra o erro e continua na edição', async () => {
    const api = apiPronta()
    api.on('PUT', '/clientes/7', {
      status: 422,
      body: { error: 'The email has already been taken. ' },
    })
    const wrapper = await abreEdicao()

    await wrapper.find('form').trigger('submit')
    await flushPromises()

    expect(Swal.fire).toHaveBeenCalledExactlyOnceWith(
      'Erro 422',
      'The email has already been taken. ',
      'error',
    )
    expect(caminhoAtual()).toBe('/clientes/7/edit')
  })

  it('cliente que não existe: mostra o erro, não mostra os campos e não salva nada', async () => {
    const api = apiPronta()
    api.on('GET', '/clientes/7', {
      status: 404,
      body: { error: 'No query results for model [App\\Models\\Cliente] 7' },
    })

    const wrapper = await abreEdicao()

    expect(Swal.fire).toHaveBeenCalledExactlyOnceWith(
      'Erro 404',
      'No query results for model [App\\Models\\Cliente] 7',
      'error',
    )
    expect(wrapper.find('#nome').exists()).toBe(false)
    expect(api.callsTo('GET', `${IBGE}/estados`)).toHaveLength(0)

    await wrapper.find('form').trigger('submit')
    await flushPromises()
    expect(api.calls.filter((c) => c.method === 'PUT')).toHaveLength(0)
  })

  it('todos os campos (menos planos) são obrigatórios e avisam quando faltam', async () => {
    apiPronta()
    const wrapper = await abreEdicao()
    const campos = [
      ['#nome', 'Nome obrigatório !'],
      ['#email', 'Email obrigatório !'],
      ['#telefone', 'Telefone obrigatório !'],
      ['#estado', 'Estado obrigatória !'],
      ['#cidade', 'Cidade obrigatória !'],
      ['#data_de_nascimento', 'Data de Nascimento obrigatória !'],
    ] as const

    for (const [seletor, mensagem] of campos) {
      const campo = wrapper.find(seletor)
      expect(campo.attributes('required')).toBeDefined()

      await campo.trigger('invalid')
      expect(Swal.fire).toHaveBeenLastCalledWith('Erro', mensagem, 'error')
    }
    expect(wrapper.findComponent(Multiselect).props('required')).toBe(false)
  })

  it('o telefone recebe a máscara (##) #########', async () => {
    apiPronta()
    const wrapper = await abreEdicao()
    const telefone = wrapper.find<HTMLInputElement>('#telefone')

    await telefone.setValue('31912345678999')

    expect(telefone.element.value).toBe('(31) 912345678')
  })

  it('falha ao carregar os planos: mostra o erro da API', async () => {
    const api = apiPronta()
    api.on('GET', '/planos', {
      status: 401,
      body: { error: 'Unauthenticated.' },
    })

    await abreEdicao()

    expect(Swal.fire).toHaveBeenCalledExactlyOnceWith(
      'Erro 401',
      'Unauthenticated.',
      'error',
    )
  })

  it('falha ao carregar os estados do IBGE: mostra um alerta e não busca cidades', async () => {
    const api = apiPronta()
    api.on('GET', `${IBGE}/estados`, { status: 404 })

    const wrapper = await abreEdicao()

    expect(Swal.fire).toHaveBeenCalledExactlyOnceWith(
      'Erro !',
      expect.stringContaining('/localidades/estados'),
      'error',
    )
    expect(wrapper.findAll('#estado option')).toHaveLength(0)
    expect(api.calls.filter((c) => c.url.includes('municipios'))).toHaveLength(
      0,
    )
  })

  it('falha ao carregar as cidades do IBGE: mostra um alerta de erro', async () => {
    const api = apiPronta()
    api.on('GET', `${IBGE}/estados/31/municipios`, { status: 404 })

    const wrapper = await abreEdicao()

    expect(Swal.fire).toHaveBeenCalledExactlyOnceWith(
      'Erro !',
      expect.stringContaining('/estados/31/municipios'),
      'error',
    )
    expect(wrapper.findAll('#cidade option')).toHaveLength(0)
  })
})
