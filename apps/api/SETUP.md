# apps/api — Setup e Primeiro Run

## Estrutura criada

A estrutura base do backend NestJS foi criada conforme o plano. Todos os arquivos listados abaixo foram gerados:

### Configuração de build
- `tsconfig.json` — TypeScript com `experimentalDecorators` ativado
- `jest.config.ts` — Jest com ts-jest e cobertura mínima de 60%
- `nest-cli.json` — CLI NestJS configurado

### Infraestrutura e Config
- `prisma/schema.prisma` — Schema Prisma com User e Role enums (esqueleto)
- `src/config/env.schema.ts` — Validação Zod de variáveis de ambiente
- `src/config/config.module.ts` — Módulo de configuração global
- `.env` — Arquivo de variáveis locais (preenchido com placeholders)

### Prisma Service
- `src/prisma/prisma.service.ts` — Client Prisma global
- `src/prisma/prisma.module.ts` — Módulo Prisma (`@Global()`)

### Shared Module (guards, filters, decorators)
- `src/shared/decorators/public.decorator.ts` — `@Public()` para rotas públicas
- `src/shared/decorators/roles.decorator.ts` — `@Roles()` para RBAC
- `src/shared/decorators/current-user.decorator.ts` — `@CurrentUser()` param decorator
- `src/shared/guards/jwt-auth.guard.ts` — Guard JWT global com bypass de rotas públicas
- `src/shared/guards/roles.guard.ts` — Guard de papéis de usuário
- `src/shared/filters/all-exceptions.filter.ts` — Filtro de exceções global (envelope de erro)
- `src/shared/errors/business.exception.ts` — Classe base para exceções de negócio
- `src/shared/errors/error-codes.ts` — Catálogo de error codes
- `src/shared/shared.module.ts` — Módulo compartilhado (`@Global()`)

### 12 Módulos de domínio (stubs)
Cada módulo tem estrutura mínima: `.module.ts`, `.controller.ts`, `.service.ts` e pasta `dto/` vazia.

| Módulo | Rotas públicas | Descrição |
|---|---|---|
| `auth` | `register`, `login`, `google`, `forgot-password`, `reset-password` | Autenticação |
| `users` | nenhuma | Perfil e histórico |
| `anamnese` | nenhuma | Coleta inicial |
| `ai-generation` | nenhuma | Orquestração de IA |
| `workouts` | nenhuma | Planos e exercícios |
| `diets` | nenhuma | Planos alimentares |
| `meal-logs` | nenhuma | Logs de refeições |
| `workout-logs` | nenhuma | Logs de séries |
| `chat` | nenhuma | Chat IA |
| `plans` | nenhuma | Catálogo de planos |
| `subscriptions` | nenhuma | Estado de assinatura |
| `payments` | `stripe-webhook`, `iap-notification` | Webhooks de pagamentos |

### Bootstrap
- `src/main.ts` — Entrada da aplicação (configuração de CORS, Swagger, pipes, filters)
- `src/app.module.ts` — Módulo raiz que importa todos os 12 módulos

## Pré-requisitos para rodar

1. **Docker com Postgres e Redis**:
   ```bash
   cd /home/pedro/projects/personal/anui-fit
   docker compose up -d
   ```

2. **Dependências instaladas** (já feito):
   ```bash
   npm install --legacy-peer-deps
   ```

3. **.env preenchido** (já existe em `apps/api/.env` com placeholders)

## Primeiro run

```bash
cd apps/api

# Executar migrations Prisma (cria o banco e tabelas)
npx prisma migrate dev --name init

# Rodar a API em dev
npm run dev
```

A API estará disponível em:
- **Base**: http://localhost:3333
- **API**: http://localhost:3333/api
- **Swagger**: http://localhost:3333/api/docs

## Verificação (já passou)

✅ `npm run type-check` — Sem erros TypeScript  
✅ `npm run build` — Build compilado com sucesso  
✅ `npx prisma validate` — Schema Prisma válido  
✅ `npm test -- --listTests` — Jest descobriu 0 testes (esperado, nenhum ainda escrito)  

## Próximos passos

1. Implementar o módulo `auth` (login, registro, JWT)
2. Implementar o módulo `users` (perfil, weight update)
3. Preencher o schema do Prisma com os outros models (Anamnese, WorkoutPlan, etc.)
4. Implementar os demais módulos conforme as RFs
