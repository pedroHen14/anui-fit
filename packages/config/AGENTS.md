# AGENTS.md — packages/config

Pacote de configurações base compartilhadas entre todos os apps e packages do monorepo. Leia antes de criar ou editar qualquer arquivo neste pacote.

---

## Responsabilidade

Centralizar as configurações de tooling — TypeScript, ESLint e Prettier — para garantir consistência em todo o monorepo sem duplicação.

---

## O que pertence aqui

- `tsconfig` base e variantes por tipo de app (base, Next.js, React Native, Node.js)
- Configuração base do ESLint com as regras aplicadas em todo o monorepo
- Configuração do Prettier
- Qualquer outra configuração de tooling que precise ser compartilhada

## O que não pertence aqui

- Código de runtime — nenhuma função, classe ou componente
- Dependências além de ferramentas de desenvolvimento
- Configurações específicas de um único app (ficam no `tsconfig.json` de cada app, que estende daqui)

---

## Como os apps usam este pacote

Cada app estende as configurações base:

```json
// apps/web/tsconfig.json
{
  "extends": "@repo/config/tsconfig/nextjs.json",
  "include": ["src"],
  "exclude": ["node_modules"]
}
```

Customizações específicas de um app ficam no próprio arquivo — nunca modifique o base para acomodar uma necessidade de apenas um app.

---

## Regras de evolução

- Mudanças nas configs base afetam **todos os apps simultaneamente** — teste em todos antes de commitar
- Ao adicionar uma nova regra de ESLint, verifique se ela não quebra código existente nos apps
- Nunca desabilite uma regra de segurança ou de qualidade de código para facilitar um caso pontual — faça a exceção no arquivo do app, não na config base

---

## Regras de importação

```
✅ Pode importar de:
   Ferramentas de desenvolvimento (typescript, eslint, prettier e seus plugins)

❌ Nunca importar de:
   Qualquer app
   Qualquer outro package
   Libs de runtime
```
