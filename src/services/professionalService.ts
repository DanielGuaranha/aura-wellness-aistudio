import { supabase, Profile, ShiftStatus, ServiceOffered } from './supabaseCore';

export const professionalService = {
  async ensureVisitorSession(): Promise<string | null> {
    const { data: { session } } = await supabase.auth.getSession();
    if (session?.user) {
      return session.user.id;
    }
    // Sign in anonymously as visitor
    const { data, error } = await supabase.auth.signInAnonymously({
      options: {
        data: {
          role: 'visitor',
          full_name: 'Visitante Anônimo',
          slug: 'visitor-' + Math.random().toString(36).substring(2, 8),
          city: 'Brasília - DF',
          neighborhood: 'Asa Sul'
        }
      }
    });
    if (error) {
      console.error('Anonymous sign-in error:', error);
      return null;
    }
    return data.user?.id || null;
  },

  async getActiveProfessionals(cityFilter?: string): Promise<Profile[]> {
    let query = supabase
      .from('profiles')
      .select('*')
      .eq('is_active', true)
      .neq('shift_status', 'hidden')
      .order('created_at', { ascending: false });

    if (cityFilter && cityFilter !== 'Todas') {
      query = query.eq('city', cityFilter);
    }

    const { data, error } = await query;
    if (error) {
      console.error('Error fetching active professionals:', error);
      return [];
    }
    return (data || []) as Profile[];
  },

  async getAllProfessionalsForAdmin(): Promise<Profile[]> {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching all professionals:', error);
      return [];
    }
    return (data || []) as Profile[];
  },

  async getProfileBySlug(slug: string): Promise<Profile | null> {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('slug', slug)
      .single();

    if (error || !data) return null;
    return data as Profile;
  },

  async getProfileById(id: string): Promise<Profile | null> {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', id)
      .single();

    if (error || !data) return null;
    return data as Profile;
  },

  async updateProfile(id: string, updates: Partial<Profile>): Promise<Profile> {
    const { data, error } = await supabase
      .from('profiles')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data as Profile;
  },

  async updateShiftStatus(id: string, status: ShiftStatus): Promise<Profile> {
    return this.updateProfile(id, { shift_status: status });
  },

  async updateContactSettings(id: string, settings: {
    enable_internal_chat: boolean;
    enable_whatsapp: boolean;
    whatsapp_number?: string;
    enable_telegram: boolean;
    telegram_username?: string;
    require_chat_triage: boolean;
  }): Promise<Profile> {
    return this.updateProfile(id, settings);
  },

  async getServices(professionalId: string): Promise<ServiceOffered[]> {
    const { data, error } = await supabase
      .from('services_offered')
      .select('*')
      .eq('professional_id', professionalId);

    if (error) return [];
    return data as ServiceOffered[];
  },

  async saveService(service: Partial<ServiceOffered>): Promise<ServiceOffered> {
    if (service.id) {
      const { data, error } = await supabase
        .from('services_offered')
        .update(service)
        .eq('id', service.id)
        .select()
        .single();
      if (error) throw error;
      return data as ServiceOffered;
    } else {
      const { data, error } = await supabase
        .from('services_offered')
        .insert([service])
        .select()
        .single();
      if (error) throw error;
      return data as ServiceOffered;
    }
  },

  async deleteService(id: string): Promise<void> {
    const { error } = await supabase.from('services_offered').delete().eq('id', id);
    if (error) throw error;
  }
};
