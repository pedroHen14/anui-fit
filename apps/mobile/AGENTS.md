# AGENTS.md — apps/mobile

App Expo React Native responsável pelo portal do aluno e do instrutor. Leia antes de criar ou editar qualquer arquivo neste app.

---

## Responsabilidades

- Portal do aluno — acesso a cursos, progresso, conteúdos e notificações
- Portal do instrutor — acompanhamento de turmas e alunos

---

## Stack

- **Expo SDK** com **React Native**
- **TypeScript** — sem `any`, sem type assertions desnecessárias
- **Expo Router** para navegação (file-based, mesma convenção do Next.js App Router)
- **NativeWind** para estilização (sintaxe Tailwind compilada para StyleSheet nativo)
- **Zustand** para estado global de UI
- **TanStack Query** para todas as chamadas ao servidor
- **Expo SecureStore** para persistência de dados sensíveis

---

## Regras de componentes

- Todos os componentes são nativos — use `View`, `Text`, `Pressable`, `ScrollView`, etc.
- Nunca importe componentes de `packages/ui` — esse pacote contém componentes DOM (web only)
- Crie os componentes de UI necessários dentro do próprio app ou em `packages/ui-native` quando houver necessidade de compartilhamento futuro entre múltiplos apps mobile

---

## Regras de dados

- Toda chamada à API passa por **TanStack Query** — sem `fetch` solto em componente ou screen
- Mutations usam `useMutation` com invalidação explícita de queries relacionadas
- Respostas da API são sempre validadas com o schema Zod correspondente de `packages/shared` antes de usar

---

## Regras de autenticação e segurança

- Tokens JWT armazenados exclusivamente em **Expo SecureStore** — nunca em AsyncStorage, nunca em variáveis de módulo persistidas em memória entre sessões
- Ao fazer logout, limpar o SecureStore imediatamente
- Nunca logue tokens ou dados sensíveis no console

---

## Regras de estado

- **Zustand** apenas para estado de UI global (ex: tema, estado de navegação global)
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

## Navegação

- Expo Router com file-based routing — cada arquivo em `app/` é uma rota
- Grupos de rotas `(aluno)` e `(instrutor)` para separar os fluxos
- Autenticação verificada no layout raiz de cada grupo protegido
- Deep links configurados no `app.json` do Expo

---

## Build e distribuição

- Build via **EAS Build** — não buildar localmente para distribuição
- Variáveis de ambiente gerenciadas via `eas.json` e `app.config.ts` — nunca hardcoded
- Perfis de build: `development`, `preview` e `production` configurados no `eas.json`

---

## Convenções

- Nomes de arquivos e pastas em `kebab-case`
- Componentes exportados em `PascalCase`
- Hooks sempre com prefixo `use`
- Screens (`app/`) não contêm JSX além do componente raiz da rota — delegam para componentes da feature
- Testes unitários ao lado do arquivo testado com sufixo `.test.ts` ou `.spec.ts`
