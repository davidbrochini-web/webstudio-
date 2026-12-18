-- 0083 — Páginas de lenda do Casos Esquecidos (/lendas/[slug]).
-- Motivo (Search Console + Bing, 18/12/2026): os contos partem de
-- creepypastas, mas por regra editorial não citam o nome da lenda no
-- texto — então o site não aparece para quem busca a lenda pelo nome
-- ("ritual do elevador", "loira do banheiro"). A página de lenda é de
-- referência (o que é, como funciona, de onde veio, o que é verdade) e
-- aponta para o conto do arquivo inspirado nela. Tabela própria, no mesmo
-- molde de `documentarios`: RLS, agendamento por data_publicacao e
-- updated_at (que alimenta a revalidação e o IndexNow).
CREATE TABLE IF NOT EXISTS public.lendas (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  site_id uuid NOT NULL REFERENCES public.sites(id) ON DELETE CASCADE,
  nome text NOT NULL,                 -- nome pelo qual a lenda é buscada (ex.: "Ritual do Elevador")
  slug text NOT NULL,
  titulo text NOT NULL,               -- título da página/<title> (≤ 60 caracteres)
  resumo text NOT NULL,               -- resposta direta em 2–3 frases; vira a meta description
  texto_html text NOT NULL,
  conto_id bigint REFERENCES public.contos(id) ON DELETE SET NULL, -- conto do arquivo inspirado na lenda (opcional)
  imagem_url text,
  imagem_alt text,
  palavras_chave text[] NOT NULL DEFAULT '{}',
  publicado boolean NOT NULL DEFAULT false,
  data_publicacao timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (site_id, slug)
);
CREATE INDEX IF NOT EXISTS idx_lendas_site_pub ON public.lendas (site_id, publicado, data_publicacao);
CREATE INDEX IF NOT EXISTS idx_lendas_conto ON public.lendas (conto_id);

ALTER TABLE public.lendas ENABLE ROW LEVEL SECURITY;
CREATE POLICY lendas_select ON public.lendas FOR SELECT
  USING (is_admin_of_site(site_id) OR is_super_admin() OR (publicado = true AND data_publicacao <= now()));
CREATE POLICY lendas_insert ON public.lendas FOR INSERT
  WITH CHECK (is_admin_of_site(site_id) OR is_super_admin());
CREATE POLICY lendas_update ON public.lendas FOR UPDATE
  USING (is_admin_of_site(site_id) OR is_super_admin());
CREATE POLICY lendas_delete ON public.lendas FOR DELETE
  USING (is_admin_of_site(site_id) OR is_super_admin());

CREATE TRIGGER trg_lendas_updated_at BEFORE UPDATE ON public.lendas
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

GRANT SELECT ON public.lendas TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.lendas TO authenticated;
GRANT ALL ON public.lendas TO service_role;

-- Job de revalidação passa a olhar também as lendas (mesma regra do 0082).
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
    select 1 from lendas l where l.publicado and (
      l.updated_at > now() - interval '61 minutes'
      or l.data_publicacao between now() - interval '61 minutes' and now())
    union all
    select 1 from contos_traducoes t where t.publicado and (
      t.updated_at > now() - interval '61 minutes'
      or t.data_publicacao between now() - interval '61 minutes' and now())
    union all
    select 1 from blog_posts_omnidesign b where b.status = 'publicado' and (
      b.updated_at > now() - interval '61 minutes'
      or b.publicado_em between now() - interval '61 minutes' and now())
  );
  $cmd$
);
