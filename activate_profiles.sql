-- ==============================================================================
-- SCRIPT DE ATIVAÇÃO AUTOMÁTICA DE PERFIS (CURADORIA DE TESTE)
-- ==============================================================================
UPDATE public.profiles
SET is_active = TRUE,
    shift_status = 'available_now'
WHERE is_active = FALSE;
