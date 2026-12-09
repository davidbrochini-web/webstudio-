-- 0080 — Dr. João: quitação dos valores em aberto e lançamentos de dezembro
-- (pedido do David, 09/12/2026). Dado financeiro versionado por rastreabilidade.
-- O cliente pagou tudo o que estava pendente (R$ 450: mensalidades de 30/09,
-- 30/10 e 30/11 + gestão Ads de outubro). A data exata do pagamento não foi
-- informada: pago_em = data do registro (09/12/2026).

-- 1) Quita os 5 lançamentos que estavam em aberto (R$ 350).
UPDATE assinatura_pagamentos SET status = 'pago', pago_em = now(), updated_at = now()
WHERE id IN ('e72fd893-c7db-48ff-b7bb-154bd50e56b5','9c8e4fea-fa92-4dff-a164-cad2e5a36906',
             '13e75868-9ea0-4d57-b13f-63b0cdba1c87','7de566aa-d020-469c-af75-85ef519824bc',
             '7ba43d91-f2c0-434e-abe9-41fa676ac866')
  AND status <> 'pago';

-- 2) Mensalidades de novembro (venc. 30/11) nunca tinham sido lançadas;
--    entram já como pagas, para o histórico ficar completo (R$ 100).
INSERT INTO assinatura_pagamentos (item_id, valor_centavos, status, referencia, vencimento, pago_em) VALUES
 ('d2da6603-ea72-4ca6-83e6-a7d8e3ecfbb0', 5000, 'pago', 'Mensalidade novembro/2026 — Hospedagem', '2026-11-30', now()),
 ('43f91f78-8fdd-44f8-8c81-712d51e54c33', 5000, 'pago', 'Mensalidade novembro/2026 — Agendamento Personalizado', '2026-11-30', now());

-- 3) Em aberto a partir de agora (R$ 200):
--    gestão Ads do 2º ciclo (10% sobre R$ 1.000 de mídia) e mensalidades de 30/12.
INSERT INTO assinatura_pagamentos (item_id, valor_centavos, status, referencia, vencimento) VALUES
 ('5a1a0825-ce3a-4dd4-84b4-1c74c1de8522', 10000, 'pendente', 'Gestão Google Ads — 10% sobre R$ 1.000 de mídia (dezembro/2026)', '2026-12-20'),
 ('d2da6603-ea72-4ca6-83e6-a7d8e3ecfbb0', 5000, 'pendente', 'Mensalidade dezembro/2026 — Hospedagem', '2026-12-30'),
 ('43f91f78-8fdd-44f8-8c81-712d51e54c33', 5000, 'pendente', 'Mensalidade dezembro/2026 — Agendamento Personalizado', '2026-12-30');
