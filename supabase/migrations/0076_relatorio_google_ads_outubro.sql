-- 0076 — Relatório de outubro do Google Ads para o Dr. João, 30/10/2026 às 19h BRT (22:00 UTC)
-- Texto leigo; números das tabelas puxados do Google no envio. Limpeza em job separado.
SELECT cron.schedule('relatorio-google-ads-dentista-joao-3010','0 22 30 10 *',
  $cmd$
  select net.http_post(
    url := 'https://webstudio-red-eight.vercel.app/api/cron/relatorio-google-ads',
    headers := jsonb_build_object('Content-Type','application/json',
      'Authorization','Bearer ' || (select decrypted_secret from vault.decrypted_secrets where name = 'cron_lembretes_secret')),
    body := $json${"identificador": "dentista-joao", "desde": "2026-10-08", "saudacao": "Dr. João", "assunto": "Seus anúncios no Google em outubro: o balanço do mês", "abertura": ["Chegamos ao fim de outubro e queria te mostrar, de forma simples, o que os seus anúncios no Google trouxeram neste primeiro mês.", "Desde que a campanha começou, o seu anúncio apareceu **mais de 1.400 vezes** no Google para pessoas da região procurando por **implante dentário**, **cirurgião bucomaxilofacial** e **cirurgia ortognática**. Dessas, **mais de 110 pessoas clicaram** e entraram no seu site para conhecer o seu trabalho.", "O mais importante: esses acessos estão virando contato. **Pelo menos 5 pessoas te chamaram no WhatsApp** pelo site depois de encontrar o anúncio, e **2 pessoas pediram a rota até o consultório** pelo Google Maps.", "A campanha de **cirurgião bucomaxilofacial** foi a que mais trouxe contatos até agora. É um sinal de que o público certo está te encontrando.", "Logo abaixo estão os números completos do mês, dia a dia."], "fechamento": ["**Como foram esses contatos para você?** Saber quantos viraram consulta (ou se algum não era o perfil que você atende) é o que nos permite direcionar a verba para o que dá mais resultado.", "A verba atual segue rodando **todos os dias, das 7h às 22h, até 08/11**. Antes disso, podemos conversar sobre como seguir em novembro, mantendo o que está funcionando e reforçando onde há mais procura."]}$json$::jsonb,
    timeout_milliseconds := 30000);
  $cmd$);
SELECT cron.schedule('limpeza-relatorio-google-ads-3010','10 22 30 10 *',
  $cmd$ select cron.unschedule('relatorio-google-ads-dentista-joao-3010'); $cmd$);
