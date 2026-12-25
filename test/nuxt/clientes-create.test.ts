import { describe, expect, it } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import { flushPromises } from '@vue/test-utils'
import Multiselect from 'vue-multiselect'
import Swal from 'sweetalert2'
import { fakeApi, IBGE } from './helpers/fakeApi'
import { cidadesMG, cidadesSP, estados, planos } from './helpers/dados'
import { caminhoAtual, esperaRota } from './helpers/rota'
import { entrar } from './helpers/sessao'
import Create from '~/pages/clientes/create.vue'

function apiPronta() {
  const api = fakeApi()
  api.on('GET', '/planos', { body: { data: planos } })
  api.on('GET', `${IBGE}/estados`, { body: estados })
  api.on('GET', `${IBGE}/estados/35/municipios`, { body: cidadesSP })
  api.on('GET', `${IBGE}/estados/31/municipios`, { body: cidadesMG })
  return api
}

async function abreFormulario() {
  entrar()
  const wrapper = await mountSuspended(Create, { route: '/clientes/create' })
  await flushPromises()
  return wrapper
}

type Formulario = Awaited<ReturnType<typeof abreFormulario>>

async function preenche(wrapper: Formulario) {
  await wrapper.find('#nome').setValue('Maria Teste')
  await wrapper.find('#email').setValue('maria@teste.com')
  await wrapper.find('#telefone').setValue('19987654321')
  await wrapper.find('#estado').setValue('35')
  await flushPromises()
  await wrapper.find('#cidade').setValue('Limeira')
  await wrapper.find('#data_de_nascimento').setValue('1991-02-03')
}

const textos = (wrapper: Formulario, seletor: string) =>
  wrapper.findAll(seletor).map((el) => el.text())

describe('criar cliente', () => {
  it('ao abrir, carrega os planos da API e os estados do IBGE', async () => {
    const api = apiPronta()

    const wrapper = await abreFormulario()

    expect(api.callsTo('GET', '/planos')).toHaveLength(1)
    expect(textos(wrapper, '#estado option')).toEqual([
      'Minas Gerais',
      'São Paulo',
    ])
    expect(wrapper.findComponent(Multiselect).props('options')).toEqual(planos)
    expect(wrapper.findAll('#cidade option')).toHaveLength(0)
  })

  it('escolher o estado carrega as cidades daquele estado', async () => {
    apiPronta()
    const wrapper = await abreFormulario()

    await wrapper.find('#estado').setValue('35')
    await flushPromises()
    expect(textos(wrapper, '#cidade option')).toEqual(['Araraquara', 'Limeira'])

    await wrapper.find('#estado').setValue('31')
    await flushPromises()
    expect(textos(wrapper, '#cidade option')).toEqual([
      'Areado',
      'Belo Horizonte',
    ])
  })

  it('o telefone recebe a máscara (##) #########', async () => {
    apiPronta()
    const wrapper = await abreFormulario()
    const telefone = wrapper.find<HTMLInputElement>('#telefone')

    await telefone.setValue('19987654321999')

    expect(telefone.element.value).toBe('(19) 987654321')
  })

  it('envia o cliente com o nome do estado e os ids dos planos, avisa e volta para a lista', async () => {
    const api = apiPronta()
    api.on('POST', '/clientes', { body: { id: 19 } })
    const wrapper = await abreFormulario()
    await preenche(wrapper)
    await wrapper.findComponent(Multiselect).setValue([planos[1], planos[2]])

    await wrapper.find('form').trigger('submit')
    await flushPromises()

    expect(api.callsTo('POST', '/clientes')[0]!.body).toEqual({
      nome: 'Maria Teste',
      email: 'maria@teste.com',
      telefone: '(19) 987654321',
      estado: 'São Paulo',
      cidade: 'Limeira',
      data_de_nascimento: '1991-02-03',
      planos: [2, 3],
    })
    expect(Swal.fire).toHaveBeenCalledExactlyOnceWith(
      'Sucesso !',
      'Cliente criado com sucesso !',
      'success',
    )
    await esperaRota('/clientes')
  })

  it('planos são opcionais: sem nenhum plano envia a lista vazia', async () => {
    const api = apiPronta()
    api.on('POST', '/clientes', { body: { id: 19 } })
    const wrapper = await abreFormulario()
    await preenche(wrapper)

    await wrapper.find('form').trigger('submit')
    await flushPromises()

    expect(api.callsTo('POST', '/clientes')[0]!.body).toMatchObject({
      planos: [],
    })
    await esperaRota('/clientes')
  })

  it('erro da API ao criar (email repetido): mostra o erro e continua no formulário', async () => {
    const api = apiPronta()
    api.on('POST', '/clientes', {
      status: 422,
      body: { error: 'The email has already been taken. ' },
    })
    const wrapper = await abreFormulario()
    await preenche(wrapper)

    await wrapper.find('form').trigger('submit')
    await flushPromises()

    expect(Swal.fire).toHaveBeenCalledExactlyOnceWith(
      'Erro 422',
      'The email has already been taken. ',
      'error',
    )
    expect(caminhoAtual()).toBe('/clientes/create')
    expect(wrapper.find<HTMLInputElement>('#nome').element.value).toBe(
      'Maria Teste',
    )
  })

  it('sem estado escolhido o estado vai vazio e quem recusa é a API', async () => {
    const api = apiPronta()
    api.on('POST', '/clientes', {
      status: 422,
      body: { error: 'The estado field is required. ' },
    })
    const wrapper = await abreFormulario()
    await wrapper.find('#nome').setValue('Maria Teste')

    await wrapper.find('form').trigger('submit')
    await flushPromises()

    expect(api.callsTo('POST', '/clientes')[0]!.body).toMatchObject({
      nome: 'Maria Teste',
      estado: '',
    })
    expect(Swal.fire).toHaveBeenCalledExactlyOnceWith(
      'Erro 422',
      'The estado field is required. ',
      'error',
    )
  })

  it('todos os campos (menos planos) são obrigatórios e avisam quando faltam', async () => {
    apiPronta()
    const wrapper = await abreFormulario()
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

  it('falha ao carregar os planos: mostra o erro da API', async () => {
    const api = apiPronta()
    api.on('GET', '/planos', {
      status: 401,
      body: { error: 'Unauthenticated.' },
    })

    await abreFormulario()

    expect(Swal.fire).toHaveBeenCalledExactlyOnceWith(
      'Erro 401',
      'Unauthenticated.',
      'error',
    )
  })

  it('falha ao carregar os estados do IBGE: mostra um alerta de erro', async () => {
    const api = apiPronta()
    api.on('GET', `${IBGE}/estados`, { status: 404 })

    const wrapper = await abreFormulario()

    expect(Swal.fire).toHaveBeenCalledExactlyOnceWith(
      'Erro !',
      expect.stringContaining('/localidades/estados'),
      'error',
    )
    expect(wrapper.findAll('#estado option')).toHaveLength(0)
  })

  it('falha ao carregar as cidades do IBGE: mostra um alerta de erro', async () => {
    const api = apiPronta()
    api.on('GET', `${IBGE}/estados/35/municipios`, { status: 404 })
    const wrapper = await abreFormulario()

    await wrapper.find('#estado').setValue('35')
    await flushPromises()

    expect(Swal.fire).toHaveBeenCalledExactlyOnceWith(
      'Erro !',
      expect.stringContaining('/estados/35/municipios'),
      'error',
    )
    expect(wrapper.findAll('#cidade option')).toHaveLength(0)
  })
})
