# AGENTS.md — packages/ui

Pacote de componentes de UI exclusivo para `apps/web`. Contém os componentes base customizados a partir do shadcn/ui. Leia antes de criar ou editar qualquer arquivo neste pacote.

---

## Responsabilidade

Fornecer os componentes de interface reutilizáveis do web — botões, inputs, modais, tabelas, cards e outros primitivos de UI que aparecem em mais de uma feature do `apps/web`.

---

## Regra mais importante

**Este pacote é exclusivo do web.** Não adicione nenhuma dependência compatível com React Native. Não tente criar componentes "universais". O `apps/mobile` tem sua própria camada de UI com NativeWind — as duas não se misturam.

---

## O que pertence aqui

- Componentes React que renderizam elementos DOM (`div`, `button`, `input`, etc.)
- Customizações e extensões dos componentes shadcn/ui
- Variantes de componentes controladas por props (ex: `Button` com variantes `primary`, `ghost`, `destructive`)
- Hooks de UI puros e reutilizáveis (ex: `useMediaQuery`, `useClickOutside`)

## O que não pertence aqui

- Componentes específicos de uma feature (ex: `CourseCard` pertence à feature `courses` de `apps/web`)
- Lógica de negócio ou chamadas à API
- Estado global — componentes deste pacote são stateless ou gerenciam apenas estado local de UI
- Componentes React Native de qualquer tipo

---

## Regras de componentes

- Cada componente exporta uma interface TypeScript explícita para suas props — sem props implícitas ou `any`
- Componentes aceitam `className` como prop opcional para permitir customização pontual por quem consome
- Estilização via **Tailwind CSS** — sem CSS modules, sem styled-components, sem estilos inline
- Componentes acessíveis por padrão: atributos ARIA corretos, suporte a teclado, contraste adequado

---

## Convenção de exportação

Tudo exportado pelo índice público do pacote (`src/index.ts`). Quem consome nunca importa de um caminho interno do pacote.

```typescript
// ✅ correto
import { Button, Input } from '@repo/ui'

// ❌ nunca faça isso
import { Button } from '@repo/ui/src/components/button'
```

---

## Regras de importação

```
✅ Pode importar de:
   packages/config (apenas tsconfig)
   react
   Tailwind CSS
   shadcn/ui e suas dependências (radix-ui, etc.)

❌ Nunca importar de:
   apps/web
   apps/mobile
   apps/api
   packages/shared
   react-native ou qualquer lib nativa
```

---

## Regras de evolução

- Props removidas ou renomeadas são breaking change — verifique todos os usos em `apps/web` antes
- Novas props devem ser opcionais com valor padrão sensato
- Ao atualizar um componente shadcn/ui de base, revise se as customizações aplicadas ainda fazem sentido
