# Rolezz 🎟️

Plataforma de venda de ingressos e gestão de eventos (MVP estilo Sympla).
Stack: **Next.js 15 · Supabase (Postgres) · Stripe Connect · Tailwind v4 + shadcn/ui**.

> Nome do produto: **Rolezz** — ingressos pro seu rolê (festas universitárias, atléticas e afins).

## Pré-requisitos

- Node.js 20+
- Conta na [Supabase](https://supabase.com) (ou Supabase CLI + Docker p/ rodar local)
- Conta na [Stripe](https://stripe.com) com **Connect** habilitado
- (opcional) [Stripe CLI](https://stripe.com/docs/stripe-cli) p/ testar webhooks

## Setup passo a passo

```bash
# 1. Instalar dependências
npm install

# 2. Variáveis de ambiente  (PowerShell)
Copy-Item .env.example .env.local
#    ...e preencha as chaves do Supabase e da Stripe em .env.local

# 3a. (Opção A — nuvem) Crie um projeto no Supabase, copie URL + keys p/ .env.local,
#     depois aplique o schema colando supabase/migrations/0001_init.sql no SQL Editor,
#     ou via CLI linkada:
npx supabase link --project-ref SEU_PROJECT_REF
npx supabase db push

# 3b. (Opção B — local, requer Docker)
npx supabase init      # apenas na 1ª vez
npx supabase start
npx supabase db reset  # aplica a migration e zera os dados

# 4. Popular com dados de teste (eventos, lotes, vendas)
npm run seed

# 5. (dev) Encaminhar webhooks da Stripe para a app
stripe listen --forward-to localhost:3000/api/webhooks/stripe

# 6. Rodar
npm run dev
```

App em `http://localhost:3000`.

## Estrutura de pastas

```
src/
  app/
    (public)/            # site B2C: vitrine, busca, evento, checkout   (Passo 5+)
    (organizer)/         # painel B2B: dashboard, criar evento, vendas  (Passo 5+)
    (auth)/              # login / cadastro                             (Passo 5+)
    api/
      webhooks/stripe/   # recebe e valida eventos da Stripe
    layout.tsx
    page.tsx             # landing (placeholder por enquanto)
    globals.css          # tema violeta/magenta (tokens)
  components/ui/         # componentes shadcn (npx shadcn add ...)
  lib/
    supabase/            # clients: browser, server, middleware, admin
    stripe.ts
    format.ts            # moeda BRL, datas, slug
    utils.ts             # cn()
  middleware.ts          # refresh de sessão Supabase
supabase/
  migrations/0001_init.sql   # schema + RLS + funções
scripts/
  seed.ts                # dados falsos p/ testar o layout
```

## Componentes de UI

Adicione componentes shadcn conforme precisar, ex.:

```bash
npx shadcn@latest add button card input label badge dialog sonner
```
