import { supabase, Chat, Message } from './supabaseCore';

export const TRIAGE_PRESETS = [
  { id: '1', label: 'Valores e Duração', response: 'Olá! Nossas sessões padrão têm duração de 60 minutos com valores a partir de R$ 150. Trabalhamos com protocolos relaxantes, terapêuticos e estéticos personalizados.' },
  { id: '2', label: 'Bairro e Referência', response: 'Estamos localizados em região de fácil acesso, com estacionamento próximo e ambiente climatizado e discreto.' },
  { id: '3', label: 'Horário Hoje', response: 'Verifique nossos status de atendimento no topo do perfil ("Liberada Agora" ou "Chego em 20 min"). Caso haja vaga, agendamos com rapidez!' },
  { id: '4', label: 'Protocolos de Atendimento', response: 'Oferecemos massagem relaxante, drenagem linfática, modeladora, ventosoterapia e estética facial e corporal avançada.' }
];

export const chatService = {
  async getOrCreateChat(professionalId: string, visitorId: string, visitorName = 'Visitante'): Promise<Chat> {
    // Check if chat exists
    const { data: existing, error: searchError } = await supabase
      .from('chats')
      .select('*, professional:profiles!professional_id(*)')
      .eq('professional_id', professionalId)
      .eq('visitor_id', visitorId)
      .single();

    if (existing && !searchError) {
      return existing as Chat;
    }

    // Create new chat
    const { data: created, error: createError } = await supabase
      .from('chats')
      .insert([{
        professional_id: professionalId,
        visitor_id: visitorId,
        visitor_name: visitorName,
        last_message: 'Iniciou conversa',
        unread_count_professional: 0,
        unread_count_visitor: 0
      }])
      .select('*, professional:profiles!professional_id(*)')
      .single();

    if (createError) throw createError;
    return created as Chat;
  },

  async getChatsForUser(userId: string, role: 'professional' | 'visitor'): Promise<Chat[]> {
    const column = role === 'professional' ? 'professional_id' : 'visitor_id';
    const { data, error } = await supabase
      .from('chats')
      .select('*, professional:profiles!professional_id(*)')
      .eq(column, userId)
      .order('updated_at', { ascending: false });

    if (error) {
      console.error('Error fetching chats:', error);
      return [];
    }
    return (data || []) as Chat[];
  },

  async getMessages(chatId: string): Promise<Message[]> {
    const { data, error } = await supabase
      .from('messages')
      .select('*')
      .eq('chat_id', chatId)
      .order('created_at', { ascending: true });

    if (error) return [];
    return data as Message[];
  },

  async sendMessage(chatId: string, senderId: string, content: string, isTriage = false): Promise<Message> {
    const { data, error } = await supabase
      .from('messages')
      .insert([{
        chat_id: chatId,
        sender_id: senderId,
        content,
        is_triage: isTriage
      }])
      .select()
      .single();

    if (error) throw error;

    // Update chat last_message and updated_at
    await supabase
      .from('chats')
      .update({
        last_message: content,
        updated_at: new Date().toISOString()
      })
      .eq('id', chatId);

    return data as Message;
  },

  subscribeToMessages(chatId: string, onNewMessage: (msg: Message) => void) {
    return supabase
      .channel(`chat:${chatId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `chat_id=eq.${chatId}`
        },
        (payload) => {
          onNewMessage(payload.new as Message);
        }
      )
      .subscribe();
  }
};
