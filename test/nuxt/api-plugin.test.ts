import { describe, expect, it } from 'vitest'
import { API, fakeApi } from './helpers/fakeApi'
import { entrar } from './helpers/sessao'

describe('cliente HTTP da API ($api)', () => {
  it('usa a URL base do runtime config (padrão: API local, com /api/v1 uma vez só)', async () => {
    const api = fakeApi()
    api.on('GET', '/planos', { body: { data: [] } })

    await useNuxtApp().$api('/planos')

    expect(useRuntimeConfig().public.apiBase).toBe(
      'http://127.0.0.1:8000/api/v1',
    )
    expect(api.calls[0]!.url).toBe(`${API}/planos`)
    expect(api.calls[0]!.url).toBe('http://127.0.0.1:8000/api/v1/planos')
  })

  it('pede JSON e, sem login, não envia Authorization', async () => {
    const api = fakeApi()
    api.on('GET', '/planos', { body: { data: [] } })

    await useNuxtApp().$api('/planos')

    expect(api.calls[0]!.headers.get('accept')).toBe('application/json')
    expect(api.calls[0]!.headers.has('authorization')).toBe(false)
  })

  it('logado, envia o token como Bearer em toda chamada', async () => {
    const api = fakeApi()
    api.on('GET', '/planos', { body: { data: [] } })
    entrar()

    await useNuxtApp().$api('/planos')

    expect(api.calls[0]!.headers.get('authorization')).toBe(
      'Bearer token-de-teste',
    )
  })
})
