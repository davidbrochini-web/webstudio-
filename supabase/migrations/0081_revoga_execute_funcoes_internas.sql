-- 0081 — Tira o EXECUTE de visitantes (anon/authenticated/PUBLIC) em três
-- funções SECURITY DEFINER que não são chamadas pelo site (auditoria 09/12/2026).
-- As duas de trigger continuam funcionando: gatilho não depende de EXECUTE
-- de quem dispara. iris_testa_grants era um teste único (20/10) que cria e
-- apaga uma tabela — não deve ficar chamável por visitante.
REVOKE EXECUTE ON FUNCTION public.iris_testa_grants() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.demo_soft_delete_ao_perder_lead() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.protect_profile_privilege() FROM PUBLIC, anon, authenticated;
