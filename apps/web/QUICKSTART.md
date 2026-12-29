# QUICKSTART — apps/web

Guia rápido para começar a trabalhar no web app.

## Setup

```bash
# Na raiz do monorepo
npm install

# Copiar env vars
cp apps/web/.env.example apps/web/.env.local

# Preencer os valores em apps/web/.env.local
# Mínimo: NEXT_PUBLIC_API_URL deve apontar para a API local
```

## Rodar em desenvolvimento

```bash
npm run dev --workspace=@repo/web
```

Acesse `http://localhost:3000`. O servidor recarrega automaticamente quando você edita arquivos.

## Estrutura rápida

```
src/
├── app/           → Pages e layouts (Next.js App Router)
├── components/    → Componentes reutilizáveis
├── hooks/         → Custom hooks
├── stores/        → Zustand stores (UI global state)
└── lib/           → Utilitários (api-client, formatadores, etc)
```

## Criar uma nova página

1. Crie a pasta em `src/app/(marketing)/seu-route/` ou `src/app/(admin)/seu-route/`
2. Adicione `page.tsx`:

```tsx
export default function SuaPage() {
  return <main>{/* conteúdo */}</main>
}
```

Pronto! O Next.js detecta automaticamente.

## Criar um componente

```tsx
// src/components/seu-componente.tsx
export function SeuComponente() {
  return <div>Seu componente</div>
}
```

Importe em qualquer lugar:

```tsx
import { SeuComponente } from '@/components'
```

## Chamar a API

Sempre use **TanStack Query** (nunca `fetch` solto):

```tsx
'use client'

import { useQuery } from '@tanstack/react-query'
import { getApiUrl } from '@/lib'

export function Usuarios() {
  const { data, isLoading } = useQuery({
    queryKey: ['usuarios'],
    queryFn: async () => {
      const res = await fetch(getApiUrl('/users'))
      if (!res.ok) throw new Error('Erro ao carregar usuários')
      return res.json()
    },
  })

  if (isLoading) return <p>Carregando...</p>
  return <div>{/* render data */}</div>
}
```

## Testes

```bash
npm run test --workspace=@repo/web              # rodar testes
npm run test -- --coverage --workspace=@repo/web  # com cobertura
```

Adicione um arquivo `.test.tsx` ao lado do seu componente:

```tsx
import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { SeuComponente } from './seu-componente'

describe('SeuComponente', () => {
  it('renderiza corretamente', () => {
    render(<SeuComponente />)
    expect(screen.getByText('esperado')).toBeInTheDocument()
  })
})
```

## Troubleshooting

**"Module not found: '@/lib'"**
- Confirme que o `tsconfig.json` tem o path alias `"@/*": ["./src/*"]`

**TypeScript error: "Property 'xyz' does not exist"**
- Type-check: `npm run type-check --workspace=@repo/web`
- Confirme que está importando tipos de `@repo/shared`

**Página não aparece depois de criar**
- Reinicie o servidor (`Ctrl+C` e `npm run dev`)
- Verifique se o arquivo está em `src/app/`

## Próximos passos

- Leia [`AGENTS.md`](./AGENTS.md) para regras detalhadas
- Veja a [`PRODUCT.md`](../../PRODUCT.md) para entender o produto
- Confira o [`CONTRIBUTING.md`](../../CONTRIBUTING.md) para workflow de Git
