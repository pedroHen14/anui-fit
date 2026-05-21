# PRODUCT.md — anui-fit

Documento de produto do **anui-fit**. Define o que é o app, quem usa, quais são os fluxos e o modelo de domínio. Todo agente deve ler antes de criar features.

> **Documentos complementares:**
> - [`AGENTS.md`](./AGENTS.md) — guia técnico/arquitetural do monorepo
> - [`CONTRIBUTING.md`](./CONTRIBUTING.md) — setup e processo de contribuição

---

## 1. Visão geral

**anui-fit** é um aplicativo mobile que utiliza **Inteligência Artificial** para gerar planos personalizados de **treino e dieta**, baseados em informações fornecidas pelo usuário (objetivos, dados antropométricos e preferências).

O app permite o acompanhamento diário das refeições e treinos, com suporte de um **assistente de IA conversacional** para tirar dúvidas durante o uso.

---

## 2. Objetivos do produto

Oferecer uma solução **acessível e personalizada** para usuários que desejam iniciar ou manter uma rotina de treinos e alimentação saudável, com:

- Geração automatizada de planos por IA
- Acompanhamento de progresso (peso, treinos executados, refeições registradas)
- Suporte interativo via chat IA

---

## 3. Público-alvo

Pessoas interessadas em:

- Melhorar condicionamento físico
- Perder peso
- Ganhar massa muscular
- Manter hábitos saudáveis

…que buscam orientação personalizada **sem necessariamente contratar um profissional dedicado**.

---

## 4. Personas

| Persona | Quem é | Onde acessa |
|---|---|---|
| **Usuário free** | Pessoa que se cadastrou e usa funcionalidades básicas com limites (1 regeneração de plano/mês, mensagens IA limitadas) | `apps/mobile` |
| **Usuário premium** | Pessoa com assinatura ativa, sem limites práticos de uso | `apps/mobile` |
| **Admin** | Time interno do anui-fit que gerencia usuários, assinaturas, monitora IA e modera respostas | `apps/web` (backoffice) |

Não há persona de "instrutor" ou "nutricionista" no MVP — a IA cumpre esse papel, sempre com disclaimer.

---

## 5. Modelo de domínio

Entidades principais derivadas dos requisitos funcionais. **Fonte de verdade do schema Prisma e dos schemas Zod em `packages/shared`.**

### Entidades

| Entidade | Descrição | Relacionamentos chave |
|---|---|---|
| `User` | Conta de usuário (email/senha ou OAuth Google), role (`user` \| `admin`) | 1:1 `Anamnesis`, 1:N `WeightHistory`, 1:1 `Subscription`, 1:N `WorkoutPlan`, 1:N `DietPlan`, 1:N `ChatConversation` |
| `Anamnesis` | Dados coletados no primeiro login: objetivo, peso, altura, idade, sexo, nível de atividade, restrições, disponibilidade | 1:1 `User` |
| `WeightHistory` | Histórico de pesos registrados ao longo do tempo | N:1 `User` |
| `WorkoutPlan` | Plano de treino gerado pela IA (ativo no momento) | N:1 `User`, 1:N `WorkoutDivision` |
| `WorkoutDivision` | Divisão do treino (A, B, C, …) | N:1 `WorkoutPlan`, 1:N `Exercise` |
| `Exercise` | Exercício dentro de uma divisão: nome, séries, repetições, carga sugerida, descanso | N:1 `WorkoutDivision` |
| `WorkoutLog` | Registro de execução de um treino em um dia | N:1 `User`, 1:N `ExerciseLog` |
| `ExerciseLog` | Registro de cada série executada: carga usada, repetições efetivas | N:1 `WorkoutLog`, N:1 `Exercise` |
| `DietPlan` | Plano alimentar gerado pela IA (ativo) | N:1 `User`, 1:N `Meal` |
| `Meal` | Refeição: nome, alimentos, quantidades, calorias, macros | N:1 `DietPlan`, 1:N `Food` |
| `Food` | Alimento dentro de uma refeição: nome, quantidade, calorias, macros | N:1 `Meal` |
| `MealLog` | Registro diário de uma refeição realizada (pode ter substituições) | N:1 `User`, N:1 `Meal` |
| `ChatConversation` | Sessão de conversa com a IA | N:1 `User`, 1:N `ChatMessage` |
| `ChatMessage` | Mensagem individual (role: `user` \| `assistant` \| `system`) | N:1 `ChatConversation` |
| `Plan` | Catálogo de planos (free, premium mensal, premium anual) com limites e preços | 1:N `Subscription` |
| `Subscription` | Assinatura do usuário: estado, gateway de origem, datas | 1:1 `User`, N:1 `Plan` |
| `PaymentEvent` | Log de eventos de pagamento (webhook Stripe / IAP) para idempotência | N:1 `Subscription` |
| `Consent` | Registro de consentimentos LGPD (cadastro, anamnese, marketing) | N:1 `User` |

