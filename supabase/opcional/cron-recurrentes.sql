-- =============================================================================
-- Qori · opcional: registrar gastos recurrentes automáticamente cada día.
-- Requiere la extensión pg_cron (Supabase → Integrations → Cron, o este SQL).
-- Sin esto, la app igual los registra al abrir el panel con process_my_recurring().
-- =============================================================================

create extension if not exists pg_cron;

-- Todos los días a las 00:10 de Lima (05:10 UTC).
select cron.schedule(
  'qori-recurrentes',
  '10 5 * * *',
  $$select public.run_recurring_transactions()$$
);
