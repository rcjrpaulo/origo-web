# origo-web

[![CI](https://github.com/rcjrpaulo/origo-web/actions/workflows/ci.yml/badge.svg)](https://github.com/rcjrpaulo/origo-web/actions/workflows/ci.yml)

Front-end de um cadastro simples de **clientes e planos**, com login. É o par do
projeto [origo-api](https://github.com/rcjrpaulo/origo-api) (Laravel + Sanctum): este projeto só mostra as
telas e conversa com aquela API.

> Projeto de estudo de 2021 (Nuxt 2), atualizado em **dezembro de 2026** para as versões
> atuais de tudo. As telas, o fluxo de login e as rotas continuam os mesmos.

## Telas

Prints do projeto rodando localmente, com dados fictícios.

<img src="docs/prints/clientes.png" alt="Lista de clientes com os botões ver, editar e deletar" width="800">

| Login                                                              | Novo cliente                                                                                 | Ver cliente                                                                |
| ------------------------------------------------------------------ | -------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| <img src="docs/prints/login.png" alt="Tela de login" height="300"> | <img src="docs/prints/novo-cliente.png" alt="Formulário de criação de cliente" height="300"> | <img src="docs/prints/cliente.png" alt="Dados de um cliente" height="300"> |

## Destaques técnicos

- **Um formulário para criar e editar:** recebe o cliente por prop e devolve os dados num evento; as páginas cuidam só da
  chamada da API.
- **Testes montam as páginas de verdade** e trocam só a rede. Conferem o corpo enviado à API e o que aparece quando ela
  recusa. Cobertura mínima de 99% no CI.
- **Sessão com Pinia e cookie**, conferida na API ao recarregar, e rotas fechadas por padrão: página nova já nasce
  exigindo login.
- **TypeScript também nos testes e nos templates**, checado em cada PR junto com lint e build.

## O que tem

- Home pública, login e cadastro de usuário
- Lista de clientes com paginação
- Criar, ver, editar e deletar cliente (com os planos do cliente)
- Estados e cidades vêm da API pública de localidades do IBGE
- Páginas de clientes só abrem com login; sem login o app manda para `/login`

## Regras de negócio

O que o sistema faz, em palavras simples, e onde cada regra está no código.
As regras marcadas com **(API)** são decididas pela origo-api; o front só
mostra o resultado.

### Login, cadastro e logout

1. O login é feito com email e senha. Dando certo, a API devolve um token, o
   app guarda esse token no cookie `origo_token` (30 dias), busca os dados do
   usuário e abre a lista de clientes. — `app/stores/auth.ts` (`login`),
   `app/pages/login.vue`
2. Só conta como logado quem tem o token **e** os dados do usuário carregados.
   — `app/stores/auth.ts` (`loggedIn`)
3. Ao abrir ou recarregar o app com um token guardado, o app confere o token
   na API. Se a API recusar, o token é descartado e a pessoa volta a ser
   visitante. — `app/stores/auth.ts` (`init`)
4. O cadastro pede nome, email e senha. Dando certo, o app já faz o login
   sozinho e abre a lista de clientes. O email do usuário não pode repetir
   **(API)**. — `app/pages/register.vue`
5. O logout avisa a API, apaga o token e os dados do usuário e volta para o
   login. Se a API não responder, a sessão local é apagada do mesmo jeito. —
   `app/stores/auth.ts` (`logout`), `app/layouts/default.vue`
6. Todo pedido para a API leva o token do usuário logado. —
   `app/plugins/api.ts`

### Páginas protegidas

7. São públicas só a home (`/`), o login (`/login`) e o cadastro
   (`/register`). Todas as outras páginas exigem login; sem login a pessoa é
   mandada para `/login`. — `app/middleware/auth.global.ts`
8. O menu muda conforme a sessão: visitante vê Home, Login e Cadastrar; logado
   vê a saudação com o nome, Home, Logout e Clientes. —
   `app/layouts/default.vue`

### Clientes

9. A lista de clientes vem em páginas (30 por página **(API)**), com um botão
   por página. — `app/pages/clientes/index.vue`
10. Todo cliente precisa de nome, email, telefone, estado, cidade e data de
    nascimento. O formulário não envia sem eles e avisa qual está faltando. —
    `app/components/ClienteForm.vue`
11. O email do cliente não pode repetir **(API)**. Se repetir, o app mostra o
    erro e a pessoa continua no formulário.
12. O telefone é digitado com a máscara `(##) #########`.
13. Estado e cidade são escolhidos em listas que vêm do IBGE. Trocar o estado
    recarrega as cidades. O que fica gravado é o **nome** do estado e o
    **nome** da cidade.
14. Na edição, o estado e a cidade já gravados vêm selecionados. —
    `app/components/ClienteForm.vue` (`preenche`)
15. A tela de ver cliente é só leitura. — `app/pages/clientes/[id]/show.vue`
16. Para deletar, o app sempre pede confirmação antes. —
    `app/pages/clientes/index.vue` (`deleteUser`)
17. **Cliente do estado de São Paulo que tem o plano Free não pode ser
    deletado (API).** Para esse cliente o botão Deletar nem aparece na lista
    (a API manda `pode_deletar: false`); se o pedido chegar na API mesmo
    assim, ela recusa e o app mostra o motivo.

### Planos

18. Os planos (Free, Basic e Plus nos dados de exemplo) vêm prontos da API. O
    app não cria, edita nem apaga plano; só lista para escolher no cliente.
19. Um cliente pode ter vários planos, um só ou nenhum: o campo de planos é o
    único que não é obrigatório.
20. Ao salvar o cliente, vale exatamente a lista de planos escolhida na tela:
    o que foi tirado sai, o que foi marcado entra **(API)**. Não existe regra
    de qual cliente pode ter qual plano.

### Erros

21. Quando a API recusa alguma coisa, o app mostra um alerta com o número do
    erro e a mensagem que a API mandou. Sem mensagem, mostra "Houve um erro
    inesperado"; sem resposta da API (fora do ar), mostra "Erro 500". —
    `app/utils/alerts.ts`
22. Campo obrigatório vazio mostra um alerta com o nome do campo (por exemplo
    "Nome obrigatório !").

## Stack

| O quê             | Versão                                                 |
| ----------------- | ------------------------------------------------------ |
| Nuxt              | 4.7 (modo SPA, `ssr: false`)                           |
| Vue / Vue Router  | 3.5 / 5.7                                              |
| Estado e sessão   | Pinia 4 (`app/stores/auth.ts`)                         |
| HTTP              | `$fetch` do Nuxt (`app/plugins/api.ts` fornece `$api`) |
| Visual            | Bootstrap 5.3                                          |
| Alertas           | SweetAlert2 11                                         |
| Seleção de planos | vue-multiselect 3                                      |
| Máscara           | maska 3                                                |
| Qualidade         | TypeScript 6, ESLint 10 (`@nuxt/eslint`), Prettier 3   |
| Testes            | Vitest 5 + `@nuxt/test-utils` 4, cobertura mínima 99%  |
| Node              | 24 (ou 22.22+)                                         |

O token devolvido pelo login fica no cookie `origo_token` e é enviado como
`Authorization: Bearer <token>` em toda chamada à API.

## Como rodar

Suba a **origo-api** antes (por padrão em `http://127.0.0.1:8000`).

```bash
# 1. configuração
cp .env.example .env        # ajuste NUXT_PUBLIC_API_BASE se a API estiver em outro endereço

# 2. dependências (npm; o projeto usa só o package-lock.json)
npm install

# 3. desenvolvimento, em http://localhost:3000
npm run dev
```

## Build de produção

```bash
npm run build      # gera .output/
npm run start      # sobe o build (node .output/server/index.mjs), porta 3000
```

Com o servidor Node, `NUXT_PUBLIC_API_BASE`, `PORT` e `HOST` são lidos na hora de
subir, sem precisar de novo build:

```bash
NUXT_PUBLIC_API_BASE=https://minha-api.exemplo/api/v1 PORT=8080 npm run start
```

Para hospedar como site estático, use `npm run generate` (saída em
`.output/public`). Nesse caso a URL da API fica fixa no momento do build.

## Testes

Os testes ficam em `test/nuxt/` e rodam com Vitest dentro do ambiente do Nuxt
(`@nuxt/test-utils`). Eles montam as páginas de verdade e trocam só duas
coisas: a rede (um `fetch` falso que responde como a origo-api e o IBGE) e os
alertas do SweetAlert. Não precisam da API no ar.

```bash
npm test             # roda tudo e mede a cobertura; falha se ficar abaixo de 99%
npm run coverage     # o mesmo, e gera o relatório navegável em coverage/index.html
npm run test:watch   # fica rodando enquanto você edita
```

A cobertura é medida sobre todo o código em `app/` (páginas, layout,
componente, composables, middleware, plugin, store e utils) e precisa ficar em **99% ou mais** em
statements, branches, functions e lines (`vitest.config.ts`). A única pasta
fora da conta é `app/types/`, que só tem declarações de tipos e não gera
código.

## Desenvolvimento

```bash
npm run lint          # ESLint + conferência do Prettier (lint:fix corrige)
npm run format        # formata o código (format:check só confere)
npm run typecheck     # checagem de tipos (vue-tsc), inclui os testes
```

O Husky confere a mensagem do commit (Conventional Commits), os arquivos alterados e, antes do push, lint, tipos e
testes. O CI repete tudo e faz o build.

Guia do projeto, para pessoas e agentes de IA: [AGENTS.md](AGENTS.md). Decisões e responsabilidade de cada pasta:
[docs/agents/architecture.md](docs/agents/architecture.md).

## Estrutura

```
app/
  components/ClienteForm.vue formulário de criar e editar cliente
  composables/               buscas: planos, cliente e localidades do IBGE
  layouts/default.vue        menu do topo
  middleware/auth.global.ts  proteção das rotas
  pages/                     index, login, register, clientes/*
  plugins/api.ts             cliente HTTP da API ($api)
  stores/auth.ts             sessão: token, usuário, login e logout
  types/                     formatos que a API devolve
  utils/                     alertas de erro e conversão do cliente para a API
public/                      arquivos estáticos
test/nuxt/                   testes (um arquivo por página ou peça)
  helpers/                   API falsa, dados de exemplo e atalhos de sessão
```
