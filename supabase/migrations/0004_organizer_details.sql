-- ============================================================
-- 0004_organizer_details
-- Dados cadastrais do anunciante (PF/PJ) na tabela organizers.
-- ============================================================

alter table public.organizers
  add column if not exists person_type text not null default 'pf'
    check (person_type in ('pf', 'pj')),
  -- CPF (11) ou CNPJ (14), somente dígitos
  add column if not exists document   text,
  -- razão social (apenas PJ)
  add column if not exists legal_name  text,
  -- telefone / WhatsApp de contato, somente dígitos
  add column if not exists phone       text;
