-- ==============================================================================
-- CORREÇÃO DEFINITIVA DO BANCO DE DADOS (SUPABASE)
-- Projeto: Aura Wellness Platform
-- ==============================================================================

-- 1. Garantir permissões globais
GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;
GRANT ALL ON ALL TABLES IN SCHEMA public TO anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO anon, authenticated, service_role;

-- 2. Limpar trigger anterior
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
DROP FUNCTION IF EXISTS public.handle_new_user();

-- 3. Criar função handle_new_user robusta com tratamento de erro
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (
    id, 
    role, 
    full_name, 
    slug, 
    city, 
    neighborhood, 
    is_active,
    enable_internal_chat,
    enable_whatsapp,
    enable_telegram,
    require_chat_triage
  )
  VALUES (
    NEW.id,
    COALESCE((NEW.raw_user_meta_data->>'role')::public.user_role, 'visitor'),
    COALESCE(NEW.raw_user_meta_data->>'full_name', 'Usuário'),
    COALESCE(NEW.raw_user_meta_data->>'slug', 'user-' || SUBSTRING(NEW.id::text, 1, 8)),
    COALESCE(NEW.raw_user_meta_data->>'city', 'Brasília - DF'),
    COALESCE(NEW.raw_user_meta_data->>'neighborhood', 'Asa Sul'),
    COALESCE((NEW.raw_user_meta_data->>'is_active')::boolean, FALSE),
    TRUE,
    FALSE,
    FALSE,
    FALSE
  )
  ON CONFLICT (id) DO UPDATE SET
    full_name = EXCLUDED.full_name,
    slug = EXCLUDED.slug,
    neighborhood = EXCLUDED.neighborhood;

  RETURN NEW;
EXCEPTION WHEN OTHERS THEN
  -- Log error details to postgres log
  RAISE NOTICE 'Error in handle_new_user trigger: %', SQLERRM;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 4. Registrar trigger em auth.users
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
