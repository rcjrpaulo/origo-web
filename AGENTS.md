# origo-web — guia para agentes

Front-end de estudo: cadastro de clientes e planos, com login. SPA em Nuxt que conversa com a
[origo-api](https://github.com/rcjrpaulo/origo-api) (Laravel + Sanctum). As regras de negócio, numeradas, estão no
`README.md`.

| Arquivo                                | Quando ler                                                      |
| -------------------------------------- | --------------------------------------------------------------- |
| `README.md`, seção "Regras de negócio" | Antes de mudar qualquer comportamento                           |
| `docs/agents/architecture.md`          | Antes de criar página, componente, composable ou chamada de API |
| `docs/agents/testing.md`               | Antes de escrever ou mudar teste                                |
| `docs/agents/skills/`                  | Guias de planejar, implementar, revisar, testar e simplificar   |

## Restrições absolutas

- **O contrato é da origo-api.** Não mude caminho, método ou corpo de chamada sem a mudança existir lá.
- **A regra é decidida pela API.** O front mostra o resultado: quem pode ser deletado vem em `pode_deletar`, nunca de uma
  conta feita aqui.
- **`origo_token` é o nome do cookie da sessão.** Trocar desloga todo mundo.
- **Estado e cidade são gravados pelo nome**, não pelo id do IBGE.
- **`ssr: false` fica.** Buscas e sessão contam com o navegador; ligar o SSR exige rever as duas.
- **Dado fictício em teste, print e exemplo.** O repositório é público.

## Stack

Nuxt 4 (SPA), Vue 3, Pinia, TypeScript, Bootstrap 5, SweetAlert2, vue-multiselect e maska. Vitest com
`@nuxt/test-utils`, ESLint (`@nuxt/eslint`), Prettier e Husky.

## Estrutura de pastas

```
app/
  components/ClienteForm.vue  formulário de criar e editar cliente
  composables/                usePlanos, useCliente, useLocalidades (IBGE)
  layouts/default.vue         menu do topo
  middleware/auth.global.ts   proteção das rotas
  pages/                      index, login, register, clientes/*
  plugins/api.ts              cliente HTTP da API ($api)
  stores/auth.ts              sessão: token, usuário, login e logout
  types/index.ts              formatos que a API devolve
  utils/                      alertas e conversão do cliente para a API
test/nuxt/                    testes; helpers/ tem a API falsa e os dados
```

## Comandos

| Comando                                   | O que faz                                                              |
| ----------------------------------------- | ---------------------------------------------------------------------- |
| `npm run dev`                             | Desenvolvimento em http://localhost:3000 (precisa da origo-api no ar)  |
| `npm run lint`                            | ESLint e conferência do Prettier (`npm run lint:fix` corrige o ESLint) |
| `npm run format:check` / `npm run format` | Prettier                                                               |
| `npm run typecheck`                       | Tipos, incluindo os testes                                             |
| `npm test`                                | Testes com cobertura mínima de 99%                                     |
| `npm run coverage`                        | O mesmo, com relatório em `coverage/index.html`                        |
| `npm run build` / `npm run start`         | Gera e sobe `.output/`                                                 |

Depois de criar componente ou composable, rode `npx nuxt prepare` se o lint ou os tipos não o encontrarem.

## Lint, formatação e hooks

- Limites do ESLint: 400 linhas por arquivo, 80 por função, complexidade 15. Em `app/`, `console` é erro.
- `eslint.config.mjs` estende o que o Nuxt gera em `.nuxt/`. Sem `nuxt prepare` (roda no `npm install`) ele não abre.
- Husky: `commit-msg` exige Conventional Commits, `pre-commit` roda lint-staged, `pre-push` roda lint, tipos e testes.

## Git e publicação

- Branch principal: `master`. O trabalho vai em branch própria e entra por PR.
- Commits em português, no formato `tipo: descrição`, com o motivo no corpo quando não for óbvio.
- O projeto não tem publicação automática.

## Segurança

- `.env` não é versionado; `.env.example` lista as variáveis. Tudo em `runtimeConfig.public` chega ao navegador: nunca
  ponha segredo ali.
- Chamada à origo-api só por `$api`, que envia o token. Chamada a terceiros usa `$fetch` puro, para o token não vazar.
- Não use `v-html` com dado da API.

## Definition of Done

- [ ] `npm run lint`, `npm run typecheck`, `npm test` e `npm run build` passam
- [ ] Teste novo cobre sucesso, erro e borda
- [ ] Tela alterada foi aberta em 1280x900 e 390x844, sem erro novo no console
- [ ] Regra ou estrutura mudou? `README.md` e `docs/agents/` acompanharam