### Enums chave

- **`Goal`**: `LOSE_WEIGHT` \| `GAIN_MUSCLE` \| `MAINTAIN` \| `IMPROVE_CONDITIONING`
- **`Sex`**: `MALE` \| `FEMALE` \| `OTHER`
- **`ActivityLevel`**: `SEDENTARY` \| `LIGHT` \| `MODERATE` \| `INTENSE`
- **`Role`**: `USER` \| `ADMIN`
- **`SubscriptionStatus`**: `ACTIVE` \| `CANCELED` \| `EXPIRED` \| `GRACE_PERIOD`
- **`PaymentGateway`**: `STRIPE` \| `APPLE_IAP` \| `GOOGLE_PLAY`
- **`MessageRole`**: `USER` \| `ASSISTANT` \| `SYSTEM`

---

## 6. Fluxo do usuário

```
Onboarding (1º acesso)
   ↓
Cadastro / Login (email ou Google)
   ↓
Anamnese inicial (multi-step)
   ↓
Geração por IA (loading)
   ↓
Home (saudação + macros + atalhos)
   ↓
Dieta  ←→  Treino  ←→  Chat IA (modal)  ←→  Perfil
   ↓             ↓
Registrar     Registrar
refeição      execução
                ↓
        (opcional) Upgrade para Premium
```

---

## 7. Telas mapeadas

- Onboarding (multi-step)
- Cadastro
- Login
- Recuperação de senha
- Anamnese (multi-step)
- Loading de geração IA
- Home
- Dieta
- Registro de refeição
- Treino
- Registro de execução de treino
- Modal Chat IA
- Perfil (com edição e progressão de peso)
- Planos e pagamentos

---

## 8. Requisitos funcionais (RF)

### RF01 — Onboarding
- Tela de onboarding com 3 a 5 slides explicando funcionalidades principais
- Usuário pode avançar/voltar ou pular
- Step final exibe botões "Já tenho conta" e "Criar conta"
- Exibido apenas no primeiro acesso (flag persistida); reexibível via Configurações

### RF02 — Cadastro de Usuário
- Formulário: nome completo, e-mail, senha, confirmação de senha
- Cadastro/login via Google OAuth
- Validação de formato de e-mail e força mínima da senha
- E-mail de confirmação/validação (recomendado)

### RF03 — Login
- Login com e-mail e senha
- Login com Google
- Recuperação de senha via e-mail
- Sessão ativa até logout manual ou expiração do token

### RF04 — Anamnese Inicial
- Após primeiro login, formulário com no mínimo: objetivo, peso atual, altura, idade, sexo, nível de atividade física, restrições alimentares, disponibilidade de tempo
- Navegação entre etapas (multi-step)
- Dados armazenados no perfil

### RF05 — Geração de Treino e Dieta por IA
- Após anamnese, dados enviados à IA para gerar plano de treino e plano alimentar personalizados
- Tela de carregamento durante processamento, informando o que está sendo gerado
- Tratar falhas e permitir nova tentativa

### RF06 — Tela Inicial (Home)
- Saudação personalizada (nome + período do dia)
- Informações macro da dieta (calorias totais, proteínas, carboidratos, gorduras)
- Atalhos/cards para dieta e treino

### RF07 — Tela de Dieta
- Plano alimentar completo, dividido por refeições (café da manhã, almoço, lanche, jantar, etc.)
- Para cada refeição: alimentos, quantidades, calorias, macros

### RF08 — Tela de Treino
- Plano de treino completo, organizado por dia/divisão (A, B, C, …)
- Para cada exercício: nome, séries, repetições, carga sugerida, descanso

### RF09 — Registro de Refeições
- Registro individual de cada refeição realizada no dia
- Marcar como concluída, alterar quantidades, substituir alimentos
- Calcular total consumido versus meta diária

### RF10 — Registro de Treino
- Registro de cada série de cada exercício realizado
- Informar carga utilizada, repetições efetivas, marcar como concluída
- Manter histórico

### RF11 — Assistente IA Conversacional
- Botão na tela de dieta e na tela de treino para abrir modal de chat
- Dúvidas em linguagem natural sobre exercícios, alimentos, substituições, técnicas
- Histórico preservado durante a sessão (idealmente persistido por usuário)

