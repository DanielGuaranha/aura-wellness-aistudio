-- ==============================================================================
-- CORREÇÃO DO TRIGGER DE CRIAÇÃO DE USUÁRIO (handle_new_user)
-- Projeto: Aura Wellness Platform
-- ==============================================================================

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
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Re-criar trigger
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
