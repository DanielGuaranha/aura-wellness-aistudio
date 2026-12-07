import React, { useState, useEffect, useRef } from 'react';
import { ShieldAlert, Sparkles, Phone, MessageCircle, Clock, CheckCircle2, Image as ImageIcon, Briefcase, LogOut, Mic, Square, Trash2, Plus, Edit3, Save, Check, User, Upload, Eye, X, ArrowRight, Heart, Star, LayoutDashboard, Send } from 'lucide-react';
import { Profile, ShiftStatus, ServiceOffered, GalleryItem, SiteSettings } from '../services/supabaseCore';
import { professionalService } from '../services/professionalService';
import { galleryService } from '../services/galleryService';
import { chatService } from '../services/chatService';

interface ProfessionalDashboardProps {
  user: any;
  settings: SiteSettings;
  onLogout: () => void;
}

type TabType = 'chat' | 'status' | 'perfil' | 'servicos' | 'galeria';

export const ProfessionalDashboard: React.FC<ProfessionalDashboardProps> = ({ user, settings, onLogout }) => {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [services, setServices] = useState<ServiceOffered[]>([]);
  const [gallery, setGallery] = useState<GalleryItem[]>([]);
  const [chats, setChats] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<TabType>('chat');
  const [activeChat, setActiveChat] = useState<any>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [replyText, setReplyText] = useState('');
  const [loading, setLoading] = useState(true);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isSavingAll, setIsSavingAll] = useState(false);

  // Unified form state for ALL tabs (Save All in 1 Click)
  const [fullName, setFullName] = useState('');
  const [bio, setBio] = useState('');
  const [neighborhood, setNeighborhood] = useState('');
  const [referencePoint, setReferencePoint] = useState('');
  const [whatsappNumber, setWhatsappNumber] = useState('');

  // New Service Form
  const [newServiceTitle, setNewServiceTitle] = useState('');
  const [newServicePrice, setNewServicePrice] = useState('');
  const [newServiceDuration, setNewServiceDuration] = useState('30');

  // Preview & Multiple Upload State
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [previewUrls, setPreviewUrls] = useState<string[]>([]);
  const [uploadingBatch, setUploadingBatch] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  // Avatar thumbnail preview state
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);

  // Audio recording state
  const [isRecording, setIsRecording] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  useEffect(() => {
    loadDashboardData();
  }, [user]);

  const loadDashboardData = async () => {
    setLoading(true);
    const prof = await professionalService.getProfileById(user.id);
    if (prof) {
      setProfile(prof);
      setFullName(prof.full_name);
      setBio(prof.bio || '');
      setNeighborhood(prof.neighborhood);
      setReferencePoint(prof.reference_point || '');
      setWhatsappNumber(prof.whatsapp_number || '');
      if (prof.avatar_url) {
        setAvatarPreview(prof.avatar_url);
      }

      const [srvs, gals, chs] = await Promise.all([
        professionalService.getServices(prof.id),
        galleryService.getGallery(prof.id),
        chatService.getChatsForUser(prof.id, 'professional')
      ]);
      setServices(srvs);
      setGallery(gals);
      setChats(chs);
    }
    setLoading(false);
  };

  const handlePanicButton = () => {
    localStorage.clear();
    sessionStorage.clear();
    window.location.replace('https://google.com');
  };

  const handleShiftChange = async (status: ShiftStatus) => {
    if (!profile) return;
    try {
      const updated = await professionalService.updateShiftStatus(profile.id, status);
      setProfile(updated);
      showToast('✨ Turno atualizado com sucesso!');
    } catch (err) {
      showToast('❌ Erro ao atualizar turno.');
    }
  };

  // Master Save All Function (Saves Profile, WhatsApp, etc. simultaneously)
  const handleSaveAllChanges = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!profile) return;
    setIsSavingAll(true);

    try {
      let avatarUrl = profile.avatar_url;
      if (avatarFile) {
        avatarUrl = await galleryService.uploadMedia(avatarFile, 'avatars', profile.id);
      }

      const updated = await professionalService.updateProfile(profile.id, {
        full_name: fullName,
        bio,
        neighborhood,
        reference_point: referencePoint,
        whatsapp_number: whatsappNumber,
        avatar_url: avatarUrl
      });
      setProfile(updated);
      setAvatarPreview(avatarUrl || null);
      showToast('✨ Alterações salvas com sucesso em todas as seções!');
    } catch (err) {
      showToast('❌ Erro ao salvar alterações.');
    } finally {
      setIsSavingAll(false);
    }
  };

  const handleAvatarFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setAvatarFile(file);
      setAvatarPreview(URL.createObjectURL(file));
      showToast('📷 Foto de perfil selecionada. Clique em "Salvar Alterações".');
    }
  };

  // Multiple Photos Preview Handler with error resilience
  const handleFileSelection = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const fileArray = Array.from(files);
    setSelectedFiles(fileArray);

    const urls = fileArray.map(file => URL.createObjectURL(file));
    setPreviewUrls(urls);
  };

  const handleConfirmBatchUpload = async () => {
    if (selectedFiles.length === 0 || !profile) return;
    setUploadingBatch(true);
    setUploadProgress(0);

    try {
      const total = selectedFiles.length;
      for (let i = 0; i < total; i++) {
        const file = selectedFiles[i];
        try {
          const url = await galleryService.uploadMedia(file, 'gallery', profile.id);
          await galleryService.addGalleryItem({
            professional_id: profile.id,
            image_url: url,
            is_approved: settings.auto_approve_media
          });
        } catch (singleErr) {
          console.error('Error uploading single file:', singleErr);
        }
        setUploadProgress(Math.round(((i + 1) / total) * 100));
      }

      const gals = await galleryService.getGallery(profile.id);
      setGallery(gals);
      setSelectedFiles([]);
      setPreviewUrls([]);
      showToast(`✨ Sucesso! ${total} foto(s) enviada(s) para a galeria.`);
    } catch (err) {
      showToast('❌ Erro durante o upload em lote.');
    } finally {
      setUploadingBatch(false);
      setUploadProgress(0);
    }
  };

  // Set Cover Photo with immediate visual confirmation badge
  const handleSetCoverPhoto = async (imageUrl: string) => {
    if (!profile) return;
    try {
      const updated = await professionalService.updateProfile(profile.id, { avatar_url: imageUrl });
      setProfile(updated);
      setAvatarPreview(imageUrl);
      showToast('⭐ Foto definida como Capa Oficial com sucesso!');
    } catch (err) {
      showToast('❌ Erro ao definir foto de capa.');
    }
  };

  // Audio Recording
  const startRecording = async () => {
    audioChunksRef.current = [];
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const file = new File([audioBlob], 'welcome-voice.webm', { type: 'audio/webm' });
        showToast('Salvando áudio de boas-vindas...');
        try {
          const url = await galleryService.uploadMedia(file, 'audio', profile!.id);
          const updated = await professionalService.updateProfile(profile!.id, { welcome_audio_url: url });
          setProfile(updated);
          showToast('✨ Áudio de boas-vindas gravado e salvo com sucesso!');
        } catch (err) {
          showToast('❌ Erro ao salvar áudio.');
        }
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch (err) {
      showToast('❌ Permissão de microfone negada.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop());
      setIsRecording(false);
    }
  };

  // Services CRUD
  const handleAddService = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile || !newServiceTitle || !newServicePrice) return;
    try {
      await professionalService.saveService({
        professional_id: profile.id,
        title: newServiceTitle,
        price: parseFloat(newServicePrice),
        duration_minutes: parseInt(newServiceDuration)
      });
      setNewServiceTitle('');
      setNewServicePrice('');
      const srvs = await professionalService.getServices(profile.id);
      setServices(srvs);
      showToast('✨ Protocolo adicionado!');
    } catch (err) {
      showToast('❌ Erro ao adicionar protocolo.');
    }
  };

  const handleDeleteService = async (id: string) => {
    if (!confirm('Deseja excluir este protocolo?')) return;
    try {
      await professionalService.deleteService(id);
      setServices(services.filter(s => s.id !== id));
      showToast('✨ Protocolo removido.');
    } catch (err) {
      showToast('❌ Erro ao remover protocolo.');
    }
  };

  const handleDeleteGalleryItem = async (id: string) => {
    if (!confirm('Deseja excluir esta foto?')) return;
    try {
      await galleryService.deleteGalleryItem(id);
      setGallery(gallery.filter(g => g.id !== id));
      showToast('✨ Foto removida.');
    } catch (err) {
      showToast('❌ Erro ao remover foto.');
    }
  };

  const handleOpenChat = async (chat: any) => {
    setActiveChat(chat);
    const msgs = await chatService.getMessages(chat.id);
    setMessages(msgs);

    chatService.subscribeToMessages(chat.id, (newMsg) => {
      setMessages(prev => [...prev, newMsg]);
      if (newMsg.sender_id !== profile?.id) {
        if ('speechSynthesis' in window) {
          const speech = new SpeechSynthesisUtterance('Nova mensagem recebida.');
          speech.lang = 'pt-BR';
          window.speechSynthesis.speak(speech);
        }
      }
    });
  };

  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyText.trim() || !activeChat || !profile) return;
    try {
      await chatService.sendMessage(activeChat.id, profile.id, replyText.trim(), false);
      setReplyText('');
    } catch (err) {
      showToast('❌ Erro ao enviar mensagem.');
    }
  };

  if (loading || !profile) {
    return (
      <div className="min-h-screen bg-[#070709] flex items-center justify-center text-neutral-400">
        <Sparkles className="w-8 h-8 animate-spin text-amber-500" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#070709] text-neutral-100 pb-32 selection:bg-amber-500 selection:text-neutral-950 font-sans">
      {/* Toast notification */}
      {toastMessage && (
        <div className="fixed top-24 right-6 z-50 bg-neutral-900/95 border border-amber-500/50 text-amber-200 px-6 py-4 rounded-3xl shadow-2xl backdrop-blur-2xl flex items-center gap-3.5 animate-in fade-in slide-in-from-top-4 duration-300">
          <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
          <span className="text-xs font-semibold tracking-wide">{toastMessage}</span>
        </div>
      )}

      {/* Elite Glassmorphism Header Bar (Substituindo o visual antigo "PHP") */}
      <header className="bg-gradient-to-r from-neutral-900/90 via-[#0d0d12]/90 to-neutral-900/90 border-b border-neutral-800/80 sticky top-0 z-40 px-6 lg:px-16 py-5 flex items-center justify-between backdrop-blur-2xl shadow-2xl">
        <div className="flex items-center gap-5">
          <div className="relative">
            <div className="w-14 h-14 rounded-3xl overflow-hidden bg-neutral-950 border-2 border-amber-500/40 shadow-2xl shrink-0">
              {avatarPreview ? (
                <img src={avatarPreview} alt="Avatar" className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-xs font-bold text-amber-500">
                  {profile.full_name.substring(0, 2).toUpperCase()}
                </div>
              )}
            </div>
            <span className={`absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full border-2 border-neutral-950 ${profile.shift_status === 'available_now' ? 'bg-emerald-400 animate-pulse' : 'bg-neutral-500'}`}></span>
          </div>

          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="font-bold text-base tracking-tight text-neutral-100">{profile.full_name}</h1>
              <span className="text-[10px] bg-gradient-to-r from-amber-500/20 to-amber-600/20 text-amber-300 px-3 py-1 rounded-full border border-amber-500/30 font-bold tracking-widest uppercase shadow-sm">Aura VIP</span>
            </div>
            <p className="text-xs text-neutral-400 font-light mt-1 flex items-center gap-2">
              <span>📍 {profile.neighborhood}, {profile.city}</span>
              <span className="text-neutral-600">•</span>
              <span className="text-amber-400 font-medium">@{profile.slug}</span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <button
            onClick={() => handleSaveAllChanges()}
            disabled={isSavingAll}
            className="px-6 py-3 rounded-2xl text-xs font-bold text-neutral-950 shadow-xl transition-all hover:scale-105 active:scale-95 flex items-center gap-2 bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 shadow-amber-500/20"
          >
            <Save className="w-4 h-4" />
            <span>{isSavingAll ? 'Salvando...' : 'Salvar Alterações'}</span>
          </button>

          <button
            onClick={handlePanicButton}
            className="px-4 py-3 bg-rose-950/50 hover:bg-rose-900/80 border border-rose-800/40 text-rose-300 rounded-2xl text-xs font-semibold shadow-lg flex items-center gap-2 transition-all hover:scale-105"
            title="Encerra sessão e oculta dados instantaneamente"
          >
            <ShieldAlert className="w-4 h-4 text-rose-400" />
            <span className="hidden sm:inline">Saída Rápida</span>
          </button>
          
          <button
            onClick={onLogout}
            className="p-3 bg-neutral-800/60 hover:bg-neutral-800 text-neutral-300 hover:text-white rounded-2xl text-xs transition-colors border border-neutral-700/50"
            title="Sair da Conta"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Luxury Reordered Tabs (Mensagens & Triagem primeiro, Turno & Status segundo) */}
      <div className="bg-neutral-900/40 border-b border-neutral-800/60 sticky top-[93px] z-30 backdrop-blur-2xl">
        <div className="max-w-6xl mx-auto px-6 lg:px-16 flex items-center gap-3 overflow-x-auto scrollbar-none py-3.5">
          {[
            { id: 'chat', label: 'Mensagens & Triagem', icon: MessageCircle, badge: chats.length },
            { id: 'status', label: 'Turno & Status', icon: Clock },
            { id: 'perfil', label: 'Meu Perfil & Bio', icon: User },
            { id: 'servicos', label: 'Protocolos & Preços', icon: Briefcase },
            { id: 'galeria', label: 'Fotos & Áudio de Boas-Vindas', icon: ImageIcon }
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as TabType)}
                className={`px-6 py-3 rounded-2xl text-xs font-medium transition-all flex items-center gap-2.5 shrink-0 relative ${
                  isActive 
                    ? 'bg-gradient-to-r from-amber-500 to-amber-600 text-neutral-950 font-bold shadow-xl shadow-amber-500/20' 
                    : 'bg-neutral-900/80 border border-neutral-800 text-neutral-400 hover:text-neutral-200 hover:border-neutral-700'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-neutral-950' : 'text-amber-500'}`} />
                {tab.label}
                {tab.badge ? (
                  <span className={`ml-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${isActive ? 'bg-neutral-950 text-amber-400' : 'bg-amber-500 text-neutral-950'}`}>
                    {tab.badge}
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>
      </div>

      <main className="max-w-5xl mx-auto px-6 lg:px-16 pt-10">
        {/* TAB 1: MENSAGENS & TRIAGEM (Agora a primeira aba) */}
        {activeTab === 'chat' && (
          <div className="space-y-6 animate-in fade-in duration-500">
            <div className="bg-neutral-900/60 border border-neutral-800/80 rounded-3xl p-8 backdrop-blur-2xl shadow-2xl">
              <div className="max-w-xl mb-8">
                <span className="text-[11px] font-semibold text-amber-500 uppercase tracking-widest block mb-2">Canal Direto & Funil</span>
                <h2 className="text-2xl font-bold tracking-tight text-neutral-100 mb-2">Mensagens & Triagem de Clientes</h2>
                <p className="text-xs text-neutral-400 leading-relaxed">Atendimento em tempo real com agilidade e avisos sonoros automáticos para centenas de conversas.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Chat List */}
                <div className="bg-neutral-950/80 border border-neutral-800/80 rounded-3xl p-4 space-y-2.5 h-[520px] overflow-y-auto">
                  {chats.length === 0 ? (
                    <div className="text-center py-32 text-xs text-neutral-500">Nenhuma conversa no momento.</div>
                  ) : (
                    chats.map((c) => (
                      <div
                        key={c.id}
                        onClick={() => handleOpenChat(c)}
                        className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                          activeChat?.id === c.id
                            ? 'bg-amber-500/10 border-amber-500/50 text-amber-200 shadow-xl'
                            : 'bg-neutral-900/60 border-neutral-800 text-neutral-400 hover:border-neutral-700 hover:text-neutral-200'
                        }`}
                      >
                        <h4 className="font-bold text-xs text-neutral-200 mb-1">{c.visitor_name}</h4>
                        <p className="text-[11px] text-neutral-400 truncate font-light">{c.last_message || 'Nova conversa iniciada'}</p>
                      </div>
                    ))
                  )}
                </div>

                {/* Active Chat Window */}
                <div className="md:col-span-2 bg-neutral-950/80 border border-neutral-800/80 rounded-3xl flex flex-col h-[520px] shadow-2xl overflow-hidden">
                  {activeChat ? (
                    <>
                      <div className="p-4.5 border-b border-neutral-800 font-semibold text-xs text-neutral-200 flex items-center justify-between bg-neutral-900/40">
                        <span className="font-bold">Conversa com {activeChat.visitor_name}</span>
                        <span className="text-[10px] text-emerald-400 flex items-center gap-1.5 font-medium">
                          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span> Tempo Real Conectado
                        </span>
                      </div>

                      <div className="flex-1 p-5 overflow-y-auto space-y-4">
                        {messages.map((m) => {
                          const isMe = m.sender_id === profile.id;
                          return (
                            <div key={m.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                              <div className={`max-w-[80%] p-4 rounded-3xl text-xs leading-relaxed ${
                                isMe 
                                  ? 'bg-gradient-to-r from-amber-500 to-amber-600 text-neutral-950 rounded-br-none shadow-xl font-medium' 
                                  : 'bg-neutral-900 text-neutral-200 rounded-bl-none border border-neutral-800 font-light'
                              }`}>
                                {m.content}
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      <form onSubmit={handleSendReply} className="p-4 border-t border-neutral-800 flex gap-3 bg-neutral-900/40">
                        <input
                          type="text"
                          placeholder="Digite sua resposta..."
                          value={replyText}
                          onChange={(e) => setReplyText(e.target.value)}
                          className="flex-1 bg-neutral-900 border border-neutral-800 rounded-2xl px-5 py-3.5 text-xs text-neutral-200 focus:outline-none focus:border-amber-500"
                        />
                        <button
                          type="submit"
                          className="px-6 py-3.5 text-neutral-950 font-bold rounded-2xl text-xs shadow-xl transition-transform hover:scale-105 bg-gradient-to-r from-amber-500 to-amber-600"
                        >
                          Enviar
                        </button>
                      </form>
                    </>
                  ) : (
                    <div className="flex-1 flex items-center justify-center text-xs text-neutral-500 font-light">
                      Selecione uma conversa ao lado para responder.
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: TURNO & STATUS (Agora a segunda aba) */}
        {activeTab === 'status' && (
          <div className="space-y-6 animate-in fade-in duration-500">
            <div className="bg-neutral-900/60 border border-neutral-800/80 rounded-3xl p-8 backdrop-blur-2xl shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 right-0 w-96 h-96 bg-amber-500/5 rounded-full blur-3xl pointer-events-none"></div>

              <div className="max-w-xl mb-8">
                <span className="text-[11px] font-semibold text-amber-500 uppercase tracking-widest block mb-2">Controle em 1 Toque</span>
                <h2 className="text-2xl font-bold tracking-tight text-neutral-100 mb-2">Como você deseja atender agora?</h2>
                <p className="text-xs text-neutral-400 leading-relaxed">
                  Sua escolha reflete instantaneamente na vitrine pública para clientes no DF e Entorno, pausando ou ativando notificações.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  { id: 'available_now', title: 'Liberada Agora', desc: 'Destaque verde na vitrine para clientes buscarem atendimento imediato.', color: 'emerald', dot: 'bg-emerald-400 animate-pulse' },
                  { id: 'arriving_20m', title: 'Chego em 20 min', desc: 'Aviso rápido aos clientes que você está a caminho do consultório.', color: 'amber', dot: 'bg-amber-400' },
                  { id: 'busy', title: 'Em Atendimento', desc: 'Indica que você está ocupada com sessão em andamento.', color: 'rose', dot: 'bg-rose-400' },
                  { id: 'hidden', title: 'Pausada / Invisível', desc: 'Oculta seu perfil da vitrine pública com total discrição.', color: 'neutral', dot: 'bg-neutral-400' }
                ].map((st) => {
                  const isSelected = profile.shift_status === st.id;
                  return (
                    <button
                      key={st.id}
                      onClick={() => handleShiftChange(st.id as ShiftStatus)}
                      className={`p-6 rounded-3xl border text-left transition-all flex items-start gap-4 relative group ${
                        isSelected 
                          ? 'bg-neutral-900 border-amber-500/60 shadow-xl shadow-amber-500/10 ring-1 ring-amber-500/40' 
                          : 'bg-neutral-950/60 border-neutral-800/80 text-neutral-400 hover:border-neutral-700 hover:bg-neutral-900/40'
                      }`}
                    >
                      <span className={`w-3.5 h-3.5 rounded-full ${st.dot} mt-1 shrink-0`}></span>
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-1">
                          <h3 className={`font-bold text-sm ${isSelected ? 'text-amber-300' : 'text-neutral-200'}`}>{st.title}</h3>
                          {isSelected && <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded-md border border-amber-500/20">Ativo</span>}
                        </div>
                        <p className="text-xs text-neutral-400 leading-relaxed font-light">{st.desc}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: PERFIL & BIO */}
        {activeTab === 'perfil' && (
          <div className="space-y-6 animate-in fade-in duration-500">
            <div className="bg-neutral-900/60 border border-neutral-800/80 rounded-3xl p-8 backdrop-blur-2xl shadow-2xl space-y-6">
              <div className="max-w-xl">
                <span className="text-[11px] font-semibold text-amber-500 uppercase tracking-widest block mb-2">Identidade Profissional</span>
                <h2 className="text-2xl font-bold tracking-tight text-neutral-100 mb-2">Detalhes do seu Perfil</h2>
                <p className="text-xs text-neutral-400 leading-relaxed">Personalize como os clientes encontram você e entram em contato.</p>
              </div>

              <div className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-xs font-semibold text-neutral-300 mb-2">Nome Profissional</label>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full bg-neutral-950 border border-neutral-800 rounded-2xl px-4.5 py-3.5 text-xs text-neutral-200 focus:outline-none focus:border-amber-500 transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-neutral-300 mb-2">WhatsApp de Contato Direto</label>
                    <input
                      type="text"
                      value={whatsappNumber}
                      onChange={(e) => setWhatsappNumber(e.target.value)}
                      placeholder="61999999999"
                      className="w-full bg-neutral-950 border border-neutral-800 rounded-2xl px-4.5 py-3.5 text-xs text-neutral-200 focus:outline-none focus:border-amber-500 transition-colors"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-xs font-semibold text-neutral-300 mb-2">Bairro / Região</label>
                    <input
                      type="text"
                      required
                      value={neighborhood}
                      onChange={(e) => setNeighborhood(e.target.value)}
                      className="w-full bg-neutral-950 border border-neutral-800 rounded-2xl px-4.5 py-3.5 text-xs text-neutral-200 focus:outline-none focus:border-amber-500 transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-neutral-300 mb-2">Ponto de Referência</label>
                    <input
                      type="text"
                      value={referencePoint}
                      onChange={(e) => setReferencePoint(e.target.value)}
                      placeholder="Ex: Próximo à estação de metrô"
                      className="w-full bg-neutral-950 border border-neutral-800 rounded-2xl px-4.5 py-3.5 text-xs text-neutral-200 focus:outline-none focus:border-amber-500 transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-neutral-300 mb-2">Apresentação / Bio Detalhada</label>
                  <textarea
                    rows={4}
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    placeholder="Descreva suas técnicas, ambiente e diferenciais..."
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-2xl p-4.5 text-xs text-neutral-200 focus:outline-none focus:border-amber-500 transition-colors leading-relaxed"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: PROTOCOLOS & PREÇOS (Com 15 e 20 min incluídos) */}
        {activeTab === 'servicos' && (
          <div className="space-y-6 animate-in fade-in duration-500">
            <div className="bg-neutral-900/60 border border-neutral-800/80 rounded-3xl p-8 backdrop-blur-2xl shadow-2xl space-y-6">
              <div>
                <span className="text-[11px] font-semibold text-amber-500 uppercase tracking-widest block mb-2">Menu de Atendimento</span>
                <h2 className="text-2xl font-bold tracking-tight text-neutral-100 mb-2">Protocolos & Valores</h2>
                <p className="text-xs text-neutral-400">Cadastre as sessões que você realiza, especificando preço e duração exata.</p>
              </div>

              <form onSubmit={handleAddService} className="grid grid-cols-1 sm:grid-cols-5 gap-3 bg-neutral-950/80 p-5 border border-neutral-800/80 rounded-3xl">
                <input
                  type="text"
                  required
                  placeholder="Nome (ex: Massagem Rápida)"
                  value={newServiceTitle}
                  onChange={(e) => setNewServiceTitle(e.target.value)}
                  className="bg-neutral-900 border border-neutral-800 rounded-2xl px-4.5 py-3.5 text-xs text-neutral-200 sm:col-span-2 focus:outline-none focus:border-amber-500"
                />
                <input
                  type="number"
                  required
                  placeholder="Preço (R$)"
                  value={newServicePrice}
                  onChange={(e) => setNewServicePrice(e.target.value)}
                  className="bg-neutral-900 border border-neutral-800 rounded-2xl px-4.5 py-3.5 text-xs text-neutral-200 focus:outline-none focus:border-amber-500"
                />
                <select
                  value={newServiceDuration}
                  onChange={(e) => setNewServiceDuration(e.target.value)}
                  className="bg-neutral-900 border border-neutral-800 rounded-2xl px-3 py-3.5 text-xs text-neutral-200 focus:outline-none focus:border-amber-500 font-medium"
                >
                  <option value="15">15 min</option>
                  <option value="20">20 min</option>
                  <option value="30">30 min</option>
                  <option value="45">45 min</option>
                  <option value="60">60 min</option>
                  <option value="90">90 min</option>
                </select>
                <button
                  type="submit"
                  className="px-6 py-3.5 text-neutral-950 font-bold rounded-2xl text-xs shadow-lg flex items-center justify-center gap-2 transition-transform hover:scale-[1.02] bg-gradient-to-r from-amber-500 to-amber-600"
                >
                  <Plus className="w-4 h-4" /> Adicionar
                </button>
              </form>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {services.length === 0 ? (
                  <div className="col-span-2 text-center py-16 text-xs text-neutral-500 bg-neutral-950/40 rounded-3xl border border-neutral-800/50">
                    Nenhum protocolo cadastrado no momento.
                  </div>
                ) : (
                  services.map((srv) => (
                    <div key={srv.id} className="bg-neutral-950/60 border border-neutral-800/80 rounded-3xl p-5 flex items-center justify-between shadow-xl">
                      <div>
                        <h4 className="font-bold text-xs text-neutral-200 mb-1">{srv.title}</h4>
                        <p className="text-xs text-amber-400 font-semibold">R$ {Number(srv.price).toFixed(2)} • {srv.duration_minutes} min</p>
                      </div>
                      <button
                        onClick={() => handleDeleteService(srv.id)}
                        className="p-2.5 bg-neutral-900 hover:bg-rose-950/50 text-neutral-500 hover:text-rose-400 rounded-xl transition-colors border border-neutral-800"
                        title="Excluir"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: FOTOS & ÁUDIO */}
        {activeTab === 'galeria' && (
          <div className="space-y-6 animate-in fade-in duration-500">
            <div className="bg-neutral-900/60 border border-neutral-800/80 rounded-3xl p-8 backdrop-blur-2xl shadow-2xl flex flex-col items-center text-center">
              <span className="text-[11px] font-semibold text-amber-500 uppercase tracking-widest block mb-2">Apresentação Falada</span>
              <h3 className="font-bold text-base text-neutral-100 mb-1 flex items-center gap-2">
                <Mic className="w-4 h-4 text-amber-400" /> Áudio de Boas-Vindas (10-15s)
              </h3>
              <p className="text-xs text-neutral-400 mb-6 font-light max-w-md">Grave sua voz diretamente para humanizar seu atendimento.</p>
              {profile.welcome_audio_url && (
                <audio controls src={profile.welcome_audio_url} className="w-full max-w-md h-10 mb-4 rounded-xl" />
              )}
              <div className="w-full max-w-md">
                {!isRecording ? (
                  <button
                    onClick={startRecording}
                    className="w-full py-3.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-neutral-950 rounded-2xl text-xs font-bold shadow-lg flex items-center justify-center gap-2 transition-transform hover:scale-[1.02]"
                  >
                    <Mic className="w-4 h-4" /> Gravar Novo Áudio
                  </button>
                ) : (
                  <button
                    onClick={stopRecording}
                    className="w-full py-3.5 bg-rose-600 hover:bg-rose-700 text-white rounded-2xl text-xs font-bold shadow-lg flex items-center justify-center gap-2 animate-pulse"
                  >
                    <Square className="w-4 h-4" /> Parar & Salvar Áudio
                  </button>
                )}
              </div>
            </div>

            {/* Multiple Photos with Elite Preview Grid & Set Cover Button */}
            <div className="bg-neutral-900/60 border border-neutral-800/80 rounded-3xl p-8 backdrop-blur-2xl shadow-2xl space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <span className="text-[11px] font-semibold text-amber-500 uppercase tracking-widest block mb-2">Curadoria Visual</span>
                  <h2 className="text-2xl font-bold tracking-tight text-neutral-100 mb-1">Galeria & Foto de Capa</h2>
                  <p className="text-xs text-neutral-400">Envie múltiplas fotos e defina qualquer foto da galeria como capa oficial do perfil.</p>
                </div>

                <label className="px-6 py-3.5 rounded-2xl text-xs font-bold text-neutral-950 shadow-xl cursor-pointer transition-all hover:scale-105 inline-flex items-center justify-center gap-2 bg-gradient-to-r from-amber-500 to-amber-600">
                  <Upload className="w-4 h-4" /> Selecionar Múltiplas Fotos
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleFileSelection}
                    className="hidden"
                  />
                </label>
              </div>

              {/* Preview Grid before upload */}
              {previewUrls.length > 0 && (
                <div className="bg-neutral-950/80 border border-amber-500/30 rounded-3xl p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-amber-400">🔍 Pré-visualização ({previewUrls.length} fotos prontas para envio)</span>
                    <button
                      onClick={() => { setSelectedFiles([]); setPreviewUrls([]); }}
                      className="text-xs text-rose-400 hover:underline"
                    >
                      Cancelar
                    </button>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    {previewUrls.map((url, idx) => (
                      <div key={idx} className="relative rounded-2xl overflow-hidden h-36 bg-neutral-900 border border-neutral-800 shadow-lg">
                        <img src={url} alt="Preview" className="w-full h-full object-cover" />
                      </div>
                    ))}
                  </div>

                  <button
                    onClick={handleConfirmBatchUpload}
                    disabled={uploadingBatch}
                    className="w-full py-3.5 bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-400 hover:to-emerald-500 text-neutral-950 rounded-2xl text-xs font-bold shadow-xl transition-transform hover:scale-[1.01] flex items-center justify-center gap-2"
                  >
                    {uploadingBatch ? `Enviando... ${uploadProgress}%` : `✨ Confirmar e Enviar ${previewUrls.length} Foto(s) com Sucesso`}
                  </button>
                </div>
              )}

              {/* Published Gallery Grid with "Definir Capa" */}
              {gallery.length === 0 ? (
                <div className="text-center py-20 bg-neutral-950/40 border border-neutral-800/80 rounded-3xl text-xs text-neutral-500">
                  Sua galeria está vazia. Selecione várias fotos acima para começar.
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-2">
                  {gallery.map((item) => {
                    const isCover = profile.avatar_url === item.image_url;
                    return (
                      <div key={item.id} className="relative group rounded-3xl overflow-hidden h-48 bg-neutral-950 border border-neutral-800/80 shadow-2xl flex flex-col justify-between">
                        <img src={item.image_url} alt="Galeria" className="absolute inset-0 w-full h-full object-cover transition-transform group-hover:scale-105 duration-500" />
                        <div className="absolute inset-0 bg-gradient-to-t from-neutral-950/90 via-transparent to-transparent opacity-80"></div>
                        
                        {isCover && (
                          <span className="absolute top-3 left-3 bg-amber-500 text-neutral-950 text-[10px] font-bold px-2.5 py-1 rounded-full shadow-md z-10">
                            ⭐ Capa Oficial
                          </span>
                        )}

                        <div className="relative p-3.5 mt-auto flex items-center justify-between gap-2 z-10">
                          {!isCover && (
                            <button
                              onClick={() => handleSetCoverPhoto(item.image_url)}
                              className="px-3 py-1.5 bg-amber-500/90 hover:bg-amber-400 text-neutral-950 rounded-xl text-[10px] font-bold shadow-lg transition-transform hover:scale-105"
                            >
                              Ticar como Capa
                            </button>
                          )}
                          <button
                            onClick={() => handleDeleteGalleryItem(item.id)}
                            className="p-2 bg-rose-950/90 text-rose-300 border border-rose-800 rounded-xl hover:bg-rose-900 transition-colors ml-auto shadow-lg"
                            title="Excluir foto"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
