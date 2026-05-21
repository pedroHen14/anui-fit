# AGENTS.md — Plataforma de Aprendizagem

Guia de arquitetura para agentes de IA que atuam neste monorepo. Leia este documento antes de criar, editar ou mover qualquer arquivo.

---

## Visão geral do monorepo

Gerenciador de pacotes: **npm workspaces**
Orquestrador de build: **Turborepo**
Linguagem base: **TypeScript** em todos os apps e packages

```
apps/
  web/      → Next.js (landing page + backoffice)
  mobile/   → Expo React Native (portal do aluno e instrutor)
  api/      → NestJS (backend)
packages/
  shared/   → tipos, schemas Zod, enums e utils sem dependência de plataforma
  ui/       → componentes web (exclusivo do apps/web)
  config/   → tsconfig, eslint e prettier base
```

---

## packages/shared

É o contrato entre todas as partes do sistema. Qualquer tipo de entidade, schema de validação ou enum que precise ser consumido por mais de um app vive aqui.

- Sem dependências de plataforma (sem React, sem Node, sem APIs de browser ou mobile)
- Schemas definidos com **Zod** — o backend usa para validação de entrada, o frontend usa para tipagem de forms e responses
- `apps/web`, `apps/mobile` e `apps/api` importam daqui; nunca o inverso

---

## apps/web — Next.js

Responsabilidades: landing page pública e painel administrativo (backoffice).

**Stack:** Next.js com App Router, TypeScript, Tailwind CSS, shadcn/ui, Zustand, TanStack Query

### Arquitetura

O App Router separa as duas responsabilidades por route groups:

- `(marketing)` — rotas públicas, sem autenticação. Prioridade: SEO e performance. Usar SSG sempre que possível. Nenhum dado sensível, nenhum componente de admin.
- `(admin)` — rotas protegidas, verificam sessão no layout raiz. Perfil de SPA: muita interatividade, Client Components, TanStack Query para server state. Sem preocupação com SEO.

Dentro de cada route group, organizar por feature (ex: `courses/`, `users/`, `reports/`). Cada feature contém seus próprios componentes, hooks e helpers — não espalhados em pastas técnicas globais.

### Regras

- Componentes sem estado ou efeitos → Server Components por padrão
- Componentes com interatividade, hooks ou context → `"use client"` explícito
- Chamadas à API sempre via TanStack Query — nunca `fetch` solto em componente
- Estado global de UI (sidebar aberta, tema, etc.) → Zustand
- Validação de formulários → React Hook Form + schema do `packages/shared`
- Nunca importar de `apps/api` ou `apps/mobile` diretamente

---

## apps/mobile — Expo React Native

Responsabilidades: portal do aluno e portal do instrutor.

**Stack:** Expo SDK, React Native, TypeScript, Expo Router, NativeWind, Zustand, TanStack Query

### Arquitetura

Mesma filosofia feature-based do web, adaptada para mobile. Cada feature encapsula suas telas, componentes nativos, hooks e navegação local.

Expo Router para navegação — convenção de arquivos similar ao App Router do Next.js. Grupos de rotas para separar fluxos de aluno e instrutor quando necessário.

### Regras

- Componentes de UI são nativos — sem importações de `packages/ui` (que é exclusivo do web)
- Estilização via **NativeWind** — mesma sintaxe de classes do Tailwind, compila para StyleSheet nativo
- Zustand e TanStack Query com a mesma configuração do web — aproveitar o conhecimento entre os devs
- Dados sensíveis (tokens de auth) armazenados em **Expo SecureStore** — nunca em AsyncStorage
- Build e distribuição via **EAS Build** (Expo Application Services)
- Importar de `packages/shared` para tipos e schemas; nunca de `apps/web` ou `apps/api`

---

## apps/api — NestJS

Responsabilidades: toda a lógica de negócio, persistência e autenticação. Serve tanto o web quanto o mobile via REST.

**Stack:** NestJS, TypeScript, Prisma, Zod, class-validator, JWT

### Arquitetura

Modular — cada domínio de negócio é um módulo NestJS independente com seu próprio controller, service e module file. Compartilhados globalmente: guards, pipes, interceptors e exception filters ficam em um módulo `shared` interno ao `apps/api`.

O schema do Prisma é a fonte de verdade do banco de dados. Migrations são versionadas no repositório e nunca editadas manualmente após geradas.

### Regras

- Um módulo por domínio — sem services que importam de módulos não relacionados
- Validação de entrada: **Zod** nos schemas do `packages/shared` + **class-validator** nos DTOs internos
- Autenticação via JWT; guard global aplicado por padrão, rotas públicas marcadas com decorator explícito
- Respostas sempre tipadas — sem `any` em retorno de controller ou service
- Variáveis de ambiente acessadas apenas via `ConfigService` do NestJS — sem `process.env` espalhado
- Documentação da API gerada automaticamente via `@nestjs/swagger` a partir dos decorators

### Caminho de escala

Quando um módulo crescer o suficiente para justificar, introduzir Clean Architecture internamente dentro dele — separando `domain`, `application` e `infrastructure` — sem precisar refatorar o restante da api. A estrutura modular do NestJS já prepara esse movimento.

---

## CI/CD

- `apps/web` → deploy automático na **Vercel** a cada merge na branch principal
- `apps/mobile` → build via **EAS Build** acionado pelo GitHub Actions
- `apps/api` → GitHub Actions para testes e build; deploy conforme infraestrutura do projeto
- Turborepo cuida do cache de tasks — apenas o que mudou é re-buildado

---

## Decisões que não devem ser revertidas sem discussão

- `packages/ui` é exclusivo do web — não adicionar dependências de React Native nele
- `packages/shared` não pode ter dependências de plataforma — se precisar de algo específico de Node ou browser, não pertence aqui
- Mobile usa SecureStore para tokens — nunca AsyncStorage para dados sensíveis
- Schemas Zod em `packages/shared` são a fonte de verdade dos contratos — não duplicar tipos manualmente nos apps
