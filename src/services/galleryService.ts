import { supabase, GalleryItem } from './supabaseCore';

export const galleryService = {
  async getGallery(professionalId: string): Promise<GalleryItem[]> {
    const { data, error } = await supabase
      .from('gallery')
      .select('*')
      .eq('professional_id', professionalId)
      .order('created_at', { ascending: false });

    if (error) return [];
    return data as GalleryItem[];
  },

  async uploadMedia(file: File, bucket: 'avatars' | 'gallery' | 'audio', professionalId: string): Promise<string> {
    const fileExt = file.name.split('.').pop();
    const fileName = `${professionalId}-${Math.random().toString(36).substring(2, 15)}.${fileExt}`;
    const filePath = `${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from(bucket)
      .upload(filePath, file, { upsert: true });

    if (uploadError) throw uploadError;

    const { data } = supabase.storage.from(bucket).getPublicUrl(filePath);
    return data.publicUrl;
  },

  async addGalleryItem(item: { professional_id: string; image_url: string; caption?: string; is_approved: boolean }): Promise<GalleryItem> {
    const { data, error } = await supabase
      .from('gallery')
      .insert([item])
      .select()
      .single();

    if (error) throw error;
    return data as GalleryItem;
  },

  async deleteGalleryItem(id: string): Promise<void> {
    const { error } = await supabase.from('gallery').delete().eq('id', id);
    if (error) throw error;
  }
};
