-- 0077 — Cobrança do Dr. João, 30/10/2026 (pedido do David)
-- Dado financeiro versionado por rastreabilidade.

-- 1) Gestão Google Ads (R$150) venceu em 20/10 sem pagamento → atrasado.
UPDATE assinatura_pagamentos SET status = 'atrasado', updated_at = now()
WHERE id = '13e75868-9ea0-4d57-b13f-63b0cdba1c87' AND status = 'pendente';

-- 2) Mensalidades de 30/10 (Hospedagem R$50 + Agendamento R$50), vencendo hoje.
INSERT INTO assinatura_pagamentos (item_id, valor_centavos, status, referencia, vencimento) VALUES
 ('d2da6603-ea72-4ca6-83e6-a7d8e3ecfbb0', 5000, 'pendente', 'Mensalidade outubro/2026 — Hospedagem', '2026-10-30'),
 ('43f91f78-8fdd-44f8-8c81-712d51e54c33', 5000, 'pendente', 'Mensalidade outubro/2026 — Agendamento Personalizado', '2026-10-30');

-- 3) E-mail de cobrança hoje às 20h BRT (23:00 UTC). A rota soma atrasados +
--    pendentes vencidos/vencendo hoje (R$350). Limpeza em job separado.
SELECT cron.schedule('aviso-mensalidade-dentista-joao-3010','0 23 30 10 *',
  $cmd$
  select net.http_post(
    url := 'https://webstudio-red-eight.vercel.app/api/cron/aviso-mensalidade-em-aberto',
    headers := jsonb_build_object('Content-Type','application/json',
      'Authorization','Bearer ' || (select decrypted_secret from vault.decrypted_secrets where name = 'cron_lembretes_secret')),
    body := $json${"tenant_id": "b4a1da6c-7e79-4757-8170-91cd7ee02068", "saudacao": "Dr. João", "assunto": "Mensalidades e gestão do Google Ads: valores em aberto", "abertura": ["Esperamos que esteja tudo ótimo por aí.", "Passando, com toda a tranquilidade, para organizar com você os valores que estão em aberto: as **mensalidades do site de 30/09 e de 30/10** (R$ 100,00 cada, referentes à hospedagem e ao agendamento online) e a **gestão da campanha do Google Ads de outubro** (R$ 150,00), totalizando **R$ 350,00**.", "Abaixo está o detalhamento de cada item, junto com os dados do Pix para facilitar."]}$json$::jsonb,
    timeout_milliseconds := 30000);
  $cmd$);
SELECT cron.schedule('limpeza-aviso-mensalidade-3010','10 23 30 10 *',
  $cmd$ select cron.unschedule('aviso-mensalidade-dentista-joao-3010'); $cmd$);
