import { vi } from 'vitest'

export const API = 'http://127.0.0.1:8000/api/v1'
export const IBGE = 'https://servicodados.ibge.gov.br/api/v1/localidades'

interface Reply {
  status?: number
  body?: unknown
}
type Handler = (call: Call) => Reply | Promise<Reply>

export interface Call {
  method: string
  url: string
  headers: Headers
  body: unknown
}

const full = (url: string) => (url.startsWith('http') ? url : API + url)

/**
 * Troca o `fetch` global por um roteador em memória, com as rotas e os
 * formatos de resposta da origo-api. O `$api` e o `$fetch` reais continuam
 * sendo usados pelo código testado.
 */
export function fakeApi() {
  const calls: Call[] = []
  const routes = new Map<string, Handler>()

  vi.stubGlobal(
    'fetch',
    async (input: RequestInfo | URL, init?: RequestInit) => {
      const call: Call = {
        method: (init?.method || 'GET').toUpperCase(),
        url: String(input),
        headers: new Headers(init?.headers),
        body:
          typeof init?.body === 'string' ? JSON.parse(init.body) : undefined,
      }
      calls.push(call)

      const handler = routes.get(`${call.method} ${call.url}`)
      if (!handler) {
        // rota não registrada no teste: responde um erro fácil de reconhecer
        return json(599, {
          error: `rota inesperada: ${call.method} ${call.url}`,
        })
      }
      const { status = 200, body } = await handler(call)
      return json(status, body)
    },
  )

  return {
    calls,
    /** Registra a resposta de `METHOD url` (url completa ou caminho da API) */
    on(method: string, url: string, reply: Reply | Handler = {}) {
      routes.set(
        `${method} ${full(url)}`,
        typeof reply === 'function' ? reply : () => reply,
      )
    },
    /** Simula a API fora do ar (erro de rede, sem resposta HTTP) */
    offline(method: string, url: string) {
      this.on(method, url, () => {
        throw new TypeError('Failed to fetch')
      })
    },
    /** Chamadas feitas para `METHOD url` */
    callsTo(method: string, url: string) {
      return calls.filter((c) => c.method === method && c.url === full(url))
    },
  }
}

function json(status: number, body: unknown) {
  if (body === undefined) return new Response(null, { status })
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json' },
  })
}
