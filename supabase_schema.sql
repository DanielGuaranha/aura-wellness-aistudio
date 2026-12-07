-- ==============================================================================
-- FASE 1: SUPABASE SQL SCHEMA, ENUMS, TRIGGERS, RLS & STORAGE BUCKETS
-- Projeto: Aura Wellness Platform
-- ==============================================================================

-- 1. ENUMS
CREATE TYPE public.user_role AS ENUM ('admin', 'professional', 'visitor');
CREATE TYPE public.shift_status_enum AS ENUM ('available_now', 'arriving_20m', 'busy', 'hidden');

-- 2. SITE SETTINGS (1 row global config)
CREATE TABLE public.site_settings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    site_name TEXT NOT NULL DEFAULT 'Aura Wellness DF',
    logo_url TEXT DEFAULT '',
    primary_color TEXT DEFAULT '#8b5cf6',
    global_enable_chat BOOLEAN DEFAULT TRUE,
    global_enable_whatsapp BOOLEAN DEFAULT TRUE,
    global_enable_telegram BOOLEAN DEFAULT TRUE,
    auto_approve_media BOOLEAN DEFAULT TRUE,
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Seed initial site_settings
INSERT INTO public.site_settings (id, site_name, primary_color, global_enable_chat, global_enable_whatsapp, global_enable_telegram, auto_approve_media)
VALUES ('00000000-0000-0000-0000-000000000001', 'Aura Wellness DF & Entorno', '#8b5cf6', TRUE, TRUE, TRUE, TRUE)
ON CONFLICT (id) DO NOTHING;

