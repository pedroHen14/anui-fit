# AGENTS.md — packages/shared

Pacote de contrato entre todos os apps do monorepo. Contém tipos, schemas de validação, enums e utilitários sem dependência de plataforma. Leia antes de criar ou editar qualquer arquivo neste pacote.

---

## Responsabilidade

Ser a fonte de verdade dos contratos de dados que transitam entre `apps/api`, `apps/web` e `apps/mobile`. Qualquer tipo de entidade, schema de validação ou enum que precise ser consumido por mais de um app vive aqui — e apenas aqui.

---

## Regra mais importante

**Nenhuma dependência de plataforma.** Este pacote não pode importar nada que dependa de:

- APIs de browser (`window`, `document`, `localStorage`, etc.)
- APIs de Node.js (`fs`, `path`, `process`, etc.) além do básico de runtime
- React, React Native, ou qualquer framework de UI
- NestJS ou qualquer framework de servidor

Se um utilitário precisar de qualquer uma dessas dependências, ele não pertence aqui.

---

## O que pertence aqui

- **Schemas Zod** — definição e validação dos contratos de request/response da API
- **Tipos TypeScript** inferidos dos schemas Zod (`z.infer<typeof Schema>`)
- **Enums** compartilhados entre apps (ex: roles de usuário, objetivos, sexo, nível de atividade, status de assinatura)
- **Utilitários puros** — funções sem efeito colateral que operam apenas sobre dados (ex: formatadores, calculadores de progresso)

## O que não pertence aqui

- Componentes de UI de qualquer natureza
- Lógica de chamada HTTP
- Lógica de autenticação ou persistência
- Qualquer coisa com efeito colateral

---

## Convenção de schemas Zod

Cada entidade tem seu próprio arquivo. O schema base da entidade e os schemas derivados (create, update, response) ficam no mesmo arquivo.

```typescript
// Exemplo de estrutura de um arquivo de schema
export const CourseSchema = z.object({ ... })
export const CreateCourseSchema = CourseSchema.omit({ id: true, createdAt: true })
export const UpdateCourseSchema = CreateCourseSchema.partial()

export type Course = z.infer<typeof CourseSchema>
export type CreateCourse = z.infer<typeof CreateCourseSchema>
export type UpdateCourse = z.infer<typeof UpdateCourseSchema>
```

Sempre exporte tanto o schema quanto o tipo inferido — os apps usam o schema para validação em runtime e o tipo para tipagem estática.

---

## Regras de evolução

- **Nunca remova ou renomeie um campo exportado sem verificar todos os consumidores** — quebra `apps/web`, `apps/mobile` e `apps/api` simultaneamente
- Campos novos em schemas existentes devem ser opcionais (`.optional()`) a menos que todos os consumidores sejam atualizados na mesma PR
- Enums só recebem novos valores — remover um valor existente é breaking change

---

## Regras de importação

```
✅ Pode importar de:
   packages/config (apenas tsconfig)
   zod
   Bibliotecas utilitárias puras (sem side effects)

❌ Nunca importar de:
   apps/web
   apps/mobile
   apps/api
   packages/ui
   Qualquer lib com dependência de plataforma
```
