# AGENTS.md — apps/api

Backend NestJS responsável por toda a lógica de negócio, persistência e autenticação. Serve web e mobile via REST. Leia antes de criar ou editar qualquer arquivo neste app.

---

## Responsabilidades

- API REST consumida por `apps/web` e `apps/mobile`
- Autenticação e autorização (JWT + roles)
- Persistência via Prisma ORM
- Validação de todas as entradas
- Documentação automática via Swagger

---

## Stack

- **NestJS** com arquitetura modular
- **TypeScript** — sem `any`, sem type assertions desnecessárias
- **Prisma** como ORM — schema como fonte de verdade do banco
- **Zod** para validação de contratos (schemas de `packages/shared`)
- **class-validator** e **class-transformer** para validação de DTOs internos
- **JWT** para autenticação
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
- Rotas públicas marcadas explicitamente com o decorator `@Public()`
- Controle de acesso por papel via decorator `@Roles()` + `RolesGuard`
- Nunca implemente lógica de autorização dentro do service — isso é responsabilidade dos guards

---

## Regras de banco de dados

- O schema do Prisma (`prisma/schema.prisma`) é a única fonte de verdade do banco
- Migrations geradas via `prisma migrate dev` — nunca edite arquivos de migration já commitados
- Nunca use `prisma.$executeRaw` sem revisão explícita de segurança (risco de SQL injection)
- Transações para operações que modificam múltiplas entidades
- Sem lógica de negócio dentro das queries Prisma — transformações acontecem no service

---

## Regras de configuração

- Variáveis de ambiente acessadas exclusivamente via `ConfigService` do NestJS
- Nunca use `process.env` diretamente fora do módulo de configuração
- Todas as variáveis necessárias documentadas no `.env.example` na raiz do app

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

## Caminho de escala

Quando um módulo crescer o suficiente para justificar isolamento maior, introduza Clean Architecture internamente dentro dele — separando `domain/`, `application/` e `infrastructure/`. Essa mudança é cirúrgica e não afeta os outros módulos. Não aplique essa estrutura preventivamente em módulos simples.

---

## Convenções

- Nomes de arquivos em `kebab-case` com sufixo descritivo: `.controller.ts`, `.service.ts`, `.module.ts`, `.dto.ts`, `.guard.ts`
- Classes em `PascalCase`
- Métodos de service em `camelCase` com nomes que descrevem a ação de negócio (ex: `enrollStudent`, não `create`)
- Testes unitários ao lado do arquivo testado com sufixo `.spec.ts`
- Testes e2e em pasta `test/` na raiz do app
