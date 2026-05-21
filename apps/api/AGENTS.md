# AGENTS.md — apps/api

Backend NestJS do anui-fit. Responsável por lógica de negócio, persistência, autenticação, integração com provedor de IA e gateways de pagamento. Serve web e mobile via REST.

Leia antes de criar ou editar qualquer arquivo neste app. Para contexto de produto, veja [`PRODUCT.md`](../../PRODUCT.md).

---

## Responsabilidades

- API REST consumida por `apps/web` (backoffice + landing) e `apps/mobile` (app principal)
- Autenticação (email/senha + OAuth Google) e autorização (JWT + roles)
- Persistência via Prisma ORM
- Validação de todas as entradas
- Orquestração de geração de planos por IA (com filas)
- Recebimento e reconciliação de pagamentos (Stripe + IAP)
- Documentação automática via Swagger

---

## Módulos esperados no MVP

| Módulo | Responsabilidade |
|---|---|
| `auth` | Login email/senha, OAuth Google, JWT, refresh token, recuperação de senha |
| `users` | Perfil, atualização de peso, histórico de progressão |
| `anamnese` | Coleta e persistência da anamnese inicial (RF04) |
| `ai-generation` | Orquestra geração de plano via `IAiProvider` (interface), gerencia filas |
| `workouts` | Planos de treino gerados, exercícios, divisões |
| `diets` | Planos alimentares, refeições, macros |
| `meal-logs` | Registro diário de refeições (RF09) |
| `workout-logs` | Registro de séries/cargas executadas (RF10) |
| `chat` | Assistente IA conversacional (RF11), histórico persistido por usuário |
| `plans` | Catálogo de planos free/premium e seus limites |
| `subscriptions` | Estado de assinatura por usuário |
| `payments` | Webhooks Stripe + reconciliação IAP |

Cada módulo é independente e tem seu próprio controller, service, DTOs e module file.

---

## Stack

- **NestJS** com arquitetura modular
- **TypeScript** — sem `any`, sem type assertions desnecessárias
- **Prisma** como ORM — schema como fonte de verdade do banco
- **Zod** para validação de contratos (schemas de `packages/shared`)
- **class-validator** e **class-transformer** para validação de DTOs internos
- **JWT** + **Passport** (estratégias `jwt` e `google-oauth20`)
- **BullMQ** + Redis para filas (geração IA, jobs assíncronos)
- **@nestjs/swagger** para documentação

---

## Arquitetura modular

Cada domínio de negócio é um módulo NestJS independente contendo seu próprio controller, service, DTOs e module file. Módulos não devem importar diretamente o service de outro módulo — se precisar de dados de outro domínio, exponha via método no service e importe o módulo inteiro.

Itens compartilhados globalmente dentro da api (guards, pipes, interceptors, filters, decorators) ficam em um módulo `shared` interno — nunca duplicados em módulos de domínio.

---

## Regras de validação

- Toda entrada de controller é validada por um DTO com `class-validator`
- O `ValidationPipe` global está habilitado com `whitelist: true` e `forbidNonWhitelisted: true` — campos não declarados no DTO são automaticamente removidos
- Schemas Zod de `packages/shared` são usados para validar e tipar os dados nos services quando há contrato compartilhado com os clientes
- Nunca confie em dados de entrada sem validação — mesmo vindos de outros serviços internos

---

## Regras de autenticação

- `JwtAuthGuard` aplicado globalmente — todas as rotas são protegidas por padrão
- Rotas públicas marcadas explicitamente com o decorator `@Public()` (ex: login, cadastro, webhooks de pagamento)
- Controle de acesso por papel via decorator `@Roles()` + `RolesGuard` (`user`, `admin`)
- Nunca implemente lógica de autorização dentro do service — isso é responsabilidade dos guards
- Senhas armazenadas com **bcrypt** ou **Argon2** (RNF04)
- Refresh token com rotação a cada uso

---

## Regras de banco de dados

- O schema do Prisma (`prisma/schema.prisma`) é a única fonte de verdade do banco
- Migrations geradas via `prisma migrate dev` — nunca edite arquivos de migration já commitados
- Nunca use `prisma.$executeRaw` sem revisão explícita de segurança (risco de SQL injection)
- Transações para operações que modificam múltiplas entidades
- Sem lógica de negócio dentro das queries Prisma — transformações acontecem no service

---

## Regras de integração com IA

O módulo `ai-generation` é o único ponto de contato com o provedor de IA. Os demais módulos consomem seus métodos.

