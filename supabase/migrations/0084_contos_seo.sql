-- SEO por conto (Casos Esquecidos). Colunas opcionais: sem valor, a página
-- cai no padrão antigo ("{título} — Conto de Terror", "Ilustração do conto X").
alter table public.contos
  add column if not exists titulo_seo text,
  add column if not exists imagem_alt text,
  add column if not exists palavras_chave text[] not null default '{}';
comment on column public.contos.titulo_seo is 'Título da aba/Google, completo, até 60 caracteres. O nome do conto na página não muda.';
comment on column public.contos.imagem_alt is 'Descrição da cena da capa (acessibilidade e Google Imagens).';
