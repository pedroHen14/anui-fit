# AGENTS.md — apps/mobile

App Expo React Native do anui-fit. É o **app principal do produto** — onde o usuário final passa todo o tempo: onboarding, anamnese, visualização e registro de treinos/dieta, chat com IA e gestão de assinatura.

Leia antes de criar ou editar qualquer arquivo neste app. Para contexto de produto, veja [`PRODUCT.md`](../../PRODUCT.md).

---

## Responsabilidades

Cobre todos os fluxos do usuário final descritos nos RFs do `PRODUCT.md`:

- Onboarding multi-step (RF01)
- Cadastro e login (email/senha + Google OAuth) (RF02, RF03)
- Anamnese inicial (RF04)
- Visualização do plano de treino e dieta gerados por IA (RF06, RF07, RF08)
- Registro de refeições e treinos executados (RF09, RF10)
- Chat IA conversacional (modal) (RF11)
- Perfil e progressão (RF12)
- Planos e pagamentos via IAP (RF13)

---

## Stack

- **Expo SDK** com **React Native**
- **TypeScript** — sem `any`, sem type assertions desnecessárias
- **Expo Router** para navegação (file-based, mesma convenção do Next.js App Router)
- **NativeWind** para estilização (sintaxe Tailwind compilada para StyleSheet nativo)
- **Zustand** para estado global de UI
- **TanStack Query** para todas as chamadas ao servidor
- **Expo SecureStore** para persistência de dados sensíveis (tokens, dados de saúde)
- **Expo IAP** (`expo-in-app-purchases` ou `react-native-iap`) para assinaturas
- **Expo AuthSession** para OAuth Google

---

## Arquitetura de rotas

Expo Router com file-based routing. Estrutura:

```
app/
  _layout.tsx              → Provider raiz (Query, Theme, Auth check)
  (onboarding)/            → Slides iniciais (RF01) — só no primeiro acesso
    _layout.tsx
    index.tsx
  (auth)/                  → Login, cadastro, recuperação
    _layout.tsx
    login.tsx
    register.tsx
    forgot-password.tsx
  anamnese/                → Multi-step pós-cadastro (RF04)
    _layout.tsx
    [step].tsx
  (app)/                   → Área autenticada com tabs
    _layout.tsx            → Verifica sessão, redireciona se não logado
    (tabs)/
      _layout.tsx          → Tab navigator
      index.tsx            → Home (RF06)
      diet.tsx             → Dieta (RF07, RF09)
      workout.tsx          → Treino (RF08, RF10)
      profile.tsx          → Perfil (RF12)
    chat.tsx               → Modal de chat IA (RF11) — acessível das tabs
    plans.tsx              → Tela de planos e pagamentos (RF13)
```

Cada feature encapsula suas telas, componentes nativos, hooks e navegação local.

---

## Regras de componentes

- Todos os componentes são nativos — use `View`, `Text`, `Pressable`, `ScrollView`, `FlatList`, etc.
- **Nunca importe componentes de `packages/ui`** — esse pacote contém componentes DOM (web only)
- Crie os componentes de UI dentro do próprio app (em `components/`) ou em `packages/ui-native` quando houver necessidade futura de compartilhamento entre múltiplos apps mobile

---

## Regras de dados

- Toda chamada à API passa por **TanStack Query** — sem `fetch` solto em componente ou screen
- Mutations usam `useMutation` com invalidação explícita de queries relacionadas
- Respostas da API são sempre validadas com o schema Zod correspondente de `packages/shared` antes de usar
- Geração de plano (RF05) é assíncrona: a api retorna `jobId` e o app faz polling até `done` ou `failed`

---

## Regras de autenticação e segurança

- Tokens JWT armazenados exclusivamente em **Expo SecureStore** — nunca em AsyncStorage, nunca em variáveis de módulo persistidas entre sessões
- Refresh token rotacionado a cada uso (resposta da api)
- Ao fazer logout, limpar SecureStore imediatamente
- Nunca logue tokens, dados de saúde ou conteúdo de chat no console
- OAuth Google via `expo-auth-session` — o app envia o `idToken` para a api validar

---

## LGPD e dados sensíveis

Dados de saúde (peso, idade, restrições alimentares, histórico de treino) são **sensíveis** sob LGPD. No mobile:

