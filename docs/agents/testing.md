# Testes

`npm test` roda o Vitest no ambiente do Nuxt (`@nuxt/test-utils`, happy-dom) e exige 99% de cobertura em `app/`. A única
exclusão é `app/types/`, que só tem tipos.

As páginas são montadas de verdade. Só a rede e os alertas do SweetAlert são trocados.

| Peça de apoio        | Uso                                                                                           |
| -------------------- | --------------------------------------------------------------------------------------------- |
| `helpers/fakeApi.ts` | `fetch` falso: `api.on(método, caminho, resposta)` e `api.callsTo(...)` para conferir o corpo |
| `helpers/dados.ts`   | Clientes, planos, estados e cidades fictícios, no formato da origo-api                        |
| `helpers/sessao.ts`  | `entrar()` e `sair()`                                                                         |
| `helpers/rota.ts`    | `esperaRota()` e `caminhoAtual()`                                                             |
| `setup.ts`           | Todo teste começa como visitante, na home, com o alerta "confirmado"                          |

## Convenções

- Um arquivo por página ou peça. Regra de tela se testa na página; `cliente-form.test.ts` cobre só o contrato do
  formulário (props e evento).
- Confira o que a pessoa vê e o que a API recebe, não variável interna.
- Todo teste de envio confere o corpo inteiro. Todo fluxo tem o caso de recusa da API.
- Mudou o contrato da origo-api? Mude `helpers/dados.ts` e `app/types/` juntos.

O happy-dom não calcula layout, e `trigger('submit')` não passa pela validação dos campos obrigatórios. Os dois se conferem
no navegador.
