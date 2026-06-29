# Setup — rodar o Rolezz com Supabase Cloud

Guia para subir o app localmente usando **Supabase Cloud** (não precisa de Docker).
Tempo estimado: ~10 minutos.

> As dependências já estão instaladas (`node_modules`). Se precisar reinstalar: `npm install`.

---

## 1. Criar o projeto no Supabase

1. Acesse <https://supabase.com> → **New project**.
2. Preencha:
   - **Name**: `rolezz`
   - **Database Password**: gere uma forte e **guarde** (não é usada no app, mas é boa prática).
   - **Region**: `South America (São Paulo)`.
3. Clique em **Create new project** e aguarde ~2 min provisionar.

## 2. Pegar as chaves → `.env.local`

No projeto: **Project Settings** (engrenagem) → **API**. Copie para o `.env.local` (já criado na raiz):

| Campo no Supabase | Variável no `.env.local` |
|---|---|
| Project URL | `NEXT_PUBLIC_SUPABASE_URL` |
| Project API keys → `anon` `public` | `NEXT_PUBLIC_SUPABASE_ANON_KEY` |
| Project API keys → `service_role` `secret` | `SUPABASE_SERVICE_ROLE_KEY` |

> ⚠️ A `service_role` é secreta — fica só no servidor/seed, nunca no client.

## 3. Aplicar o schema (tabelas + RLS)

1. No Supabase: **SQL Editor** → **New query**.
2. Cole **todo** o conteúdo de [`supabase/migrations/0001_init.sql`](../supabase/migrations/0001_init.sql).
3. Clique em **Run**. Deve aparecer "Success".

## 4. Popular com dados de teste (seed)

No terminal, na raiz do projeto:

```bash
npm run seed
```

Cria 3 produtoras, 12 eventos, lotes e ~28 vendas. Ao final imprime os logins de organizador.

## 5. (Opcional) Facilitar testes de cadastro

Por padrão o Supabase exige confirmação de e-mail. Para testar cadastro sem caixa de entrada:
**Authentication → Sign In / Providers → Email** → desligue **Confirm email** → Save.
(Os usuários do seed já vêm confirmados, então o login deles funciona de qualquer forma.)

## 6. Rodar

```bash
npm run dev
```

Abra <http://localhost:3000>.

---

## 7. O que testar

- **Vitrine**: home + `/eventos` com busca e filtros (dados do seed).
- **Compra grátis ponta a ponta** (sem precisar de Stripe): abra o evento **"Sarau Slam & Vinil"**, pegue o ingresso gratuito, informe um e-mail → cai na página de sucesso com **QR**.
- **Painel do organizador**: faça login com um dos logins do seed:
  - `aurora@seed.rolezz.dev` · `atletica@seed.rolezz.dev` · `role@seed.rolezz.dev`
  - Senha (todos): `rolezz123`
  - Veja métricas, eventos, crie um evento, adicione lotes e publique.

---

## 8. (Opcional) Checkout PAGO com Stripe

1. Crie conta na [Stripe](https://dashboard.stripe.com) e ative **Connect** (test mode).
2. Em **Developers → API keys** copie a `Secret key` (`sk_test_...`) → `STRIPE_SECRET_KEY` no `.env.local`.
3. Reinicie o `npm run dev`.
4. No painel → **Pagamentos** → **Conectar conta Stripe** → conclua o onboarding de teste.
5. Webhooks em dev (outro terminal, com [Stripe CLI](https://stripe.com/docs/stripe-cli)):
   ```bash
   stripe listen --forward-to localhost:3000/api/webhooks/stripe
   ```
   Copie o `whsec_...` para `STRIPE_WEBHOOK_SECRET`.

## 9. (Opcional) E-mail real com Resend

1. Crie conta na [Resend](https://resend.com) → **API Keys** → copie para `RESEND_API_KEY`.
2. Use o remetente de teste `onboarding@resend.dev` (já é o padrão em `EMAIL_FROM`) ou verifique um domínio próprio.

Sem essas chaves, o checkout pago e o e-mail simplesmente ficam desativados — o resto roda normalmente.
