# Quick Start — Mobile Development

## Instalação e Setup

```bash
# 1. Instalar dependências
npm install

# 2. Copiar variáveis de ambiente
cp .env.example .env

# 3. Editar .env com valores corretos
# ⚠️ IMPORTANTE: use seu IP local, não localhost
export EXPO_PUBLIC_API_URL=http://192.168.x.x:3333/api

# 4. Iniciar dev server
npm run dev

# 5. Rodar no emulador
expo run:ios    # iOS
expo run:android # Android
```

## Comandos comuns

```bash
npm run dev              # Start Expo dev server
npm run build            # Build para EAS
npm run type-check       # Verificar tipos
npm run lint             # Rodar ESLint
npm run test             # Rodar testes

# Build EAS
eas build --profile development --platform ios
eas build --profile production --platform ios
```

## Estrutura rápida

```
app/                    # Rotas Expo Router (file-based)
├── _layout.tsx        # Root layout com providers
├── (onboarding)/      # Slides iniciais
├── (auth)/            # Login, register, forgot-password
├── (app)/             # Área autenticada
│   ├── (tabs)/        # Home, Diet, Workout, Profile
│   ├── chat.tsx       # Modal de chat IA
│   └── plans.tsx      # Tela de planos
└── anamnese/          # Formulário multi-step

src/
├── components/        # UI components (Error Boundary, Spinner)
├── hooks/             # Custom hooks (useAuth, useTheme)
├── providers/         # Context providers (Auth, Theme)
├── stores/            # Zustand stores
├── lib/               # Bibliotecas (query-client, api-client)
├── config/            # Env vars
├── utils/             # Funções auxiliares
└── __tests__/         # Setup de testes
```

## Primeiros passos

1. **Criar uma nova tela:**
   ```bash
   # Cria arquivo em app/(app)/(tabs)/new-tab.tsx
   # Expo Router automaticamente cria a rota
   ```

2. **Adicionar um hook customizado:**
   ```bash
   # src/hooks/use-my-hook.ts
   export function useMyHook() { ... }
   ```

3. **Adicionar uma mutation:**
   ```tsx
   const mutation = useMutation({
     mutationFn: (data) => apiCall('/endpoint', { method: 'POST', body: JSON.stringify(data) }),
     onSuccess: () => queryClient.invalidateQueries({ queryKey: ['key'] }),
   });
   ```

4. **Testar:**
   ```bash
   npm run test
   # Testes em src/**/*.test.ts(x)
   ```

## Regras importantes

✅ **Faça:**
- Use TanStack Query para chamadas à API
- Armazene dados sensíveis em SecureStore
- Valide schemas com Zod
- Componentes nativos (View, Text, Pressable)
- Zod schemas em `packages/shared`

❌ **Não faça:**
- Fetch solto em componentes
- Importar de `packages/ui` (web only)
- AsyncStorage para tokens/dados sensíveis
- Redux (use Zustand + Query)
- console.log de dados sensíveis

## Troubleshooting

**"Network response timed out"**
- Confirme que `EXPO_PUBLIC_API_URL` usa seu IP, não localhost

**Erro de tipos após mudar `packages/shared`**
```bash
npm run build --workspace=@repo/shared
```

**Expo não encontra módulos**
```bash
npm install
npx expo start -c  # Clear cache
```

**SecureStore não funciona**
- iOS simulador requer login real (ou usar `expo-secure-store` em mock)
- Android emulator funciona direto

## Documentação

- **Arquitetura:** [`AGENTS.md`](./AGENTS.md)
- **Rotas:** Expo Router — files em `app/` mapeiam automaticamente para rotas
- **Estilização:** NativeWind — classes Tailwind compiladas para StyleSheet
- **Dados:** TanStack Query + Zod de `packages/shared`
- **Estado:** Zustand para UI, Query para server state

## Dúvidas?

- Veja [`AGENTS.md`](./AGENTS.md) para decisões arquiteturais
- Veja [`CONTRIBUTING.md`](../../CONTRIBUTING.md) para setup geral
- Veja [`PRODUCT.md`](../../PRODUCT.md) para contexto do produto
