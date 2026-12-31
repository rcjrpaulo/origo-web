# Arquitetura

Estrutura padrão do Nuxt 4. Cada peça tem um lugar, e o Nuxt importa sozinho o que está em `components/`,
`composables/` e `utils/`.

| Peça                         | Responsabilidade                                                 | Não faz                      |
| ---------------------------- | ---------------------------------------------------------------- | ---------------------------- |
| `pages/`                     | Junta as peças, chama a API ao salvar ou deletar, avisa e navega | Campo de formulário repetido |
| `components/ClienteForm.vue` | Campos, máscara, obrigatoriedade e listas de estado e cidade     | Chamar a origo-api           |
| `composables/`               | Buscar dados e guardar o estado da busca                         | Navegar                      |
| `stores/auth.ts`             | Sessão, o único estado compartilhado entre telas                 | Navegar ou mostrar alerta    |
| `plugins/api.ts`             | Endereço da API e token em cada chamada                          | Tratar erro                  |
| `utils/`                     | Funções sem estado                                               | Guardar estado               |

## Criar e editar cliente

```
página ── cliente, planos ──> ClienteForm ── evento salvar(dados) ──> página ── POST ou PUT ──> origo-api
                                  └── useLocalidades ──> IBGE
```

- `ClienteForm` trabalha numa cópia de `cliente`: o que se digita só chega à página pelo evento `salvar`.
- Na edição `cliente` começa `null`. Os campos e as listas do IBGE só aparecem depois que a API responde.
- O formulário guarda o id do estado, porque o IBGE pede o id para listar as cidades, e devolve o nome, que é o que a API
  grava. Um estado gravado que não está na lista do IBGE é mantido ao salvar.
- `paraApi` (`utils/clientes.ts`) troca a lista de planos por ids na hora de enviar.

## Decisões

- **Buscas em `onMounted` com `$api`, sem `useFetch`.** O app é SPA: não existe a busca dupla entre servidor e
  navegador que o `useFetch` resolve.
- **Só a sessão fica no Pinia.** Cliente e planos pertencem a uma tela e são buscados quando ela abre.
- **Falha do IBGE não derruba a tela.** Mostra um alerta e a lista fica como estava.
- **Deletar e números de página são `span` com `role="button"`**, foco e as teclas Enter e Espaço. Um `<button>`
  dispensaria isso; é a próxima melhoria nessa tela.

## Ao criar uma peça

- Componente com nome de duas palavras ou mais, props tipadas e eventos declarados.
- Composable começa com `use`, fica direto em `composables/` (o Nuxt não lê subpastas) e devolve um objeto com refs.
- Regra repetida em duas páginas vira composable ou componente. Usada numa só, fica na página.

## Referências

- [Nuxt: estrutura de pastas](https://nuxt.com/docs/4.x/directory-structure)
- [Nuxt: composables](https://nuxt.com/docs/4.x/directory-structure/app/composables)
- [Nuxt: testes](https://nuxt.com/docs/4.x/getting-started/testing)
- [Nuxt ESLint](https://nuxt.com/modules/eslint)
- [Vue: regras essenciais do guia de estilo](https://vuejs.org/style-guide/rules-essential.html)
- [Vue: composables](https://vuejs.org/guide/reusability/composables.html)
- [Pinia: conceitos](https://pinia.vuejs.org/core-concepts/)
- [MDN: `role="button"`](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/button_role)