-- 3. PROFILES (Linked to auth.users)
CREATE TABLE public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    role public.user_role NOT NULL DEFAULT 'visitor',
    full_name TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    bio TEXT,
    city TEXT NOT NULL DEFAULT 'Brasília - DF',
    neighborhood TEXT NOT NULL,
    reference_point TEXT,
    avatar_url TEXT,
    welcome_audio_url TEXT,
    shift_status public.shift_status_enum DEFAULT 'hidden',
    is_active BOOLEAN DEFAULT FALSE,
    enable_internal_chat BOOLEAN DEFAULT TRUE,
    enable_whatsapp BOOLEAN DEFAULT FALSE,
    whatsapp_number TEXT,
    enable_telegram BOOLEAN DEFAULT FALSE,
    telegram_username TEXT,
    require_chat_triage BOOLEAN DEFAULT FALSE,
    pin_code TEXT, -- 6-digit numeric PIN for fast professional login
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. SERVICES OFFERED
CREATE TABLE public.services_offered (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    professional_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    duration_minutes INTEGER NOT NULL DEFAULT 60,
    price NUMERIC(10,2) NOT NULL DEFAULT 0.00,
    description TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. GALLERY (Photos & Media)
CREATE TABLE public.gallery (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    professional_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    image_url TEXT NOT NULL,
    caption TEXT,
    is_approved BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. CHATS (Conversations)
CREATE TABLE public.chats (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    professional_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    visitor_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    visitor_name TEXT DEFAULT 'Visitante',
    last_message TEXT,
    unread_count_professional INTEGER DEFAULT 0,
    unread_count_visitor INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. MESSAGES
CREATE TABLE public.messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    chat_id UUID NOT NULL REFERENCES public.chats(id) ON DELETE CASCADE,
    sender_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    is_triage BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 8. CLASSIFIEDS (Mural de Oportunidades)
CREATE TABLE public.classifieds (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    type TEXT NOT NULL DEFAULT 'sala_aluguel', -- 'sala_aluguel', 'parceria', 'outro'
    location TEXT NOT NULL,
    description TEXT NOT NULL,
    contact_info TEXT NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ==============================================================================
-- INDEXES FOR PERFORMANCE
-- ==============================================================================
CREATE INDEX idx_profiles_active_shift ON public.profiles(is_active, shift_status) WHERE is_active = TRUE AND shift_status != 'hidden';
CREATE INDEX idx_profiles_slug ON public.profiles(slug);
CREATE INDEX idx_chats_professional ON public.chats(professional_id);
CREATE INDEX idx_chats_visitor ON public.chats(visitor_id);
CREATE INDEX idx_messages_chat ON public.messages(chat_id);
CREATE INDEX idx_classifieds_active ON public.classifieds(is_active);

-- ==============================================================================
-- AUTOMATIC PROFILE TRIGGER ON SIGNUP
-- ==============================================================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, role, full_name, slug, city, neighborhood, is_active)
  VALUES (
    NEW.id,
    COALESCE((NEW.raw_user_meta_data->>'role')::public.user_role, 'visitor'),
    COALESCE(NEW.raw_user_meta_data->>'full_name', 'Usuário'),
    COALESCE(NEW.raw_user_meta_data->>'slug', 'user-' || SUBSTRING(NEW.id::text, 1, 8)),
    COALESCE(NEW.raw_user_meta_data->>'city', 'Brasília - DF'),
    COALESCE(NEW.raw_user_meta_data->>'neighborhood', 'Asa Sul'),
    COALESCE((NEW.raw_user_meta_data->>'is_active')::boolean, FALSE)
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ==============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ==============================================================================
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.services_offered ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gallery ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chats ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.classifieds ENABLE ROW LEVEL SECURITY;

-- 1. site_settings policies
CREATE POLICY "Public read site settings" ON public.site_settings FOR SELECT USING (TRUE);
CREATE POLICY "Admin update site settings" ON public.site_settings FOR UPDATE USING (
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
);

-- 2. profiles policies
CREATE POLICY "Public read active profiles" ON public.profiles FOR SELECT USING (
  is_active = TRUE OR id = auth.uid() OR EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
);
CREATE POLICY "Users insert own profile" ON public.profiles FOR INSERT WITH CHECK (id = auth.uid());
CREATE POLICY "Users update own profile or admin" ON public.profiles FOR UPDATE USING (
  id = auth.uid() OR EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
);

-- 3. services_offered policies
CREATE POLICY "Public read services" ON public.services_offered FOR SELECT USING (TRUE);
CREATE POLICY "Professional manage services" ON public.services_offered FOR ALL USING (
  professional_id = auth.uid() OR EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
);

-- 4. gallery policies
CREATE POLICY "Public read gallery" ON public.gallery FOR SELECT USING (is_approved = TRUE OR professional_id = auth.uid() OR EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'));
CREATE POLICY "Professional manage gallery" ON public.gallery FOR ALL USING (
  professional_id = auth.uid() OR EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
);

-- 5. chats policies
CREATE POLICY "Users read own chats" ON public.chats FOR SELECT USING (
  professional_id = auth.uid() OR visitor_id = auth.uid() OR EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
);
CREATE POLICY "Authenticated users create chat" ON public.chats FOR INSERT WITH CHECK (
  visitor_id = auth.uid() OR professional_id = auth.uid()
);
CREATE POLICY "Participants update chat" ON public.chats FOR UPDATE USING (
  professional_id = auth.uid() OR visitor_id = auth.uid() OR EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
);

-- 6. messages policies
CREATE POLICY "Participants read messages" ON public.messages FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.chats c WHERE c.id = chat_id AND (c.professional_id = auth.uid() OR c.visitor_id = auth.uid()))
  OR EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
);
CREATE POLICY "Participants insert messages" ON public.messages FOR INSERT WITH CHECK (
  sender_id = auth.uid() AND
  EXISTS (SELECT 1 FROM public.chats c WHERE c.id = chat_id AND (c.professional_id = auth.uid() OR c.visitor_id = auth.uid()))
);

-- 7. classifieds policies
CREATE POLICY "Public read active classifieds" ON public.classifieds FOR SELECT USING (is_active = TRUE OR user_id = auth.uid() OR EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'));
CREATE POLICY "Professionals manage classifieds" ON public.classifieds FOR ALL USING (
  user_id = auth.uid() OR EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
);

-- ==============================================================================
-- STORAGE BUCKETS CONFIGURATION
-- ==============================================================================
INSERT INTO storage.buckets (id, name, public) VALUES ('avatars', 'avatars', true) ON CONFLICT (id) DO NOTHING;
INSERT INTO storage.buckets (id, name, public) VALUES ('gallery', 'gallery', true) ON CONFLICT (id) DO NOTHING;
INSERT INTO storage.buckets (id, name, public) VALUES ('audio', 'audio', true) ON CONFLICT (id) DO NOTHING;

-- Storage RLS Policies
CREATE POLICY "Public Access Storage Avatars" ON storage.objects FOR SELECT USING (bucket_id = 'avatars');
CREATE POLICY "Authenticated Upload Storage Avatars" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'avatars' AND auth.role() = 'authenticated');
CREATE POLICY "Users Update Own Avatars" ON storage.objects FOR UPDATE USING (bucket_id = 'avatars' AND auth.uid() = owner);

CREATE POLICY "Public Access Storage Gallery" ON storage.objects FOR SELECT USING (bucket_id = 'gallery');
CREATE POLICY "Authenticated Upload Storage Gallery" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'gallery' AND auth.role() = 'authenticated');
CREATE POLICY "Users Update Own Gallery" ON storage.objects FOR UPDATE USING (bucket_id = 'gallery' AND auth.uid() = owner);

CREATE POLICY "Public Access Storage Audio" ON storage.objects FOR SELECT USING (bucket_id = 'audio');
CREATE POLICY "Authenticated Upload Storage Audio" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'audio' AND auth.role() = 'authenticated');
CREATE POLICY "Users Update Own Audio" ON storage.objects FOR UPDATE USING (bucket_id = 'audio' AND auth.uid() = owner);

-- 1. HABILITAR REALTIME NAS TABELAS ESSENCIAIS
ALTER PUBLICATION supabase_realtime ADD TABLE public.messages, public.chats, public.profiles;

-- 2. PROTEGER CAMPOS SENSÍVEIS (ROLE E IS_ACTIVE) CONTRA AUTO-PROMOÇÃO
CREATE OR REPLACE FUNCTION public.protect_profile_admin_fields()
RETURNS TRIGGER AS $$
BEGIN
  IF (NEW.role IS DISTINCT FROM OLD.role OR NEW.is_active IS DISTINCT FROM OLD.is_active) THEN
    IF NOT EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin') THEN
      RAISE EXCEPTION 'Apenas administradores podem alterar role ou status de assinatura.';
    END IF;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER tr_protect_profile_admin_fields
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.protect_profile_admin_fields();

-- 3. PERMITIR QUE O DONO APAGUE SUAS PRÓPRIAS FOTOS E ÁUDIOS NO STORAGE
CREATE POLICY "Users Delete Own Avatars" ON storage.objects FOR DELETE USING (bucket_id = 'avatars' AND auth.uid() = owner);
CREATE POLICY "Users Delete Own Gallery" ON storage.objects FOR DELETE USING (bucket_id = 'gallery' AND auth.uid() = owner);
CREATE POLICY "Users Delete Own Audio" ON storage.objects FOR DELETE USING (bucket_id = 'audio' AND auth.uid() = owner);

-- 4. IMPEDIR QUE VISITANTE ANÔNIMO CRIE CLASSIFICADOS (APENAS PROFISSIONAIS ATIVAS)
DROP POLICY IF EXISTS "Professionals manage classifieds" ON public.classifieds;
CREATE POLICY "Professionals manage classifieds" ON public.classifieds FOR ALL USING (
  user_id = auth.uid() AND EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('professional', 'admin'))
);

