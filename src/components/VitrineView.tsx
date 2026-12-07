import React, { useState, useEffect } from 'react';
import { Search, MapPin, CheckCircle2, Clock, Sparkles, Filter, ShieldCheck, Heart, ArrowUpRight } from 'lucide-react';
import { Profile, SiteSettings } from '../services/supabaseCore';
import { professionalService } from '../services/professionalService';

interface VitrineViewProps {
  settings: SiteSettings;
  onSelectProfile: (slug: string) => void;
}

const REGIONS = [
  'Todas',
  'Asa Sul',
  'Asa Norte',
  'Sudoeste',
  'Águas Claras',
  'Taguatinga',
  'Lago Sul',
  'Lago Norte',
  'Valparaíso - GO'
];

export const VitrineView: React.FC<VitrineViewProps> = ({ settings, onSelectProfile }) => {
  const [professionals, setProfessionals] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedRegion, setSelectedRegion] = useState('Todas');
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [gridCols, setGridCols] = useState<2 | 3 | 4>(3);

  useEffect(() => {
    loadProfessionals();
  }, [selectedRegion]);

  const loadProfessionals = async () => {
    setLoading(true);
    const data = await professionalService.getActiveProfessionals(selectedRegion === 'Todas' ? undefined : selectedRegion);
    setProfessionals(data);
    setLoading(false);
  };

  const filteredProfessionals = professionals.filter(p => {
    const matchesSearch = p.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          p.neighborhood.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          (p.bio && p.bio.toLowerCase().includes(searchTerm.toLowerCase()));
    
    if (onlyAvailable) {
      return matchesSearch && (p.shift_status === 'available_now' || p.shift_status === 'arriving_20m');
    }
    return matchesSearch;
  });

  const getGridClass = () => {
    switch (gridCols) {
      case 2:
        return 'grid grid-cols-1 sm:grid-cols-2 gap-8';
      case 4:
        return 'grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6';
      case 3:
      default:
        return 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8';
    }
  };

  const getShiftBadge = (status: string) => {
    switch (status) {
      case 'available_now':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-medium bg-emerald-950/60 text-emerald-400 border border-emerald-800/40 backdrop-blur-md">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span> Disponível Agora
          </span>
        );
      case 'arriving_20m':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-medium bg-amber-950/60 text-amber-400 border border-amber-800/40 backdrop-blur-md">
            <Clock className="w-3 h-3" /> Chego em 20 min
          </span>
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-[#050507] text-neutral-100 selection:bg-neutral-200 selection:text-neutral-900 font-sans pb-32">
      {/* Editorial Hero Section (Estilo High-End Concierge) - Compact for mobile immediate visibility */}
      <section className="relative pt-12 pb-8 px-4 sm:px-6 lg:px-16 border-b border-neutral-800/60 overflow-hidden">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[200px] bg-amber-500/10 rounded-full blur-[100px] pointer-events-none"></div>

        <div className="max-w-5xl mx-auto text-center relative z-10 space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[10px] font-semibold bg-neutral-900 border border-amber-500/30 text-amber-300 tracking-widest uppercase shadow-sm">
            <ShieldCheck className="w-3 h-3 text-amber-400" /> Curadoria Exclusiva • DF & Entorno
          </div>

          <h1 className="text-3xl sm:text-5xl font-light tracking-tight text-neutral-100 max-w-3xl mx-auto leading-[1.1]">
            O padrão mais elevado em <span className="font-normal italic text-amber-300">massoterapia</span> e bem-estar.
          </h1>

          <p className="text-xs sm:text-sm text-neutral-400 max-w-lg mx-auto font-light leading-relaxed">
            Diretório independente de profissionais verificadas. Atendimento humanizado e discrição absoluta.
          </p>

          {/* Minimalist Search Bar */}
          <div className="max-w-2xl mx-auto pt-4">
            <div className="bg-neutral-900/90 border border-neutral-800 p-2.5 rounded-2xl shadow-2xl backdrop-blur-xl flex flex-col sm:flex-row items-center gap-2">
              <div className="relative flex-1 w-full flex items-center px-3">
                <Search className="w-4 h-4 text-neutral-500 shrink-0 mr-3" />
                <input
                  type="text"
                  placeholder="Buscar por nome, bairro ou técnica..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full bg-transparent border-0 text-xs sm:text-sm text-neutral-200 placeholder-neutral-500 focus:outline-none py-2"
                />
              </div>

              <button
                onClick={() => setOnlyAvailable(!onlyAvailable)}
                className={`w-full sm:w-auto px-5 py-3 rounded-xl text-xs font-medium transition-all flex items-center justify-center gap-2 border ${
                  onlyAvailable 
                    ? 'bg-neutral-100 border-neutral-100 text-neutral-950 font-semibold shadow-lg' 
                    : 'bg-neutral-950/60 border-neutral-800 text-neutral-300 hover:border-neutral-700'
                }`}
              >
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> Disponíveis Hoje
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Region Filter Chips & Column View Selector */}
      <section className="max-w-7xl mx-auto px-6 lg:px-16 pt-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-neutral-800/60">
          <div className="flex items-center gap-2.5 overflow-x-auto pb-2 sm:pb-0 scrollbar-none w-full sm:w-auto">
            <span className="text-xs text-neutral-500 font-medium tracking-wide uppercase mr-2 shrink-0">Região:</span>
            {REGIONS.map((region) => {
              const isSelected = selectedRegion === region;
              return (
                <button
                  key={region}
                  onClick={() => setSelectedRegion(region)}
                  className={`px-5 py-2.5 rounded-xl text-xs font-medium whitespace-nowrap transition-all ${
                    isSelected
                      ? 'bg-neutral-100 text-neutral-950 font-semibold shadow-lg'
                      : 'bg-neutral-900/70 border border-neutral-800 text-neutral-400 hover:text-neutral-200 hover:border-neutral-700'
                  }`}
                >
                  {region}
                </button>
              );
            })}
          </div>

          {/* Grid Column Selector (2, 3, or 4 profiles side-by-side) */}
          <div className="flex items-center gap-2 shrink-0 self-end sm:self-auto">
            <span className="text-xs text-neutral-500 font-medium mr-1">Lado a lado:</span>
            {[2, 3, 4].map((cols) => (
              <button
                key={cols}
                onClick={() => setGridCols(cols as any)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all border ${
                  gridCols === cols
                    ? 'bg-amber-500 border-amber-400 text-neutral-950 shadow-md'
                    : 'bg-neutral-900 border-neutral-800 text-neutral-400 hover:text-neutral-200'
                }`}
              >
                {cols}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Editorial Grid of Professionals (High-End Bento/Card Layout) */}
      <section className="max-w-7xl mx-auto px-6 lg:px-16 pt-8">
        {loading ? (
          <div className={getGridClass()}>
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="bg-neutral-900/40 rounded-3xl h-[420px] border border-neutral-800 animate-pulse"></div>
            ))}
          </div>
        ) : filteredProfessionals.length === 0 ? (
          <div className="text-center py-28 bg-neutral-900/30 rounded-3xl border border-neutral-800/80 max-w-xl mx-auto">
            <Sparkles className="w-8 h-8 text-neutral-600 mx-auto mb-4" />
            <h3 className="text-sm font-semibold text-neutral-300 mb-1">Nenhuma profissional encontrada nesta região</h3>
            <p className="text-xs text-neutral-500 font-light">Tente limpar os filtros ou buscar por outro termo.</p>
          </div>
        ) : (
          <div className={getGridClass()}>
            {filteredProfessionals.map((prof) => (
              <div
                key={prof.id}
                onClick={() => onSelectProfile(prof.slug)}
                className="group bg-neutral-900/50 border border-neutral-800/90 rounded-3xl overflow-hidden shadow-2xl hover:border-neutral-700 transition-all duration-500 cursor-pointer flex flex-col"
              >
                {/* Photo & Badge Container */}
                <div className="relative h-72 bg-neutral-950 overflow-hidden">
                  {prof.avatar_url ? (
                    <img
                      src={prof.avatar_url}
                      alt={prof.full_name}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-neutral-900 text-neutral-600 font-bold text-2xl tracking-widest">
                      {prof.full_name.substring(0, 2).toUpperCase()}
                    </div>
                  )}

                  <div className="absolute top-4 right-4 z-10">
                    {getShiftBadge(prof.shift_status)}
                  </div>

                  <div className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-neutral-950/20 to-transparent opacity-90"></div>

                  <div className="absolute bottom-5 left-5 right-5 z-10">
                    <span className="text-[10px] uppercase tracking-widest font-semibold text-neutral-400 block mb-1">Especialista Verificada</span>
                    <h3 className="text-xl font-medium tracking-tight text-neutral-100 group-hover:text-neutral-300 transition-colors">
                      {prof.full_name}
                    </h3>
                  </div>
                </div>

                {/* Card Body */}
                <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <p className="text-xs text-neutral-400 flex items-center gap-1.5 font-light">
                      <MapPin className="w-3.5 h-3.5 text-neutral-500 shrink-0" /> {prof.neighborhood}, {prof.city}
                    </p>
                    <p className="text-xs text-neutral-300 line-clamp-2 font-light leading-relaxed">
                      {prof.bio || 'Atendimento profissional especializado em massoterapia relaxante e terapêutica em ambiente climatizado.'}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-neutral-800/80 flex items-center justify-between text-xs">
                    <span className="text-neutral-400 font-light flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4 text-neutral-400" /> Perfil Verificado
                    </span>
                    <span className="font-medium text-neutral-200 group-hover:text-neutral-100 flex items-center gap-1 transition-transform group-hover:translate-x-1">
                      Ver Perfil <ArrowUpRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
