-- ==============================================================================
-- COMANDO SQL PARA TORNAR SEU E-MAIL MASTER ADMIN
-- Projeto: Aura Wellness Platform
-- ==============================================================================

-- Substitua 'seu-email@gmail.com' pelo e-mail com o qual você faz login
UPDATE public.profiles
SET role = 'admin', is_active = TRUE
WHERE id IN (
  SELECT id FROM auth.users WHERE email = 'daniel.trabalho@gmail.com'
);
