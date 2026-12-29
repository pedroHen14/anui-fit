# anui-fit Mobile

App mobile principal do anui-fit — onde o usuário final interage com onboarding, anamnese, visualização de planos de treino e dieta, registro de atividades, chat com IA e gestão de assinatura.

## Stack

- **Expo SDK 50** com **React Native 0.73**
- **TypeScript** — sem `any`, sem type assertions desnecessárias
- **Expo Router** — navegação file-based (mesma convenção do Next.js App Router)
- **NativeWind** — estilização Tailwind compilada para StyleSheet nativo
- **Zustand** — estado global de UI
- **TanStack Query** — sincronização de dados do servidor
- **Expo SecureStore** — persistência criptografada de tokens e dados sensíveis
- **Expo IAP** — assinaturas (Apple In-App Purchase / Google Play Billing)
- **Expo AuthSession** — OAuth Google

## Setup

```bash
npm install
expo start
```

Rodar no iOS:
```bash
expo run:ios
```

Rodar no Android:
```bash
expo run:android
```

## Estrutura de pastas

```
app/
  _layout.tsx           → Providers (Query, Theme, Auth)
  (onboarding)/         → Slides iniciais
  (auth)/               → Login, cadastro, recuperação
  (app)/                → Área autenticada com tabs
  anamnese/             → Formulário multi-step
src/
  config/               → Variáveis de ambiente
  lib/                  → Bibliotecas (query-client, api-client)
  hooks/                → Custom hooks
  providers/            → Context providers
  stores/               → Zustand stores
  components/           → Componentes reutilizáveis
  utils/                → Funções utilitárias
  types/                → Type definitions
```

Veja [`AGENTS.md`](./AGENTS.md) para arquitetura completa.

## Desenvolvimento

- Lint: `npm run lint`
- Type-check: `npm run type-check`
- Testes: `npm run test`

## Build

Builds via EAS (Expo Application Services):

```bash
eas build --profile development --platform ios
eas build --profile development --platform android
eas build --profile production --platform ios
eas build --profile production --platform android
```

Configure `eas.json` e credenciais via `eas login` e `eas credentials`.

## Variáveis de ambiente

Copie `.env.example` para `.env`:

```bash
cp .env.example .env
```

Preencha com:
- `EXPO_PUBLIC_API_URL` — URL da API (use IP local para device físico, não localhost)
- `EXPO_PUBLIC_GOOGLE_OAUTH_CLIENT_ID` — Google OAuth client ID
- `EXPO_PUBLIC_IOS_BUNDLE_ID` — Bundle ID para iOS
- `EXPO_PUBLIC_ANDROID_PACKAGE` — Package name para Android

## Requisitos RFs implementados

- **RF01** — Onboarding multi-step
- **RF02, RF03** — Autenticação (email/senha + OAuth)
- **RF04** — Anamnese inicial
- **RF06-RF08** — Visualização de plano de treino e dieta
- **RF09, RF10** — Registro de refeições e treinos
- **RF11** — Chat IA conversacional (modal)
- **RF12** — Perfil e progressão
- **RF13** — Assinaturas e pagamentos via IAP

## Mais informações

- Arquitetura: [`AGENTS.md`](./AGENTS.md)
- Produto: [`PRODUCT.md`](../../PRODUCT.md)
- Contribuição: [`CONTRIBUTING.md`](../../CONTRIBUTING.md)
