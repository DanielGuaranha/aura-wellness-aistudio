-- ==============================================================================
-- SCRIPT DE CRIAÇÃO E CONFIGURAÇÃO DE CONTAS DE TESTE (ADMIN E PROFISSIONAL)
-- Projeto: Aura Wellness Platform
-- ==============================================================================

-- Nota: Certifique-se de que os usuários já foram criados na aba Authentication do Supabase 
-- (ou cadastrados pela tela de login do app). Este script promove o admin e ativa a profissional de teste.

-- 1. Promover seu e-mail principal a Administrador Master
UPDATE public.profiles
SET role = 'admin', 
    is_active = TRUE,
    shift_status = 'available_now'
WHERE id IN (
  SELECT id FROM auth.users WHERE email = 'daniel.trabalho@gmail.com'
);

-- 2. Garantir que qualquer outra profissional cadastrada (ex: Lunna Oliveira) 
-- esteja com perfil ativo e turno liberado para aparecer imediatamente na Vitrine
UPDATE public.profiles
SET role = 'professional',
    is_active = TRUE,
    shift_status = 'available_now',
    bio = COALESCE(bio, 'Profissional especializada em massoterapia relaxante e terapêutica. Ambiente climatizado e atendimento de excelência.'),
    neighborhood = COALESCE(neighborhood, 'Asa Sul')
WHERE role = 'professional';
