import { supabase, ClassifiedItem } from './supabaseCore';

export const classifiedsService = {
  async getActiveClassifieds(): Promise<ClassifiedItem[]> {
    const { data, error } = await supabase
      .from('classifieds')
      .select('*, user:profiles!user_id(*)')
      .eq('is_active', true)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching classifieds:', error);
      return [];
    }
    return (data || []) as ClassifiedItem[];
  },

  async getUserClassifieds(userId: string): Promise<ClassifiedItem[]> {
    const { data, error } = await supabase
      .from('classifieds')
      .select('*, user:profiles!user_id(*)')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) return [];
    return data as ClassifiedItem[];
  },

  async saveClassified(item: Partial<ClassifiedItem>): Promise<ClassifiedItem> {
    if (item.id) {
      const { data, error } = await supabase
        .from('classifieds')
        .update(item)
        .eq('id', item.id)
        .select('*, user:profiles!user_id(*)')
        .single();
      if (error) throw error;
      return data as ClassifiedItem;
    } else {
      const { data, error } = await supabase
        .from('classifieds')
        .insert([item])
        .select('*, user:profiles!user_id(*)')
        .single();
      if (error) throw error;
      return data as ClassifiedItem;
    }
  },

  async deleteClassified(id: string): Promise<void> {
    const { error } = await supabase.from('classifieds').delete().eq('id', id);
    if (error) throw error;
  }
};
