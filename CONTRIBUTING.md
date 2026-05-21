# CONTRIBUTING.md — anui-fit

Guia para configurar o ambiente local, rodar os apps e contribuir com o projeto.

> Para arquitetura técnica veja [`AGENTS.md`](./AGENTS.md). Para contexto de produto veja [`PRODUCT.md`](./PRODUCT.md).

---

## Pré-requisitos

| Ferramenta | Versão mínima | Por quê |
|---|---|---|
| **Node.js** | 20.x | Runtime de todos os apps |
| **npm** | 10.x | Gerenciador de pacotes (workspaces) |
| **Docker** + Docker Compose | qualquer recente | Subir Postgres local (e Redis quando aplicável) |
| **Git** | 2.x | Controle de versão |
| **Expo CLI** | última | `apps/mobile` — `npm i -g expo-cli` |
| **EAS CLI** | última | Builds do mobile — `npm i -g eas-cli` |

Opcional mas recomendado:

- **PostgreSQL client** (`psql`, DBeaver, TablePlus) para inspecionar o banco
- **VSCode** com extensões: ESLint, Prettier, Prisma, Tailwind CSS IntelliSense

---

## Setup inicial

```bash
# 1. Clonar
git clone https://github.com/pedroHen14/anui-fit.git
cd anui-fit

# 2. Instalar dependências (npm workspaces resolve apps + packages)
npm install

# 3. Copiar arquivos de ambiente
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env.local
cp apps/mobile/.env.example apps/mobile/.env

# 4. Subir Postgres (e Redis se aplicável) via Docker
docker compose up -d

# 5. Rodar migrations e seed da api
cd apps/api
npx prisma migrate dev
npx prisma db seed   # se houver seed configurado
cd ../..

# 6. Rodar tudo em dev (Turborepo)
npm run dev
```

---

## Variáveis de ambiente

Cada app tem seu `.env.example` com a lista completa. Resumo do que cada um precisa:

### `apps/api/.env`
- `DATABASE_URL` — string de conexão Postgres
- `JWT_SECRET` / `JWT_REFRESH_SECRET` / `JWT_EXPIRES_IN` / `JWT_REFRESH_EXPIRES_IN`
- `GOOGLE_OAUTH_CLIENT_ID` / `GOOGLE_OAUTH_CLIENT_SECRET`
- `AI_PROVIDER` (placeholder até definirmos o provedor) + chave da API correspondente
- `REDIS_URL` (para BullMQ)
- `STRIPE_SECRET_KEY` / `STRIPE_WEBHOOK_SECRET`
- `APPLE_IAP_SHARED_SECRET` / `GOOGLE_PLAY_SERVICE_ACCOUNT_JSON_PATH`
- `MAIL_*` — provedor de envio de e-mail (confirmação de cadastro, reset de senha)

### `apps/web/.env.local`
- `NEXT_PUBLIC_API_URL`
- `NEXT_PUBLIC_GOOGLE_OAUTH_CLIENT_ID`
- `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`

### `apps/mobile/.env`
- `EXPO_PUBLIC_API_URL`
- `EXPO_PUBLIC_GOOGLE_OAUTH_CLIENT_ID`

> **Atenção:** Nunca commitar `.env` real. O `.gitignore` da raiz já ignora.

---

## Docker Compose

`docker-compose.yml` na raiz sobe os serviços de infraestrutura local:

- **Postgres 16** — porta `5432`, volume persistente `pgdata`
- **Redis 7** — porta `6379` (necessário para filas BullMQ na api)

```bash
docker compose up -d        # subir em background
docker compose ps           # ver status
docker compose logs -f      # ver logs
docker compose down         # parar (mantém volumes)
docker compose down -v      # parar e apagar volumes
```

---

## Comandos comuns

Rodar a partir da raiz (Turborepo orquestra):

| Comando | O que faz |
|---|---|
| `npm run dev` | Roda todos os apps em modo dev |
| `npm run build` | Build de todos os apps e packages |
| `npm run test` | Roda toda a suíte de testes |
| `npm run lint` | Lint em todo o monorepo |
| `npm run type-check` | Type-check em todo o monorepo |

Rodar app específico:

```bash
npm run dev --workspace=@repo/api
npm run dev --workspace=@repo/web
npm run dev --workspace=@repo/mobile
```

### apps/api — comandos Prisma

```bash
cd apps/api
npx prisma migrate dev --name <nome_descritivo>   # criar/aplicar migration
npx prisma migrate deploy                          # aplicar migrations em prod
npx prisma generate                                # regenerar client
npx prisma studio                                  # abrir GUI do banco
```

### apps/mobile — Expo

