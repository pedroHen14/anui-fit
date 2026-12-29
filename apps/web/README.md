# apps/web — anui-fit Next.js

Landing page pública + backoffice administrativo para o anui-fit.

## Stack

- **Next.js** 14+ com App Router
- **TypeScript** — type-safe em todo o codebase
- **Tailwind CSS** + **shadcn/ui** — componentes estilizados
- **Zustand** — estado global de UI
- **TanStack Query** — gerenciamento de server state
- **React Hook Form** — formulários tipados com validação Zod
- **Vitest** + **Testing Library** — testes unitários e de componentes

## Estrutura

```
src/
├── app/                    # Next.js App Router
│   ├── (marketing)/        # Rotas públicas (landing page, legal, etc)
│   ├── (admin)/            # Rotas protegidas (backoffice admin)
│   ├── layout.tsx          # Layout raiz
│   └── globals.css         # Estilos globais
├── components/             # Componentes reutilizáveis
├── hooks/                  # Custom hooks (useQuery, useAuth, etc)
├── stores/                 # Zustand stores (UI state)
├── lib/                    # Utilitários puros (api-client, formatadores, etc)
└── test/                   # Setup de testes (MSW, vitest)
```

## Rotas esperadas

### (marketing)
- `/` — landing page
- `/plans` — catálogo de planos
- `/faq` — FAQ
- `/blog` — artigos
- `/login`, `/signup` — autenticação de usuários

### (admin)
- `/admin` — dashboard
- `/admin/users` — gestão de usuários
- `/admin/subscriptions` — gerenciamento de assinaturas
- `/admin/ai-monitoring` — métricas de geração de IA
- `/admin/moderation` — moderação de respostas
- `/admin/plans` — configuração de planos e preços

## Desenvolvimento

```bash
npm install
npm run dev
```

Acesse `http://localhost:3000`.

## Testes

```bash
npm run test                          # rodar todos
npm run test -- src/components        # apenas componentes
npm run test -- --coverage            # com cobertura
```

Cobertura mínima esperada: **60%** em hooks e utils.

## Referências

- [`AGENTS.md`](./AGENTS.md) — arquitetura e regras deste app
- [`../../AGENTS.md`](../../AGENTS.md) — arquitetura geral do monorepo
- [`../../PRODUCT.md`](../../PRODUCT.md) — contexto do produto
