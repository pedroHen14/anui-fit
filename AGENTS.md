# AGENTS.md — anui-fit

Guia de arquitetura para agentes de IA que atuam neste monorepo. Leia este documento antes de criar, editar ou mover qualquer arquivo.

> **Antes de codar, leia também:**
> - [`PRODUCT.md`](./PRODUCT.md) — o que é o produto, personas, fluxos e modelo de domínio
> - [`CONTRIBUTING.md`](./CONTRIBUTING.md) — setup, env vars, comandos e Git workflow

---

## O que é o anui-fit

**Aplicativo mobile (com web companion) de treino e dieta com IA generativa.**

A IA gera planos personalizados de treino e alimentação a partir de uma anamnese inicial do usuário, e um assistente conversacional tira dúvidas durante o uso. Modelo freemium (free + premium via assinatura).

Detalhes completos: [`PRODUCT.md`](./PRODUCT.md).

---

## Visão geral do monorepo

Gerenciador de pacotes: **npm workspaces**
Orquestrador de build: **Turborepo**
Linguagem base: **TypeScript** em todos os apps e packages

```
apps/
  web/      → Next.js (landing page + backoffice admin)
  mobile/   → Expo React Native (app principal do usuário final)
  api/      → NestJS (backend, IA, pagamentos)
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

Responsabilidades:

- **Landing page pública** (`(marketing)`): apresentar o produto, planos, captar leads
- **Backoffice admin** (`(admin)`): gestão de usuários, assinaturas, monitoramento de geração por IA, moderação de respostas de IA

**Stack:** Next.js com App Router, TypeScript, Tailwind CSS, shadcn/ui, Zustand, TanStack Query

### Arquitetura

O App Router separa as duas responsabilidades por route groups:

- `(marketing)` — rotas públicas, sem autenticação. Prioridade: SEO e performance. Usar SSG sempre que possível.
- `(admin)` — rotas protegidas, verificam sessão e role `admin` no layout raiz. Perfil de SPA: muita interatividade, Client Components, TanStack Query para server state.

Dentro de cada route group, organizar por feature (ex: `users/`, `subscriptions/`, `ai-monitoring/`). Cada feature contém seus próprios componentes, hooks e helpers.

### Regras

- Componentes sem estado ou efeitos → Server Components por padrão
- Componentes com interatividade, hooks ou context → `"use client"` explícito
- Chamadas à API sempre via TanStack Query — nunca `fetch` solto em componente
- Estado global de UI (sidebar aberta, tema, etc.) → Zustand
- Validação de formulários → React Hook Form + schema do `packages/shared`
- Nunca importar de `apps/api` ou `apps/mobile` diretamente

---

## apps/mobile — Expo React Native

**App principal do produto.** É onde o usuário final passa todo o tempo: faz onboarding, anamnese, vê treino e dieta, registra refeições e séries, conversa com o assistente de IA.

**Stack:** Expo SDK, React Native, TypeScript, Expo Router, NativeWind, Zustand, TanStack Query

### Arquitetura

Mesma filosofia feature-based do web, adaptada para mobile. Estrutura de rotas:

- `(onboarding)` — slides iniciais (RF01), exibidos só no primeiro acesso
- `(auth)` — login, cadastro, recuperação de senha, OAuth Google
- `(app)` — área autenticada, com tabs: Home, Dieta, Treino, Perfil
- `anamnese/` — formulário multi-step pós-cadastro (RF04)

Cada feature encapsula suas telas, componentes nativos, hooks e navegação local.

### Regras

- Componentes de UI são nativos — sem importações de `packages/ui` (que é exclusivo do web)
- Estilização via **NativeWind** — mesma sintaxe de classes do Tailwind, compila para StyleSheet nativo
- Zustand e TanStack Query com a mesma configuração do web
- Dados sensíveis (tokens de auth, dados de saúde) armazenados em **Expo SecureStore** — nunca em AsyncStorage
- Build e distribuição via **EAS Build** (Expo Application Services)
- Pagamentos no mobile **sempre via IAP** (Google Play Billing / Apple In-App Purchase) — nunca Stripe direto, por política das stores
- Chat IA é um modal acessível das telas de Treino e Dieta (RF11)
- Importar de `packages/shared` para tipos e schemas; nunca de `apps/web` ou `apps/api`

---

## apps/api — NestJS

Responsabilidades: lógica de negócio, persistência, autenticação, integração com provedor de IA e gateways de pagamento. Serve web e mobile via REST.

**Stack:** NestJS, TypeScript, Prisma, Zod, class-validator, JWT, Bull/BullMQ (filas para IA)

### Arquitetura

Modular — cada domínio de negócio é um módulo NestJS independente. Módulos esperados no MVP:

| Módulo | Responsabilidade |
|---|---|
| `auth` | Login (email/senha + OAuth Google), JWT, refresh token, recuperação de senha |
| `users` | CRUD do perfil, atualização de peso, histórico de progressão |
| `anamnese` | Coleta e persistência da anamnese inicial (RF04) |
| `ai-generation` | Orquestra geração de plano via provedor de IA (interface abstrata) |
| `workouts` | Planos de treino, exercícios, divisões |
| `diets` | Planos alimentares, refeições, macros |
| `meal-logs` | Registro diário de refeições (RF09) |
| `workout-logs` | Registro de séries/cargas executadas (RF10) |
| `chat` | Assistente IA conversacional (RF11), histórico de conversas |
| `plans` | Catálogo de planos free/premium |
| `subscriptions` | Estado de assinatura por usuário (ativa, cancelada, expirada) |
| `payments` | Webhooks de Stripe + reconciliação de IAP (Google/Apple) |

Itens compartilhados globalmente (guards, pipes, interceptors, exception filters) ficam em um módulo `shared` interno ao `apps/api`.

O schema do Prisma é a fonte de verdade do banco. Migrations são versionadas e nunca editadas manualmente após geradas.

### Regras

- Um módulo por domínio — sem services importando de módulos não relacionados
- Validação de entrada: **Zod** nos schemas do `packages/shared` + **class-validator** nos DTOs internos
- Autenticação via JWT; guard global aplicado por padrão, rotas públicas marcadas com decorator explícito
- Respostas sempre tipadas — sem `any` em retorno de controller ou service
- Variáveis de ambiente acessadas apenas via `ConfigService` do NestJS — sem `process.env` espalhado
- Documentação da API gerada automaticamente via `@nestjs/swagger` a partir dos decorators

### Caminho de escala

Quando um módulo crescer o suficiente para justificar, introduzir Clean Architecture internamente dentro dele — separando `domain`, `application` e `infrastructure` — sem precisar refatorar o restante da api. A estrutura modular do NestJS já prepara esse movimento.

---

## Integrações externas

### Provedor de IA

A geração de planos e o chat conversacional dependem de um provedor de IA externo. **Não amarrar a um fornecedor específico:** o módulo `ai-generation` expõe a interface `IAiProvider` e a implementação concreta é injetada via DI. Trocar de provedor não pode requerer alterar nenhum outro módulo.

- Chamadas à IA passam por **fila** (Bull/BullMQ) para controlar concorrência e custos (RNF06)
- Timeout configurável; em caso de falha, o usuário pode reprocessar (RF05)
- Toda resposta da IA inclui **disclaimer** obrigatório de que não substitui orientação profissional (RNF08)
- Há moderação para evitar recomendações perigosas (jejuns extremos, cargas inadequadas para iniciantes)

### Pagamentos

- **Web** (`apps/web`, plano premium via site): Stripe Checkout + webhooks
- **Mobile** (`apps/mobile`): IAP nativo — Apple In-App Purchase (iOS) e Google Play Billing (Android)
- O módulo `payments` da api recebe webhooks e mantém o `subscriptions` consistente
- Webhooks são **idempotentes** — uma mesma notificação chegando duas vezes não duplica o efeito

### OAuth Google

Login social via Google OAuth 2.0 nos dois clientes (web + mobile). A api valida o token recebido contra o Google e emite JWT próprio.

---

## LGPD e dados sensíveis

O anui-fit lida com dados de saúde (peso, idade, restrições alimentares, histórico de treino). Tratar como **dados sensíveis** sob a LGPD:

- **Consentimento explícito** coletado no cadastro e na anamnese — sem checkbox marcado por padrão
- Dados sensíveis nunca aparecem em logs (`peso`, `idade`, `restricoes`, payloads de anamnese)
- Mensagens do chat IA podem conter dados sensíveis — armazenar criptografadas em repouso
- Endpoint de exportação e exclusão de dados pessoais (direito do titular) na api
- Tokens de auth e dados pessoais no mobile sempre em **Expo SecureStore**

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
- Mobile usa SecureStore para tokens e dados sensíveis — nunca AsyncStorage
- Schemas Zod em `packages/shared` são a fonte de verdade dos contratos — não duplicar tipos manualmente nos apps
- Provedor de IA é injetado via interface `IAiProvider` — não acoplar a um fornecedor específico
- Pagamentos no mobile via IAP — nunca Stripe direto (política das stores)
- Disclaimer e moderação são obrigatórios em qualquer resposta da IA (RNF08)