```bash
cd apps/mobile
npx expo start          # dev server
npx expo run:ios        # rodar no iOS simulator
npx expo run:android    # rodar no Android emulator
eas build --profile development --platform ios   # build dev
```

---

## Git workflow

Padrão **trunk-based** com **Conventional Commits**.

### Branches

- `main` — branch principal, sempre estável e deployável
- Feature/fix branches saem de `main`, vivem **pouco tempo** (idealmente <2 dias), e voltam para `main` via PR
- Nomes de branch: `feat/anamnese-form`, `fix/jwt-refresh-rotation`, `chore/update-deps`, `docs/contributing-guide`

### Commits

Padrão **Conventional Commits**:

```
<tipo>(<escopo opcional>): <descrição curta>

[corpo opcional]

[rodapé opcional]
```

Tipos comuns:

| Tipo | Quando usar |
|---|---|
| `feat` | Nova funcionalidade |
| `fix` | Correção de bug |
| `chore` | Tarefas de manutenção (deps, configs, build) |
| `docs` | Apenas documentação |
| `refactor` | Refatoração sem mudança de comportamento |
| `test` | Adicionar/ajustar testes |
| `style` | Formatação, semicolons, etc. (sem mudança de lógica) |
| `perf` | Melhoria de performance |
| `ci` | Mudanças em CI/CD |

Exemplos:

```
feat(anamnese): add multi-step form with progress indicator
fix(auth): rotate refresh token on each use
chore: bump turbo to 1.13
docs(product): clarify free plan limits
```

### Pull Requests

- Título no formato Conventional Commits
- Descrição: o **que** mudou e **por quê**, não como
- Screenshots/vídeos quando houver mudança de UI
- Checklist obrigatório:
  - [ ] Testes adicionados ou atualizados
  - [ ] Type-check passa (`npm run type-check`)
  - [ ] Lint passa (`npm run lint`)
  - [ ] Swagger atualizado (se mudou contrato da api)
  - [ ] `.env.example` atualizado (se adicionou env var)
- Pelo menos **1 aprovação** antes de merge
- Estratégia de merge: **squash** (mantém histórico de `main` limpo)

---

## Testes

| App | Ferramenta | Padrão de arquivo |
|---|---|---|
| `apps/api` | Jest | `*.spec.ts` (unit), `test/` (e2e) |
| `apps/web` | Vitest + Testing Library + MSW | `*.test.ts(x)` |
| `apps/mobile` | Vitest + RN Testing Library | `*.test.ts(x)` |
| `packages/shared` | Vitest | `*.test.ts` |

Rodar:

```bash
npm run test                  # todos
npm run test --workspace=@repo/api
```

Cobertura mínima esperada:
- `apps/api`: 70% em services, 60% global
- `apps/web` / `apps/mobile`: 60% em hooks/utils

Detalhes específicos em cada `AGENTS.md` de app.

---

## Migrations Prisma

- **Sempre** gerar com `prisma migrate dev --name <descrição>`
- Nunca editar manualmente uma migration já commitada
- Após pull de mudanças que incluem migrations: `cd apps/api && npx prisma migrate dev`
- Em produção: `npx prisma migrate deploy` (sem prompts)
- Mudanças destrutivas (drop, rename de coluna com dados) → criar migration manual de copy + dual-write antes

---

## Troubleshooting

**Postgres não sobe na porta 5432**
- Verifique se já tem outro Postgres rodando localmente. Pare-o ou mude a porta no `docker-compose.yml`.

**`prisma migrate dev` falha com "shadow database"**
- O Postgres do Docker precisa permitir criação de databases pelo user. O `docker-compose.yml` do projeto já configura isso. Confirme que está usando o container correto.

**`.env` não está sendo lido pelo NestJS**
- Confirme que está em `apps/api/.env` (e não na raiz). O NestJS ConfigModule é carregado com `envFilePath: '.env'` relativo ao app.

**Expo: "Network response timed out"**
- O `EXPO_PUBLIC_API_URL` precisa ser o IP da sua máquina na rede local (não `localhost`), pois o app roda no celular. Use `ipconfig`/`ifconfig` para descobrir.

**EAS Build falha com "Apple credentials not found"**
- Rode `eas login` e `eas credentials` para configurar. Documentação: https://docs.expo.dev/eas/

**Erro de tipos depois de mudar `packages/shared`**
- Rode `npm run build --workspace=@repo/shared` para regerar os tipos compilados.

---

## Onde pedir ajuda

- **Bugs e features**: GitHub Issues
- **Discussões de arquitetura**: GitHub Discussions ou PR de RFC
- **Mudanças em decisões inalteráveis** (ver `AGENTS.md`): abrir issue de proposta antes de codar