### RF12 — Perfil do Usuário
- Edição de dados pessoais
- Atualização de peso a qualquer momento (gera histórico)
- Alterar objetivo, restrições e demais dados da anamnese (com possibilidade de regenerar treino/dieta)
- Alterar senha e logout

### RF13 — Planos e Pagamentos
- Tela com comparação entre plano gratuito e premium
- Lista funcionalidades incluídas e limites de cada plano
- Valores, periodicidade (mensal/anual), botão de assinatura
- Integração com gateway: Stripe (web), Google Play Billing (Android), Apple IAP (iOS)
- Gerenciar status: ativa, cancelada, expirada

---

## 9. Requisitos não funcionais (RNF)

### RNF01 — Desempenho
- Tempo de resposta < 2s em 4G estável (exceto geração por IA)
- Geração por IA em até 30s com feedback visual de progresso

### RNF02 — Usabilidade
- UX seguindo Material Design (Android) e Human Interface Guidelines (iOS)
- Interface intuitiva para usuários sem familiaridade técnica
- Suporte a textos com tamanhos ajustáveis (acessibilidade)

### RNF03 — Compatibilidade
- Android 8.0+ e iOS 14+
- Responsividade básica para diferentes tamanhos de tela

### RNF04 — Segurança
- Senhas com hash seguro (bcrypt ou Argon2)
- Comunicação cliente-servidor exclusivamente via HTTPS/TLS
- JWT com expiração + refresh token
- Dados sensíveis em conformidade com LGPD
- Consentimento explícito para coleta e uso de dados pessoais

### RNF05 — Disponibilidade
- Disponibilidade mínima de 99% mensal
- Backups automáticos diários do banco

### RNF06 — Escalabilidade
- Backend com crescimento horizontal
- Chamadas à IA com fila/rate limit para evitar sobrecarga e custos excessivos

### RNF07 — Manutenibilidade
- Código segue Clean Code e SOLID (quando aplicável)
- Separação clara entre frontend, backend e camada de IA
- Documentação técnica e de API (Swagger/OpenAPI) atualizada

### RNF08 — Confiabilidade da IA
- Toda resposta da IA inclui **disclaimer** de que não substitui orientação profissional (médico, nutricionista, educador físico)
- Moderação para evitar recomendações perigosas (jejuns extremos, cargas inadequadas para iniciantes)

### RNF09 — Internacionalização (opcional)
- Estrutura preparada para múltiplos idiomas, iniciando com Português (BR)

### RNF10 — Monetização e limites
- Plano gratuito com limitações claras (ex: 1 regeneração de plano/mês, número limitado de mensagens IA, sem histórico estendido)
- Plano premium libera funcionalidades completas

---

## 10. Decisões de produto que impactam código

| Decisão | Impacto no código |
|---|---|
| Plano gratuito tem limite de regenerações e mensagens IA | API precisa contar uso por mês e bloquear; UI precisa exibir contador |
| Disclaimer obrigatório em respostas de IA | Service da api **injeta** o disclaimer; client não inventa |
| Moderação de IA | Service da api valida resposta antes de devolver; respostas perigosas são reprocessadas ou bloqueadas |
| LGPD — dados sensíveis | Logs nunca contêm dados de saúde; criptografia em repouso para chat e dados pessoais |
| Mobile usa IAP, web usa Stripe | Módulo `payments` da api tem dois adapters; estado de `Subscription` é única fonte de verdade |
| Provedor de IA pode mudar | Módulo `ai-generation` expõe `IAiProvider`; trocar implementação não afeta outros módulos |

---

## 11. Glossário

| Termo | Definição |
|---|---|
| **Anamnese** | Conjunto de informações iniciais do usuário (objetivo, dados antropométricos, restrições) usadas para gerar planos |
| **Plano** (de treino/dieta) | Conjunto estruturado gerado pela IA com base na anamnese |
| **Divisão** | Agrupamento de exercícios de um dia de treino (A, B, C…) |
| **Registro** | Ato do usuário marcar uma refeição/série como realizada, com possíveis ajustes |
| **Assistente IA** | Chat conversacional disponível dentro do app para dúvidas |
| **Plano free / premium** | Tier de assinatura — não confundir com plano de treino/dieta |
| **IAP** | In-App Purchase (Apple) ou Google Play Billing — pagamentos via lojas |
| **Disclaimer** | Aviso obrigatório de que a IA não substitui profissional de saúde |
