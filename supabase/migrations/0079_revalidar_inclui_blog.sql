-- 0079 — Job revalidar-casos-esquecidos passa a cobrir o blog da Omnidesign
-- (ISR do blog foi de 5 min para 8h; post agendado ou editado entra na hora
-- seguinte). Mesma regra: só chama a Vercel quando algo mudou.
SELECT cron.alter_job(
  (SELECT jobid FROM cron.job WHERE jobname = 'revalidar-casos-esquecidos'),
  command := $cmd$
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
    union all
    select 1 from blog_posts_omnidesign b where b.status = 'publicado' and (
      b.updated_at > now() - interval '61 minutes'
      or b.publicado_em between now() - interval '61 minutes' and now())
  );
  $cmd$
);
