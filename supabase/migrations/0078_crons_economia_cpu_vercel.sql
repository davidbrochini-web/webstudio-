-- 0078 — Corte de CPU na Vercel (plano Hobby a 75% de Active CPU, 03/11/2026)
-- Ideia: o pg_cron só chama a Vercel quando HÁ trabalho. O EXISTS roda no
-- Postgres (custo desprezível); sem linha, o http_post nem é executado.

-- 1) Lembretes de agendamento: a cada 15 min → de hora em hora, e só se
--    houver consulta confirmada (com e-mail) nas próximas 25h ainda sem
--    algum dos dois lembretes. Com execução no minuto 0, o de 24h sai entre
--    24h e 23h antes, e o de 1h entre 60 e 0 min antes.
SELECT cron.alter_job(
  (SELECT jobid FROM cron.job WHERE jobname = 'lembretes-agendamento-dentista-joao'),
  schedule := '0 * * * *',
  command := $cmd$
  select net.http_post(
    url := 'https://webstudio-red-eight.vercel.app/api/cron/lembretes-agendamento',
    headers := jsonb_build_object('Content-Type', 'application/json',
      'Authorization', 'Bearer ' || (select decrypted_secret from vault.decrypted_secrets where name = 'cron_lembretes_secret')),
    body := '{}'::jsonb)
  where exists (
    select 1 from agendamentos a
    where a.site_id = 'f3cdb729-2698-485d-a49a-f3e26767b934'
      and a.status = 'confirmado'
      and coalesce(a.paciente_email, '') <> ''
      and (a.lembrete_24h_enviado_em is null or a.lembrete_1h_enviado_em is null)
      and ((a.data + a.hora_inicio) at time zone 'America/Sao_Paulo') between now() and now() + interval '25 hours'
  );
  $cmd$
);

-- 2) Escalonamento do CRM: a cada 30 min → a cada 3h (decisão do David).
--    A rota já deduplica por dia (escalonado_email_em), então nada se perde.
SELECT cron.alter_job(
  (SELECT jobid FROM cron.job WHERE jobname = 'crm-escalonamento-email'),
  schedule := '0 */3 * * *'
);

-- 3) Casos Esquecidos: ISR passou de 5 min para 8h. Para conto agendado e
--    edição não esperarem 8h, este job (minuto 1 de cada hora) invalida o
--    cache — mas só se algo mudou ou foi publicado na última hora.
SELECT cron.schedule(
  'revalidar-casos-esquecidos',
  '1 * * * *',
  $cmd$
  select net.http_post(
    url := 'https://webstudio-red-eight.vercel.app/api/cron/revalidar-casos-esquecidos',
    headers := jsonb_build_object('Content-Type', 'application/json',
      'Authorization', 'Bearer ' || (select decrypted_secret from vault.decrypted_secrets where name = 'cron_lembretes_secret')),
    body := '{}'::jsonb)
  where exists (
    select 1 from contos c where c.publicado and (
      c.updated_at > now() - interval '61 minutes'
      or c.data_publicacao between now() - interval '61 minutes' and now())
    union all
    select 1 from documentarios d where d.publicado and (
      d.updated_at > now() - interval '61 minutes'
      or d.data_publicacao between now() - interval '61 minutes' and now())
  );
  $cmd$
);
