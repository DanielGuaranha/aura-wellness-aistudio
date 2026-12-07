import React from 'react';
import { Sparkles, Users, Briefcase, Shield, LogIn } from 'lucide-react';
import { SiteSettings } from '../services/supabaseCore';

interface NavbarProps {
  currentView: string;
  setCurrentView: (view: string, param?: string) => void;
  settings: SiteSettings;
  userProfile: any;
  onLogout: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ currentView, setCurrentView, settings, userProfile, onLogout }) => {
  return (
    <>
      <header className="sticky top-0 z-50 bg-[#070709]/95 backdrop-blur-xl border-b border-neutral-800 text-neutral-100 shadow-2xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div 
            onClick={() => setCurrentView('vitrine')}
            className="flex items-center gap-3 cursor-pointer group"
          >
            <div 
              className="w-10 h-10 rounded-2xl flex items-center justify-center text-neutral-950 shadow-xl transition-transform group-hover:scale-105 bg-gradient-to-tr from-amber-500 to-amber-400"
            >
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-bold text-base tracking-tight text-neutral-100">
                {settings.site_name}
              </h1>
              <p className="text-[10px] text-amber-400/80 font-medium">Concierge & Bem-Estar</p>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-6 text-xs font-semibold">
            <button
              onClick={() => setCurrentView('vitrine')}
              className={`transition-colors hover:text-amber-400 flex items-center gap-1.5 ${currentView === 'vitrine' ? 'text-amber-400' : 'text-neutral-300'}`}
            >
              <Users className="w-4 h-4" /> Vitrine
            </button>
            <button
              onClick={() => setCurrentView('oportunidades')}
              className={`transition-colors hover:text-amber-400 flex items-center gap-1.5 ${currentView === 'oportunidades' ? 'text-amber-400' : 'text-neutral-300'}`}
            >
              <Briefcase className="w-4 h-4" /> Oportunidades
            </button>
          </nav>

          <div className="hidden md:flex items-center gap-3">
            {userProfile ? (
              <div className="flex items-center gap-3">
                {userProfile.role === 'admin' && (
                  <button
                    onClick={() => setCurrentView('admin')}
                    className="px-4 py-2 rounded-xl bg-neutral-900 border border-amber-500/50 text-amber-300 text-xs font-bold hover:bg-neutral-800 flex items-center gap-1.5 shadow-lg"
                  >
                    <Shield className="w-3.5 h-3.5 text-amber-400" /> Admin
                  </button>
                )}
                {userProfile.role === 'professional' && (
                  <button
                    onClick={() => setCurrentView('painel')}
                    className="px-4 py-2 rounded-xl bg-neutral-900 border border-neutral-800 text-neutral-200 text-xs font-bold hover:bg-neutral-800 flex items-center gap-1.5 shadow-lg"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-amber-400" /> Painel Profissional
                  </button>
                )}
                <button
                  onClick={onLogout}
                  className="text-xs text-neutral-400 hover:text-rose-400 transition-colors px-2 py-1"
                >
                  Sair
                </button>
              </div>
            ) : (
              <button
                onClick={() => setCurrentView('login')}
                className="px-5 py-2.5 rounded-2xl text-xs font-bold text-neutral-950 shadow-xl transition-all hover:scale-105 flex items-center gap-2 bg-gradient-to-r from-amber-500 to-amber-400"
              >
                <LogIn className="w-3.5 h-3.5" /> Área da Profissional
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Sticky Bottom Mobile Footer Dock (For mobile-first UX without cluttering top) */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-[#070709]/95 border-t border-neutral-800/80 backdrop-blur-2xl px-6 py-3 flex items-center justify-around shadow-2xl">
        <button
          onClick={() => setCurrentView('vitrine')}
          className={`flex flex-col items-center gap-1 text-[10px] font-medium transition-colors ${currentView === 'vitrine' ? 'text-amber-400 font-bold' : 'text-neutral-400'}`}
        >
          <Users className="w-5 h-5" />
          <span>Vitrine</span>
        </button>

        <button
          onClick={() => setCurrentView('oportunidades')}
          className={`flex flex-col items-center gap-1 text-[10px] font-medium transition-colors ${currentView === 'oportunidades' ? 'text-amber-400 font-bold' : 'text-neutral-400'}`}
        >
          <Briefcase className="w-5 h-5" />
          <span>Oportunidades</span>
        </button>

        {userProfile ? (
          <button
            onClick={() => setCurrentView(userProfile.role === 'admin' ? 'admin' : 'painel')}
            className="flex flex-col items-center gap-1 text-[10px] font-bold text-amber-400"
          >
            <Sparkles className="w-5 h-5 text-amber-400 animate-pulse" />
            <span>Meu Painel</span>
          </button>
        ) : (
          <button
            onClick={() => setCurrentView('login')}
            className="flex flex-col items-center gap-1 text-[10px] font-bold text-amber-400"
          >
            <LogIn className="w-5 h-5 text-amber-400" />
            <span>Área Profissional</span>
          </button>
        )}
      </div>
    </>
  );
};

