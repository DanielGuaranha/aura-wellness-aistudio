import React, { useState, useEffect } from 'react';
import { Briefcase, MapPin, Phone, Plus, Sparkles, Building2 } from 'lucide-react';
import { ClassifiedItem, SiteSettings } from '../services/supabaseCore';
import { classifiedsService } from '../services/classifiedsService';

interface ClassifiedsViewProps {
  settings: SiteSettings;
  currentUser: any;
  onRequireLogin: () => void;
}

export const ClassifiedsView: React.FC<ClassifiedsViewProps> = ({ settings, currentUser, onRequireLogin }) => {
  const [classifieds, setClassifieds] = useState<ClassifiedItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  // Form state
  const [title, setTitle] = useState('');
  const [type, setType] = useState<'sala_aluguel' | 'parceria' | 'outro'>('sala_aluguel');
  const [location, setLocation] = useState('');
  const [description, setDescription] = useState('');
  const [contactInfo, setContactInfo] = useState('');

  useEffect(() => {
    loadClassifieds();
  }, []);

  const loadClassifieds = async () => {
    setLoading(true);
    const data = await classifiedsService.getActiveClassifieds();
    setClassifieds(data);
    setLoading(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      onRequireLogin();
      return;
    }

    try {
      await classifiedsService.saveClassified({
        user_id: currentUser.id,
        title,
        type,
        location,
        description,
        contact_info: contactInfo,
        is_active: true
      });
      setShowModal(false);
      setTitle('');
      setLocation('');
      setDescription('');
      setContactInfo('');
      loadClassifieds();
    } catch (err) {
      console.error('Error saving classified:', err);
    }
  };

  return (
    <div className="min-h-screen bg-stone-950 text-stone-100 pb-20">
      {/* Header */}
      <div className="bg-gradient-to-b from-stone-900 to-stone-950 py-16 px-4 sm:px-6 lg:px-8 border-b border-stone-800">
        <div className="max-w-4xl mx-auto text-center">
          <div 
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium mb-4 text-white shadow-md"
            style={{ backgroundColor: settings.primary_color }}
          >
            <Briefcase className="w-3.5 h-3.5" /> Mural de Oportunidades & Parcerias
          </div>
          <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-stone-100 mb-4">
            Locação de Salas & Parcerias Regionais
          </h1>
          <p className="text-stone-400 text-sm sm:text-base max-w-2xl mx-auto mb-8">
            Espaço dedicado para profissionais divulgarem sublocação de consultórios, salas de massagem e parcerias profissionais no DF e Entorno.
          </p>

          <button
            onClick={() => {
              if (!currentUser) {
                onRequireLogin();
              } else {
                setShowModal(true);
              }
            }}
            className="px-6 py-3 rounded-xl text-xs font-semibold text-white shadow-lg transition-transform hover:scale-105 inline-flex items-center gap-2"
            style={{ backgroundColor: settings.primary_color }}
          >
            <Plus className="w-4 h-4" /> Anunciar Oportunidade
          </button>
        </div>
      </div>

      {/* List */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10">
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div key={n} className="bg-stone-900/50 rounded-2xl h-64 border border-stone-800 animate-pulse"></div>
            ))}
          </div>
        ) : classifieds.length === 0 ? (
          <div className="text-center py-20 bg-stone-900/30 rounded-3xl border border-stone-800">
            <Building2 className="w-12 h-12 text-stone-600 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-stone-300 mb-1">Nenhum anúncio ativo no momento</h3>
            <p className="text-xs text-stone-500">Seja a primeira profissional a publicar uma oportunidade.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {classifieds.map((item) => (
              <div key={item.id} className="bg-stone-900 border border-stone-800 rounded-3xl p-6 shadow-xl flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="px-3 py-1 rounded-full text-[11px] font-semibold bg-purple-950/80 text-purple-300 border border-purple-800/60">
                      {item.type === 'sala_aluguel' ? 'Locação de Sala' : item.type === 'parceria' ? 'Parceria' : 'Outro'}
                    </span>
                    <span className="text-xs text-stone-500">
                      {new Date(item.created_at).toLocaleDateString('pt-BR')}
                    </span>
                  </div>

                  <h3 className="text-lg font-bold text-stone-100 mb-2">{item.title}</h3>
                  <p className="text-xs text-stone-400 flex items-center gap-1.5 mb-4">
                    <MapPin className="w-3.5 h-3.5 text-purple-400" /> {item.location}
                  </p>

                  <p className="text-xs text-stone-300 leading-relaxed mb-6">
                    {item.description}
                  </p>
                </div>

                <div className="pt-4 border-t border-stone-800 flex items-center justify-between">
                  <span className="text-xs text-stone-400 flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5 text-purple-400" /> {item.user?.full_name || 'Profissional'}
                  </span>
                  <a
                    href={`https://wa.me/55${item.contact_info.replace(/\D/g, '')}`}
                    target="_blank"
                    rel="noreferrer"
                    className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-emerald-950/80 border border-emerald-700/60 text-emerald-300 flex items-center gap-1.5 hover:bg-emerald-900 transition-colors"
                  >
                    <Phone className="w-3.5 h-3.5" /> Contato
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* New Classified Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-stone-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-stone-900 border border-stone-800 w-full max-w-lg rounded-3xl p-6 shadow-2xl">
            <h2 className="text-lg font-bold text-stone-100 mb-4">Publicar Oportunidade / Vaga</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-stone-300 mb-1">Título do Anúncio</label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Sublocação de sala na Asa Sul"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full bg-stone-950 border border-stone-800 rounded-xl px-4 py-2.5 text-xs text-stone-200"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-300 mb-1">Tipo de Oportunidade</label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value as any)}
                  className="w-full bg-stone-950 border border-stone-800 rounded-xl px-4 py-2.5 text-xs text-stone-200"
                >
                  <option value="sala_aluguel">Locação de Sala / Consultório</option>
                  <option value="parceria">Parceria Profissional</option>
                  <option value="outro">Outro</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-300 mb-1">Localização (Bairro / Cidade)</label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Asa Sul, Brasília - DF"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full bg-stone-950 border border-stone-800 rounded-xl px-4 py-2.5 text-xs text-stone-200"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-300 mb-1">Descrição Detalhada</label>
                <textarea
                  required
                  rows={4}
                  placeholder="Descreva os dias disponíveis, infraestrutura inclusa, valores..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full bg-stone-950 border border-stone-800 rounded-xl p-4 text-xs text-stone-200"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-300 mb-1">WhatsApp de Contato (com DDD)</label>
                <input
                  type="text"
                  required
                  placeholder="61999999999"
                  value={contactInfo}
                  onChange={(e) => setContactInfo(e.target.value)}
                  className="w-full bg-stone-950 border border-stone-800 rounded-xl px-4 py-2.5 text-xs text-stone-200"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 bg-stone-800 text-stone-300 rounded-xl text-xs font-semibold"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-white rounded-xl text-xs font-semibold shadow-md"
                  style={{ backgroundColor: settings.primary_color }}
                >
                  Publicar Anúncio
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
