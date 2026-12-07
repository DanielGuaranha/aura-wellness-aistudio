import React from 'react';
import { Sparkles } from 'lucide-react';
import { SiteSettings } from '../services/supabaseCore';

interface FooterProps {
  settings: SiteSettings;
}

export const Footer: React.FC<FooterProps> = ({ settings }) => {
  return (
    <footer className="bg-stone-950 border-t border-stone-800 text-stone-400 py-12 px-4 sm:px-6 lg:px-8 mt-auto">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6 text-center md:text-left">
        <div className="flex items-center gap-3">
          <div 
            className="w-8 h-8 rounded-lg flex items-center justify-center text-white"
            style={{ backgroundColor: settings.primary_color }}
          >
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <span className="font-semibold text-stone-200">{settings.site_name}</span>
            <p className="text-xs text-stone-500 mt-0.5">Diretório Regional de Massoterapia, Estética e Bem-Estar</p>
          </div>
        </div>
        <p className="text-xs text-stone-500">
          © {new Date().getFullYear()} {settings.site_name}. Todos os direitos reservados. Ambiente seguro e verificado.
        </p>
      </div>
    </footer>
  );
};
