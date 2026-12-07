import React, { useState, useEffect } from 'react';
import { ArrowLeft, MapPin, Sparkles, MessageCircle, Phone, Send, CheckCircle2, Clock, Volume2, ShieldCheck, Image as ImageIcon } from 'lucide-react';
import { Profile, ServiceOffered, GalleryItem, SiteSettings } from '../services/supabaseCore';
import { professionalService } from '../services/professionalService';
import { galleryService } from '../services/galleryService';
import { chatService, TRIAGE_PRESETS } from '../services/chatService';

interface ProfileViewProps {
  slug: string;
  settings: SiteSettings;
  onBack: () => void;
  currentUser: any;
  onRequireLogin: () => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({ slug, settings, onBack, currentUser, onRequireLogin }) => {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [services, setServices] = useState<ServiceOffered[]>([]);
  const [gallery, setGallery] = useState<GalleryItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Chat & Triage state
  const [activeChat, setActiveChat] = useState<any>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [triageCompleted, setTriageCompleted] = useState(false);
  const [showChatModal, setShowChatModal] = useState(false);
  const [audioPlaying, setAudioPlaying] = useState(false);

  useEffect(() => {
    loadProfileData();
  }, [slug]);

  const loadProfileData = async () => {
    setLoading(true);
    const prof = await professionalService.getProfileBySlug(slug);
    if (prof) {
      setProfile(prof);
      const [srvs, gals] = await Promise.all([
        professionalService.getServices(prof.id),
        galleryService.getGallery(prof.id)
      ]);
      setServices(srvs);
      setGallery(gals);
    }
    setLoading(false);
  };

  const handleOpenChat = async () => {
    if (!currentUser) {
      // Ensure visitor session or prompt login
      const visitorId = await professionalService.ensureVisitorSession();
      if (!visitorId) {
        onRequireLogin();
        return;
      }
    }
    const visitorId = currentUser?.id || (await professionalService.ensureVisitorSession());
    if (!visitorId || !profile) return;

    try {
      const chat = await chatService.getOrCreateChat(profile.id, visitorId, currentUser?.user_metadata?.full_name || 'Visitante');
      setActiveChat(chat);
      const msgs = await chatService.getMessages(chat.id);
      setMessages(msgs);
      if (msgs.some(m => m.is_triage)) {
        setTriageCompleted(true);
      }
      setShowChatModal(true);

      // Subscribe to real-time messages
      chatService.subscribeToMessages(chat.id, (newMsg) => {
        setMessages(prev => [...prev, newMsg]);
      });
    } catch (err) {
      console.error('Error opening chat:', err);
    }
  };

  const handleSendTriagePreset = async (preset: typeof TRIAGE_PRESETS[0]) => {
    if (!activeChat) return;
    const visitorId = currentUser?.id || await professionalService.ensureVisitorSession();
    if (!visitorId) return;

    try {
      // Send user question
      await chatService.sendMessage(activeChat.id, visitorId, `Dúvida: ${preset.label}`, true);
      // Send professional automated answer
      await chatService.sendMessage(activeChat.id, profile!.id, preset.response, true);
      setTriageCompleted(true);
    } catch (err) {
      console.error('Error sending triage:', err);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMessage.trim() || !activeChat) return;
    const visitorId = currentUser?.id || await professionalService.ensureVisitorSession();
    if (!visitorId) return;

    try {
      await chatService.sendMessage(activeChat.id, visitorId, inputMessage.trim(), false);
      setInputMessage('');
    } catch (err) {
      console.error('Error sending message:', err);
    }
  };

  const handleWhatsAppClick = () => {
    if (!profile?.whatsapp_number) return;
    const cleanNumber = profile.whatsapp_number.replace(/\D/g, '');
    const url = `https://wa.me/55${cleanNumber}?text=Olá! Encontrei seu perfil no ${settings.site_name} e gostaria de saber mais sobre os atendimentos.`;
    window.open(url, '_blank');
  };

  const handleTelegramClick = () => {
    if (!profile?.telegram_username) return;
    const cleanUsername = profile.telegram_username.replace('@', '');
    const url = `https://t.me/${cleanUsername}`;
    window.open(url, '_blank');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-stone-950 flex items-center justify-center text-stone-400">
        <Sparkles className="w-8 h-8 animate-spin text-purple-500" />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-stone-950 text-stone-100 flex flex-col items-center justify-center p-4">
        <h2 className="text-xl font-bold mb-2">Profissional não encontrada</h2>
        <p className="text-xs text-stone-400 mb-6">O perfil solicitado pode ter sido desativado ou removido.</p>
        <button
          onClick={onBack}
          className="px-4 py-2 bg-stone-950 border border-stone-800 text-stone-300 rounded-xl text-xs font-semibold"
        >
          ← Voltar à Vitrine
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-stone-950 text-stone-100 pb-20">
      {/* Top bar */}
      <div className="bg-stone-900/90 border-b border-stone-800 sticky top-0 z-40 px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between backdrop-blur-md">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-xs font-medium text-stone-300 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Voltar à Vitrine
        </button>
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse"></span>
          <span className="text-xs font-semibold text-emerald-400">Perfil Verificado</span>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        {/* Profile Header Card */}
        <div className="bg-stone-900 border border-stone-800 rounded-3xl p-6 sm:p-8 shadow-2xl relative overflow-hidden mb-8">
          <div className="absolute top-0 right-0 w-64 h-64 bg-purple-600/10 rounded-full blur-3xl pointer-events-none"></div>

          <div className="flex flex-col md:flex-row items-center md:items-start gap-6 relative z-10">
            {/* Avatar */}
            <div className="w-32 h-32 sm:w-40 sm:h-40 rounded-2xl overflow-hidden bg-stone-950 border-2 border-stone-800 shadow-xl shrink-0">
              {profile.avatar_url ? (
                <img src={profile.avatar_url} alt={profile.full_name} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-stone-600 font-bold text-4xl">
                  {profile.full_name.substring(0, 2).toUpperCase()}
                </div>
              )}
            </div>

            {/* Info */}
            <div className="flex-1 text-center md:text-left">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-2">
                <h1 className="text-2xl sm:text-3xl font-bold text-stone-100">{profile.full_name}</h1>
                <span className="inline-flex items-center justify-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-950/80 text-emerald-400 border border-emerald-800/60 w-fit mx-auto md:mx-0">
                  <span className="w-2 h-2 rounded-full bg-emerald-400"></span> 
                  {profile.shift_status === 'available_now' ? 'Liberada Agora' : profile.shift_status === 'arriving_20m' ? 'Chego em 20 min' : 'Disponível'}
                </span>
              </div>

              <p className="text-xs sm:text-sm text-stone-300 flex items-center justify-center md:justify-start gap-1.5 mb-4">
                <MapPin className="w-4 h-4 text-purple-400" /> {profile.neighborhood}, {profile.city} {profile.reference_point && `• Ref: ${profile.reference_point}`}
              </p>

              <p className="text-xs sm:text-sm text-stone-300 leading-relaxed mb-6">
                {profile.bio || 'Profissional especializada em massoterapia relaxante e terapêutica. Ambiente climatizado, higienizado e atendimento de alta qualidade.'}
              </p>

              {/* Welcome Audio Player if present */}
              {profile.welcome_audio_url && (
                <div className="bg-stone-950/70 border border-stone-800 rounded-2xl p-4 flex items-center gap-4 mb-6">
                  <button
                    onClick={() => {
                      const audio = new Audio(profile.welcome_audio_url!);
                      audio.play();
                      setAudioPlaying(true);
                      audio.onended = () => setAudioPlaying(false);
                    }}
                    className="w-10 h-10 rounded-xl flex items-center justify-center text-white shadow-md transition-transform hover:scale-105 shrink-0"
                    style={{ backgroundColor: settings.primary_color }}
                  >
                    <Volume2 className={`w-5 h-5 ${audioPlaying ? 'animate-bounce' : ''}`} />
                  </button>
                  <div className="text-left flex-1">
                    <span className="text-xs font-semibold text-stone-200 block">Áudio de Boas-Vindas da Profissional</span>
                    <span className="text-[11px] text-stone-400">Ouça uma breve apresentação de 10-15s (MP3/OGG)</span>
                  </div>
                </div>
              )}

              {/* Contact Actions Bar */}
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-3">
                {profile.enable_internal_chat && (
                  <button
                    onClick={handleOpenChat}
                    className="px-5 py-2.5 rounded-xl text-xs font-semibold text-white shadow-lg transition-transform hover:scale-105 flex items-center gap-2"
                    style={{ backgroundColor: settings.primary_color }}
                  >
                    <MessageCircle className="w-4 h-4" /> Chat Interno & Triagem
                  </button>
                )}

                {profile.enable_whatsapp && profile.whatsapp_number && (
                  <button
                    onClick={handleWhatsAppClick}
                    className="px-5 py-2.5 rounded-xl text-xs font-semibold bg-emerald-900/80 border border-emerald-700/60 text-emerald-200 shadow-md transition-transform hover:scale-105 flex items-center gap-2"
                  >
                    <Phone className="w-4 h-4" /> WhatsApp Direto
                  </button>
                )}

                {profile.enable_telegram && profile.telegram_username && (
                  <button
                    onClick={handleTelegramClick}
                    className="px-5 py-2.5 rounded-xl text-xs font-semibold bg-sky-950 border border-sky-800 text-sky-300 shadow-md transition-transform hover:scale-105 flex items-center gap-2"
                  >
                    <Send className="w-4 h-4" /> Telegram
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Services / Menu */}
        <div className="mb-10">
          <h2 className="text-lg font-bold text-stone-100 mb-4 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-purple-400" /> Protocolos & Valores
          </h2>
          {services.length === 0 ? (
            <div className="bg-stone-900 border border-stone-800 rounded-2xl p-6 text-center text-xs text-stone-400">
              Nenhum protocolo cadastrado no momento. Consulte via chat interno.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {services.map((srv) => (
                <div key={srv.id} className="bg-stone-900 border border-stone-800 rounded-2xl p-5 shadow-lg flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-semibold text-stone-200 text-sm">{srv.title}</h3>
                      <span className="text-sm font-bold text-purple-400">
                        R$ {Number(srv.price).toFixed(2)}
                      </span>
                    </div>
                    {srv.description && (
                      <p className="text-xs text-stone-400 mb-4">{srv.description}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-2 text-xs text-stone-500 pt-3 border-t border-stone-800">
                    <Clock className="w-3.5 h-3.5 text-purple-400" /> Duração: {srv.duration_minutes} minutos
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Gallery */}
        {gallery.length > 0 && (
          <div className="mb-10">
            <h2 className="text-lg font-bold text-stone-100 mb-4 flex items-center gap-2">
              <ImageIcon className="w-4 h-4 text-purple-400" /> Galeria de Fotos & Ambiente
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {gallery.map((img) => (
                <div key={img.id} className="bg-stone-900 border border-stone-800 rounded-2xl overflow-hidden shadow-lg h-48">
                  <img src={img.image_url} alt={img.caption || 'Foto'} className="w-full h-full object-cover" />
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Triage & Real-time Chat Modal */}
      {showChatModal && (
        <div className="fixed inset-0 z-50 bg-stone-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-stone-900 border border-stone-800 w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden flex flex-col h-[600px]">
            {/* Chat header */}
            <div className="bg-stone-950 p-4 border-b border-stone-800 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl overflow-hidden bg-stone-900 border border-stone-800">
                  {profile.avatar_url ? (
                    <img src={profile.avatar_url} alt={profile.full_name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-xs font-bold text-stone-500">
                      {profile.full_name.substring(0, 2)}
                    </div>
                  )}
                </div>
                <div>
                  <h3 className="font-semibold text-sm text-stone-100">{profile.full_name}</h3>
                  <span className="text-[11px] text-emerald-400 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span> Chat de Triagem Seguro
                  </span>
                </div>
              </div>
              <button
                onClick={() => setShowChatModal(false)}
                className="text-stone-400 hover:text-stone-200 text-sm font-bold px-2 py-1"
              >
                ✕
              </button>
            </div>

            {/* Triage Presets if not yet completed */}
            {!triageCompleted && (
              <div className="bg-purple-950/30 border-b border-purple-900/40 p-4">
                <p className="text-xs font-semibold text-purple-300 mb-2">Selecione uma opção de triagem rápida:</p>
                <div className="grid grid-cols-2 gap-2">
                  {TRIAGE_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      onClick={() => handleSendTriagePreset(preset)}
                      className="px-3 py-2 rounded-xl text-xs font-medium bg-stone-900 border border-purple-800/50 text-purple-200 hover:bg-purple-950/60 transition-all text-left truncate"
                    >
                      • {preset.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Message list */}
            <div className="flex-1 p-4 overflow-y-auto space-y-3">
              {messages.length === 0 ? (
                <div className="text-center py-12 text-xs text-stone-500">
                  Inicie a conversa utilizando uma das opções de triagem acima ou digite sua mensagem.
                </div>
              ) : (
                messages.map((msg) => {
                  const isMe = msg.sender_id !== profile.id;
                  return (
                    <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-[80%] p-3 rounded-2xl text-xs leading-relaxed ${
                        isMe 
                          ? 'bg-purple-600 text-white rounded-br-none' 
                          : 'bg-stone-800 text-stone-200 rounded-bl-none border border-stone-700'
                      }`}>
                        {msg.content}
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Input Form */}
            <form onSubmit={handleSendMessage} className="p-3 bg-stone-950 border-t border-stone-800 flex gap-2">
              <input
                type="text"
                placeholder="Digite sua mensagem..."
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                className="flex-1 bg-stone-900 border border-stone-800 rounded-xl px-4 py-2.5 text-xs text-stone-200 placeholder-stone-500 focus:outline-none focus:border-purple-500"
              />
              <button
                type="submit"
                className="px-4 py-2.5 rounded-xl text-xs font-semibold text-white shadow-md transition-transform hover:scale-105"
                style={{ backgroundColor: settings.primary_color }}
              >
                Enviar
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
