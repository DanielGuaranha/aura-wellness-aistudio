-- ==============================================================================
-- CORREÇÃO DE PERMISSÕES RLS E GRANTS PARA O SUPABASE (ANON E AUTHENTICATED)
-- Projeto: Aura Wellness Platform
-- ==============================================================================

-- 1. Garantir permissões básicas nas tabelas para anon e authenticated
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO anon, authenticated;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO anon, authenticated;

-- 2. Garantir permissões nos buckets de storage
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA storage TO anon, authenticated;

-- 3. Recriar RLS policies para profiles (garantindo leitura pública para perfis ativos)
DROP POLICY IF EXISTS "Public read active profiles" ON public.profiles;
CREATE POLICY "Public read active profiles" ON public.profiles FOR SELECT USING (
  is_active = TRUE OR id = auth.uid() OR EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
);

DROP POLICY IF EXISTS "Users insert own profile" ON public.profiles;
CREATE POLICY "Users insert own profile" ON public.profiles FOR INSERT WITH CHECK (id = auth.uid() OR auth.role() = 'anon');

DROP POLICY IF EXISTS "Users update own profile or admin" ON public.profiles;
CREATE POLICY "Users update own profile or admin" ON public.profiles FOR UPDATE USING (
  id = auth.uid() OR EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
);

-- 4. site_settings public read
DROP POLICY IF EXISTS "Public read site settings" ON public.site_settings;
CREATE POLICY "Public read site settings" ON public.site_settings FOR SELECT USING (TRUE);

-- 5. services_offered public read
DROP POLICY IF EXISTS "Public read services" ON public.services_offered;
CREATE POLICY "Public read services" ON public.services_offered FOR SELECT USING (TRUE);

-- 6. gallery public read
DROP POLICY IF EXISTS "Public read gallery" ON public.gallery;
CREATE POLICY "Public read gallery" ON public.gallery FOR SELECT USING (is_approved = TRUE OR professional_id = auth.uid() OR EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'));

-- 7. classifieds public read
DROP POLICY IF EXISTS "Public read active classifieds" ON public.classifieds;
CREATE POLICY "Public read active classifieds" ON public.classifieds FOR SELECT USING (is_active = TRUE OR user_id = auth.uid() OR EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'));
