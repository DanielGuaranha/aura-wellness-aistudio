import { supabase, SiteSettings } from './supabaseCore';

const DEFAULT_SETTINGS: SiteSettings = {
  id: '00000000-0000-0000-0000-000000000001',
  site_name: 'Aura Wellness DF & Entorno',
  logo_url: '',
  primary_color: '#8b5cf6',
  global_enable_chat: true,
  global_enable_whatsapp: true,
  global_enable_telegram: true,
  auto_approve_media: true,
  updated_at: new Date().toISOString()
};

export const settingsService = {
  async getSettings(): Promise<SiteSettings> {
    try {
      const { data, error } = await supabase
        .from('site_settings')
        .select('*')
        .single();

      if (error || !data) {
        return DEFAULT_SETTINGS;
      }
      return data as SiteSettings;
    } catch {
      return DEFAULT_SETTINGS;
    }
  },

  async updateSettings(updates: Partial<SiteSettings>): Promise<SiteSettings> {
      const { data, error } = await supabase
        .from('site_settings')
        .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', '00000000-0000-0000-0000-000000000001')
      .select()
      .single();

    if (error) throw error;
    return data as SiteSettings;
  }
};
