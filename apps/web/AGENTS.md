# AGENTS.md — apps/web

App Next.js do anui-fit. Hospeda a **landing page pública** e o **backoffice administrativo**.

Leia antes de criar ou editar qualquer arquivo neste app. Para contexto de produto, veja [`PRODUCT.md`](../../PRODUCT.md).

---

## Responsabilidades

- `(marketing)` — landing page e páginas públicas voltadas a clientes em potencial. Prioridade: conversão, SEO e performance.
- `(admin)` — painel administrativo para o time interno: gestão de usuários, assinaturas, monitoramento da geração de IA, moderação de respostas, configuração de planos e preços.

Estas duas responsabilidades coexistem no mesmo app mas são completamente isoladas por route groups. Nunca misture lógica, componentes ou layouts entre elas.

---

## Stack

- **Next.js** com App Router
- **TypeScript** — sem `any`, sem type assertions desnecessárias
- **Tailwind CSS** + **shadcn/ui** para estilização e componentes base
- **Zustand** para estado global de UI
- **TanStack Query** para todas as chamadas ao servidor
- **React Hook Form** + schemas do `packages/shared` para formulários
- **Stripe Checkout** para upgrade de plano via web (se aplicável)

---

## Regras de componentes

Por padrão, todo componente é um Server Component. Só adicione `"use client"` quando o componente precisar de:

- Hooks do React (`useState`, `useEffect`, etc.)
- Event handlers do browser
- Context providers
- Bibliotecas que acessam `window` ou `document`

Nunca coloque lógica de negócio dentro de componentes. Componentes renderizam — services e hooks fazem as chamadas e transformações.

---

## Regras de dados

- Toda chamada à API passa por **TanStack Query** — sem `fetch` solto em componente ou page (exceto Server Components fazendo fetch direto, que é aceitável)
- Mutations usam `useMutation` com invalidação explícita de queries relacionadas
- Nunca exponha tokens ou secrets no lado do cliente
- Respostas da API são sempre validadas com o schema Zod correspondente de `packages/shared` antes de usar

---

## Regras de estado

- **Zustand** apenas para estado de UI global (ex: sidebar aberta, preferências de tema)
- Não use Zustand para cachear dados do servidor — isso é responsabilidade do TanStack Query
- Stores do Zustand ficam fora das features, em `shared/stores/`

---

## Regras de importação

```
✅ Pode importar de:
   packages/shared
   packages/ui
   packages/config

❌ Nunca importar de:
   apps/api
   apps/mobile
```

Imports entre features do mesmo app devem passar por um índice público (`index.ts`) da feature — nunca acesse arquivos internos de outra feature diretamente.

---

## Seção (marketing)

- Prioridade absoluta: **SEO e performance**
- Usar **SSG** (`generateStaticParams`, sem `force-dynamic`) sempre que possível
- Imagens sempre via `next/image` com `alt` descritivo
- Nenhum dado de autenticação, nenhum componente de admin
- Sem TanStack Query nesta seção — dados estáticos ou fetched no servidor
- Conteúdo voltado a conversão: apresentação do produto, benefícios, depoimentos, planos, FAQ, captura de leads

---

## Seção (admin)

Backoffice interno do anui-fit. Features esperadas no MVP:

- **Usuários**: busca, visualização do perfil, bloqueio/desbloqueio, exportação e exclusão (LGPD)
- **Assinaturas**: visualização do estado por usuário, cancelamentos, reembolsos
- **Monitoramento de IA**: histórico de gerações, custos, taxa de falha, latência
- **Moderação**: revisão de mensagens flagadas no chat IA (RNF08)
- **Planos**: configuração de catálogo (free/premium), limites e preços

### Regras

- Rotas protegidas — o layout raiz desta seção verifica sessão **e role `admin`**, redireciona se não autorizado
- Perfil de SPA: priorizar interatividade, não SEO
- Client Components são esperados e bem-vindos aqui
- Controle de acesso por papel (role) aplicado no layout ou via middleware — nunca apenas no cliente
- Sem dados pessoais sensíveis renderizados sem necessidade explícita (LGPD)

---

## Testes

- Ferramenta: **Vitest** + **Testing Library** (`@testing-library/react`)
- Padrão de arquivo: `.test.tsx` ou `.test.ts` ao lado do arquivo testado
- Mock de API via **MSW** (Mock Service Worker)
- Componentes que usam TanStack Query envolvidos em `QueryClientProvider` no setup
- **Cobertura mínima**: 60% em hooks, utils e features de admin (marketing tem peso menor — testes apenas em forms críticos)
- Sem snapshot tests gigantes — testes baseados em comportamento (`getByRole`, `findByText`)

---

## Tratamento de erros

Padrão consistente com a api (envelope `{ statusCode, message, errorCode, ... }`).

### Regras

- Erros de mutation/query exibidos via **toast da shadcn/ui** (`useToast`)
- Erros não capturados em árvore de componentes → **Error Boundary** no layout raiz de cada route group
- `errorCode` da api mapeado para mensagens via dicionário em `shared/errors/messages.ts` (i18n-ready)
- Erros de validação de form exibidos inline ao lado do campo
- Erros de autorização (401/403) no admin → redirecionar para login
- Página `not-found.tsx` e `error.tsx` em cada route group seguindo convenção do Next.js
- Nunca exibir stack trace ou `errorCode` cru para o usuário — sempre mensagem traduzida

---

## Convenções

- Nomes de arquivos e pastas em `kebab-case`
- Componentes exportados em `PascalCase`
- Hooks sempre com prefixo `use`
- Páginas (`page.tsx`) não contêm JSX além do componente raiz da rota — delegam para componentes da feature
- Testes unitários ao lado do arquivo testado com sufixo `.test.ts(x)`