- Consentimento explícito coletado no cadastro e na anamnese (sem checkbox marcado por padrão)
- Dados sensíveis em cache (TanStack Query) **não** devem ser persistidos em disco — apenas em memória durante a sessão
- Mensagens do chat IA **não** ficam em AsyncStorage; ou em SecureStore criptografado ou só em memória
- Tela de perfil deve ter opção de **exportar e excluir dados** (chamando a api)

---

## Regras de estado

- **Zustand** apenas para estado de UI global (tema, estado de onboarding, drawer/modal global)
- Dados do servidor pertencem ao TanStack Query — não duplique no Zustand
- Stores do Zustand ficam em `shared/stores/` dentro do app

---

## Regras de importação

```
✅ Pode importar de:
   packages/shared
   packages/config

❌ Nunca importar de:
   apps/api
   apps/web
   packages/ui
```

---

## Chat IA (RF11)

- Acessível como **modal** a partir das telas de Dieta e Treino (botão flutuante)
- Mensagens enviadas via TanStack Query (mutation com streaming opcional)
- Histórico persistido na api por usuário; carregado ao abrir o modal
- Toda resposta deve renderizar o **disclaimer** (RNF08) — vem da api, não inventar no client
- Estado de "IA digitando..." enquanto aguarda resposta

---

## Pagamentos e assinaturas (RF13)

- **Sempre via IAP** — Apple In-App Purchase (iOS) e Google Play Billing (Android)
- **Nunca usar Stripe direto no mobile** (política das stores)
- Após confirmação da compra pelo SDK do IAP, enviar o recibo para a api validar
- A api é a fonte de verdade do status de assinatura — o app sempre lê de lá, nunca confia em estado local
- Limites do plano free (RNF10): regenerar plano, número de mensagens IA — exibir indicadores claros no UI

---

## Navegação

- Expo Router com file-based routing — cada arquivo em `app/` é uma rota
- Autenticação verificada no layout raiz do grupo `(app)` — redireciona para `(auth)` se não logado
- Deep links configurados no `app.json`
- Onboarding `(onboarding)` exibido apenas no primeiro acesso (flag em SecureStore)

---

## Build e distribuição

- Build via **EAS Build** — não buildar localmente para distribuição
- Variáveis de ambiente gerenciadas via `eas.json` e `app.config.ts` — nunca hardcoded
- Perfis de build: `development`, `preview` e `production` configurados no `eas.json`
- Compatibilidade mínima: Android 8.0+ / iOS 14+ (RNF03)

---

## Testes

- Ferramenta: **Vitest** + **React Native Testing Library**
- Padrão de arquivo: `.test.tsx` ou `.test.ts` ao lado do arquivo testado
- Mock de módulos Expo via `vi.mock('expo-secure-store', ...)` etc.
- Mock de TanStack Query com `QueryClientProvider` em `renderHook`
- **Cobertura mínima**: 60% em hooks, services e utils. Telas com snapshot para detectar regressões visuais
- Nunca chamar IA real ou api real em testes — sempre mockar

---

## Tratamento de erros

Padrão consistente com a api (envelope `{ statusCode, message, errorCode, ... }`).

### Regras

- Erros de mutation/query exibidos via **toast nativo** (biblioteca: `react-native-toast-message` ou similar)
- Erros não capturados em árvore de componentes → **Error Boundary** no layout raiz de cada grupo (`(app)/_layout.tsx`, `(auth)/_layout.tsx`)
- `errorCode` da api mapeado para mensagens via dicionário em `shared/errors/messages.ts` (i18n-ready)
- Erros de rede (timeout, sem conexão) tratados separadamente com mensagem amigável e botão de retry
- Falha na geração de IA (RF05) abre tela específica com botão "Tentar novamente"
- Nunca exibir `stack trace` ou `errorCode` cru para o usuário — sempre mensagem traduzida

---

## Convenções

- Nomes de arquivos e pastas em `kebab-case`
- Componentes exportados em `PascalCase`
- Hooks sempre com prefixo `use`
- Screens (`app/`) não contêm JSX além do componente raiz da rota — delegam para componentes da feature
- Testes unitários ao lado do arquivo testado com sufixo `.test.ts(x)`
