import { describe, expect, it } from 'vitest'
import Swal from 'sweetalert2'
import { fakeApi } from './helpers/fakeApi'

/** Faz uma chamada real pelo `$api` e devolve o erro que ela gerou */
async function erroDe(method: 'POST' | 'DELETE', url: string) {
  return useNuxtApp()
    .$api(url, { method })
    .then(
      () => {
        throw new Error('a chamada deveria ter falhado')
      },
      (err: unknown) => err,
    )
}

describe('alertas de erro', () => {
  it('mostra o status e a mensagem `error` devolvidos pela API', async () => {
    const api = fakeApi()
    api.on('POST', '/clientes', {
      status: 422,
      body: { error: 'The email has already been taken. ' },
    })

    mostraErroDaApi(await erroDe('POST', '/clientes'))

    expect(Swal.fire).toHaveBeenCalledExactlyOnceWith(
      'Erro 422',
      'The email has already been taken. ',
      'error',
    )
  })

  it('mostra a primeira mensagem de `errors` (formato do erro ao deletar)', async () => {
    const api = fakeApi()
    const motivo =
      'Impossível deletar um cliente de plano Free do estado de São Paulo'
    api.on('DELETE', '/clientes/1', { status: 403, body: { errors: [motivo] } })

    mostraErroDaApi(await erroDe('DELETE', '/clientes/1'))

    expect(Swal.fire).toHaveBeenCalledExactlyOnceWith(
      'Erro 403',
      motivo,
      'error',
    )
  })

  it('resposta de erro sem mensagem: usa o texto padrão', async () => {
    const api = fakeApi()
    api.on('DELETE', '/clientes/1', { status: 403, body: {} })

    mostraErroDaApi(await erroDe('DELETE', '/clientes/1'))

    expect(Swal.fire).toHaveBeenCalledExactlyOnceWith(
      'Erro 403',
      'Houve um erro inesperado',
      'error',
    )
  })

  it('API fora do ar (sem resposta): Erro 500 com o texto padrão', async () => {
    const api = fakeApi()
    api.offline('POST', '/clientes')

    mostraErroDaApi(await erroDe('POST', '/clientes'))

    expect(Swal.fire).toHaveBeenCalledExactlyOnceWith(
      'Erro 500',
      'Houve um erro inesperado',
      'error',
    )
  })

  it('mostraMsgDeErro mostra a mensagem de validação do formulário', () => {
    mostraMsgDeErro('Nome obrigatório !')

    expect(Swal.fire).toHaveBeenCalledExactlyOnceWith(
      'Erro',
      'Nome obrigatório !',
      'error',
    )
  })
})
