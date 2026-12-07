-- ==============================================================================
-- FORÇAR CONFIRMAÇÃO DE EMAIL PARA TODOS OS USUÁRIOS NO SUPABASE
-- ==============================================================================

UPDATE auth.users
SET email_confirmed_at = COALESCE(email_confirmed_at, NOW()),
    confirmation_token = '',
    recovery_token = ''
WHERE email_confirmed_at IS NULL;
