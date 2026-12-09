-- Casos Esquecidos em inglês (/en): traduções dos contos.
-- Tabela própria presa ao conto original (conto_id) em vez de duplicar
-- linhas em `contos`: número, temas, imagem e data continuam vindo do
-- original, e o vínculo gera o hreflang PT <-> EN sem configuração manual.
-- `revisado` existe porque tradução de ficção precisa de revisão humana
-- antes de ir pro ar (tradução automática em escala é risco de SEO).
CREATE TABLE IF NOT EXISTS public.contos_traducoes (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  conto_id bigint NOT NULL REFERENCES public.contos(id) ON DELETE CASCADE,
  site_id uuid NOT NULL REFERENCES public.sites(id) ON DELETE CASCADE,
  idioma text NOT NULL DEFAULT 'en' CHECK (idioma IN ('en')),
  titulo text NOT NULL,
  slug text NOT NULL,
  resumo text NOT NULL,
  texto_html text NOT NULL,
  tempo_leitura text,
  revisado boolean NOT NULL DEFAULT false,
  publicado boolean NOT NULL DEFAULT false,
  data_publicacao timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (conto_id, idioma),
  UNIQUE (site_id, idioma, slug),
  -- não publica sem revisão
  CONSTRAINT contos_traducoes_publica_revisado CHECK (NOT publicado OR revisado)
);
CREATE INDEX IF NOT EXISTS idx_contos_traducoes_site_pub ON public.contos_traducoes (site_id, idioma, publicado, data_publicacao);

ALTER TABLE public.contos_traducoes ENABLE ROW LEVEL SECURITY;
CREATE POLICY contos_traducoes_select ON public.contos_traducoes FOR SELECT
  USING (is_admin_of_site(site_id) OR is_super_admin() OR (publicado = true AND data_publicacao <= now()));
CREATE POLICY contos_traducoes_insert ON public.contos_traducoes FOR INSERT
  WITH CHECK (is_admin_of_site(site_id) OR is_super_admin());
CREATE POLICY contos_traducoes_update ON public.contos_traducoes FOR UPDATE
  USING (is_admin_of_site(site_id) OR is_super_admin());
CREATE POLICY contos_traducoes_delete ON public.contos_traducoes FOR DELETE
  USING (is_admin_of_site(site_id) OR is_super_admin());

CREATE TRIGGER trg_contos_traducoes_updated_at BEFORE UPDATE ON public.contos_traducoes
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

GRANT SELECT ON public.contos_traducoes TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.contos_traducoes TO authenticated;
GRANT ALL ON public.contos_traducoes TO service_role;

-- Job de revalidação passa a olhar também as traduções (mesma regra do 0079).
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
