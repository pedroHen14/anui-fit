# AGENTS.md — apps/web

App Next.js responsável pela landing page pública e pelo painel administrativo (backoffice). Leia antes de criar ou editar qualquer arquivo neste app.

---

## Responsabilidades

- `(marketing)` — landing page e páginas públicas voltadas a clientes da plataforma
- `(admin)` — painel administrativo para gestão de cursos, usuários e relatórios

Estas duas responsabilidades coexistem no mesmo app mas são completamente isoladas por route groups. Nunca misture lógica, componentes ou layouts entre elas.

---

## Stack

- **Next.js** com App Router
- **TypeScript** — sem `any`, sem type assertions desnecessárias
- **Tailwind CSS** + **shadcn/ui** para estilização e componentes base
- **Zustand** para estado global de UI
- **TanStack Query** para todas as chamadas ao servidor
- **React Hook Form** + schemas do `packages/shared` para formulários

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

- Toda chamada à API passa por **TanStack Query** — sem `fetch` solto em componente ou page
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

---

## Seção (admin)

- Rotas protegidas — o layout raiz desta seção verifica a sessão e redireciona se não autenticado
- Perfil de SPA: priorizar interatividade, não SEO
- Client Components são esperados e bem-vindos aqui
- Controle de acesso por papel (role) aplicado no layout ou via middleware — nunca apenas no cliente

---

## Convenções

- Nomes de arquivos e pastas em `kebab-case`
- Componentes exportados em `PascalCase`
- Hooks sempre com prefixo `use`
- Páginas (`page.tsx`) não contêm JSX além do componente raiz da rota — delegam para componentes da feature
- Testes unitários ao lado do arquivo testado com sufixo `.test.ts` ou `.spec.ts`