- **Interface `IAiProvider`** define os métodos esperados (`generateWorkoutPlan`, `generateDietPlan`, `chatCompletion`)
- A implementação concreta (OpenAI, Anthropic, Gemini, etc.) é injetada via DI no módulo
- **Trocar de provedor não pode requerer alterar outros módulos**
- Chamadas longas (geração de plano) passam por fila **BullMQ** — o controller responde imediatamente com um `jobId`, o cliente faz polling ou recebe via WebSocket
- Timeout configurável por chamada
- Em caso de falha, o usuário pode reprocessar (RF05)
- Toda resposta da IA inclui **disclaimer** obrigatório (RNF08) — injetado no service, não confiar que o provider envia
- Moderação de respostas: bloquear recomendações perigosas (jejuns extremos, cargas inadequadas)

---

## Regras de pagamentos

- Webhook de Stripe é rota **pública** (`@Public()`) mas valida assinatura HMAC do header
- Webhooks são **idempotentes** — usar o `event.id` do Stripe / `transactionId` do IAP como chave de deduplicação
- IAP recebe **server notifications** de Apple/Google e atualiza `subscriptions`
- Estado de assinatura: `active`, `canceled`, `expired`, `grace_period`
- Nunca confie no cliente para atualizar status de assinatura — sempre verificar via webhook/notification

---

## Regras de configuração

- Variáveis de ambiente acessadas exclusivamente via `ConfigService` do NestJS
- Nunca use `process.env` diretamente fora do módulo de configuração
- Todas as variáveis necessárias documentadas no `.env.example` na raiz do app
- Configuração validada no boot via Zod — app não sobe se faltar env obrigatória

---

## LGPD

- Dados sensíveis (peso, idade, restrições, payload de anamnese) **nunca aparecem em logs**
- Mensagens do chat IA armazenadas com criptografia em repouso
- Endpoint de exportação e exclusão de dados pessoais por usuário (direito do titular)
- Consentimento de LGPD persistido com timestamp em `users.consents`

---

## Regras de importação

```
✅ Pode importar de:
   packages/shared
   packages/config

❌ Nunca importar de:
   apps/web
   apps/mobile
   packages/ui
```

---

## Swagger

- Todos os controllers anotados com `@ApiTags()`
- Todos os endpoints com `@ApiOperation()` descrevendo o que fazem
- DTOs de request e response anotados com `@ApiProperty()`
- Disponível em `/api/docs` no ambiente de desenvolvimento

---

## Testes

- Ferramenta: **Jest** (padrão NestJS)
- Localização:
  - Unit: `.spec.ts` ao lado do arquivo testado
  - E2E: pasta `test/` na raiz do app
- Construção de módulos de teste via `Test.createTestingModule`
- Mock de Prisma com **`jest-mock-extended`** (`mockDeep<PrismaClient>()`)
- Mock de filas BullMQ com `getQueueToken`
- Mock de `IAiProvider` em todos os testes que envolvem geração — nunca chamar IA real em CI
- **Cobertura mínima**: 70% em services, 60% no app como um todo
- Testes não dependem da ordem de execução nem de banco real (exceto e2e específicos)

---

## Tratamento de erros

Padrão único em todo o app.

### Envelope de resposta de erro

```json
{
  "statusCode": 422,
  "message": "Email já cadastrado",
  "errorCode": "AUTH_EMAIL_ALREADY_EXISTS",
  "timestamp": "2026-05-21T12:00:00.000Z",
  "path": "/auth/register"
}
```

### Regras

- Um **exception filter global** captura todas as exceções e formata o envelope
- Erros de negócio extendem `BusinessException` (que extende `HttpException`) e definem `errorCode` único — cada `errorCode` é uma constante exportada do módulo
- **Nunca lançar `Error` ou string solta** dentro de service/controller — sempre uma `BusinessException` ou subclasse do NestJS (`NotFoundException`, `UnauthorizedException`, etc.)
- `errorCode` é a chave estável para o frontend mapear mensagens (i18n-ready)
- Erros de validação do `ValidationPipe` retornam `VALIDATION_ERROR` com array de campos
- Stack trace só vai para o logger interno; nunca exposto no payload de resposta

### Catálogo de errorCodes

Mantido em `apps/api/src/shared/errors/error-codes.ts` — adicionar novo código requer atualização desse arquivo + revisão em PR.

---

## Caminho de escala

Quando um módulo crescer o suficiente para justificar isolamento maior, introduza Clean Architecture internamente dentro dele — separando `domain/`, `application/` e `infrastructure/`. Essa mudança é cirúrgica e não afeta os outros módulos. Não aplique essa estrutura preventivamente em módulos simples.

---

## Convenções

- Nomes de arquivos em `kebab-case` com sufixo descritivo: `.controller.ts`, `.service.ts`, `.module.ts`, `.dto.ts`, `.guard.ts`
- Classes em `PascalCase`
- Métodos de service em `camelCase` com nomes que descrevem a ação de negócio (ex: `generateWorkoutPlan`, `registerMealLog`)
- Testes unitários ao lado do arquivo testado com sufixo `.spec.ts`
- Testes e2e em pasta `test/` na raiz do app
