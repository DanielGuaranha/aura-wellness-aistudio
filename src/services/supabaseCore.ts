import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || import.meta.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || import.meta.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn('Supabase URL or Anon Key is missing. Please check your environment variables.');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  }
});

// TypeScript Interfaces for Aura Wellness Platform
export type UserRole = 'admin' | 'professional' | 'visitor';
export type ShiftStatus = 'available_now' | 'arriving_20m' | 'busy' | 'hidden';

export interface SiteSettings {
  id: string;
  site_name: string;
  logo_url: string;
  primary_color: string;
  global_enable_chat: boolean;
  global_enable_whatsapp: boolean;
  global_enable_telegram: boolean;
  auto_approve_media: boolean;
  updated_at: string;
}

export interface Profile {
  id: string;
  role: UserRole;
  full_name: string;
  slug: string;
  bio?: string;
  city: string;
  neighborhood: string;
  reference_point?: string;
  avatar_url?: string;
  welcome_audio_url?: string;
  shift_status: ShiftStatus;
  is_active: boolean;
  enable_internal_chat: boolean;
  enable_whatsapp: boolean;
  whatsapp_number?: string;
  enable_telegram: boolean;
  telegram_username?: string;
  require_chat_triage: boolean;
  pin_code?: string;
  created_at: string;
  updated_at: string;
}

export interface ServiceOffered {
  id: string;
  professional_id: string;
  title: string;
  duration_minutes: number;
  price: number;
  description?: string;
  created_at: string;
}

export interface GalleryItem {
  id: string;
  professional_id: string;
  image_url: string;
  caption?: string;
  is_approved: boolean;
  created_at: string;
}

export interface Chat {
  id: string;
  professional_id: string;
  visitor_id: string;
  visitor_name: string;
  last_message?: string;
  unread_count_professional: number;
  unread_count_visitor: number;
  created_at: string;
  updated_at: string;
  professional?: Profile;
}

export interface Message {
  id: string;
  chat_id: string;
  sender_id: string;
  content: string;
  is_triage: boolean;
  created_at: string;
}

export interface ClassifiedItem {
  id: string;
  user_id: string;
  title: string;
  type: 'sala_aluguel' | 'parceria' | 'outro';
  location: string;
  description: string;
  contact_info: string;
  is_active: boolean;
  created_at: string;
  user?: Profile;
}
