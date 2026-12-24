# origo-web

Front-end de um cadastro simples de **clientes e planos**, com login. É o par do
projeto [origo-api](../origo-api) (Laravel + Sanctum): este projeto só mostra as
telas e conversa com aquela API.

> Projeto de 2021 (Nuxt 2), atualizado em **dezembro de 2026** para as versões
> atuais de tudo. As telas, o fluxo de login e as rotas continuam os mesmos.

## O que tem

- Home pública, login e cadastro de usuário
- Lista de clientes com paginação
- Criar, ver, editar e deletar cliente (com os planos do cliente)
- Estados e cidades vêm da API pública de localidades do IBGE
- Páginas de clientes só abrem com login; sem login o app manda para `/login`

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

## Outros comandos

```bash
npm run lint        # ESLint + conferência do Prettier
npm run format      # formata o código com o Prettier
npm run typecheck   # checagem de tipos (vue-tsc)
```

## Estrutura

```
app/
  layouts/default.vue        menu do topo
  middleware/auth.global.ts  proteção das rotas
  pages/                     index, login, register, clientes/*
  plugins/api.ts             cliente HTTP da API ($api)
  stores/auth.ts             sessão: token, usuário, login e logout
  utils/alerts.ts            alertas de erro
public/                      arquivos estáticos
```
