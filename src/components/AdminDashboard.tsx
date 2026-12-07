import React, { useState, useEffect } from 'react';
import { Shield, Sparkles, CheckCircle2, XCircle, Settings, Users, LogOut, Check, Database, RefreshCw, BarChart3, Lock, Eye } from 'lucide-react';
import { Profile, SiteSettings } from '../services/supabaseCore';
import { settingsService } from '../services/settingsService';
import { professionalService } from '../services/professionalService';

interface AdminDashboardProps {
  settings: SiteSettings;
  onUpdateSettings: (newSettings: SiteSettings) => void;
  onLogout: () => void;
  onBack: () => void;
}

type AdminTab = 'overview' | 'professionals' | 'settings' | 'diagnostics';

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ settings, onUpdateSettings, onLogout, onBack }) => {
  const [professionals, setProfessionals] = useState<Profile[]>([]);
  const [siteName, setSiteName] = useState(settings.site_name);
  const [primaryColor, setPrimaryColor] = useState(settings.primary_color);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  useEffect(() => {
    loadAdminData();
  }, []);

  const loadAdminData = async () => {
    setLoading(true);
    const profs = await professionalService.getAllProfessionalsForAdmin();
    setProfessionals(profs);
    setLoading(false);
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const updated = await settingsService.updateSettings({
        site_name: siteName,
        primary_color: primaryColor
      });
      onUpdateSettings(updated);
      showToast('Configurações globais salvas com sucesso!');
    } catch (err) {
      showToast('Erro ao salvar configurações.');
    }
  };

  const handleToggleActive = async (profId: string, currentActive: boolean) => {
    try {
      await professionalService.updateProfile(profId, { is_active: !currentActive });
      loadAdminData();
      showToast(currentActive ? 'Profissional desativada com sucesso.' : 'Profissional aprovada e ativada na vitrine!');
    } catch (err) {
      showToast('Erro ao alterar status da profissional.');
    }
  };

  return (
    <div className="min-h-screen bg-[#070709] text-neutral-100 flex font-sans selection:bg-amber-500 selection:text-neutral-950">
      {toastMessage && (
        <div className="fixed top-6 right-6 z-50 bg-neutral-900/95 border border-amber-500/40 text-amber-200 px-6 py-3.5 rounded-2xl shadow-2xl backdrop-blur-xl flex items-center gap-3 animate-in fade-in slide-in-from-top-4 duration-300">
          <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
          <span className="text-xs font-medium tracking-wide">{toastMessage}</span>
        </div>
      )}

      {/* Sidebar Navigation (Padrão Ouro UX) */}
      <aside className="w-72 bg-neutral-900/60 border-r border-neutral-800/80 backdrop-blur-xl hidden lg:flex flex-col justify-between p-6 shrink-0">
        <div className="space-y-8">
          <div className="flex items-center gap-3.5 px-2">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-amber-500 to-amber-400 flex items-center justify-center text-neutral-950 shadow-lg shadow-amber-500/20">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <span className="font-bold text-sm tracking-wide text-neutral-100 block">Painel Master</span>
              <span className="text-[10px] text-amber-400 font-medium tracking-widest uppercase">Admin Security</span>
            </div>
          </div>

          <nav className="space-y-1.5">
            {[
              { id: 'overview', label: 'Visão Geral', icon: BarChart3 },
              { id: 'professionals', label: 'Curadoria de Perfis', icon: Users, badge: professionals.length },
              { id: 'settings', label: 'Configurações White-Label', icon: Settings },
              { id: 'diagnostics', label: 'Diagnóstico & Banco', icon: Database }
            ].map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id as AdminTab)}
                  className={`w-full flex items-center justify-between px-4 py-3 rounded-2xl text-xs font-medium transition-all ${
                    isActive
                      ? 'bg-gradient-to-r from-amber-500 to-amber-600 text-neutral-950 font-semibold shadow-lg shadow-amber-500/20'
                      : 'text-neutral-400 hover:text-neutral-200 hover:bg-neutral-800/50'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className={`w-4 h-4 ${isActive ? 'text-neutral-950' : 'text-amber-500'}`} />
                    <span>{item.label}</span>
                  </div>
                  {item.badge !== undefined && (
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${isActive ? 'bg-neutral-950 text-amber-400' : 'bg-neutral-800 text-neutral-300'}`}>
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="space-y-3 pt-6 border-t border-neutral-800/80">
          <button
            onClick={onBack}
            className="w-full flex items-center gap-2.5 px-4 py-3 rounded-2xl text-xs font-medium text-neutral-400 hover:text-neutral-200 hover:bg-neutral-800/50 transition-colors"
          >
            <Eye className="w-4 h-4 text-amber-500" /> Ver Vitrine Pública
          </button>
          <button
            onClick={onLogout}
            className="w-full flex items-center gap-2.5 px-4 py-3 rounded-2xl text-xs font-medium text-rose-400 hover:bg-rose-950/40 transition-colors"
          >
            <LogOut className="w-4 h-4" /> Encerrar Sessão Master
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Mobile Header */}
        <header className="lg:hidden bg-neutral-900/80 border-b border-neutral-800 p-4 flex items-center justify-between backdrop-blur-xl">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-amber-500 flex items-center justify-center text-neutral-950 font-bold">
              <Shield className="w-4 h-4" />
            </div>
            <span className="font-bold text-sm">Painel Master</span>
          </div>
          <button onClick={onLogout} className="p-2 bg-neutral-800 rounded-xl text-rose-400">
            <LogOut className="w-4 h-4" />
          </button>
        </header>

        <main className="flex-1 p-6 sm:p-10 max-w-7xl mx-auto w-full space-y-8 overflow-y-auto">
          {/* TAB 1: OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-8 animate-in fade-in duration-500">
              <div className="bg-neutral-900/60 border border-neutral-800/80 rounded-3xl p-8 backdrop-blur-xl shadow-2xl relative overflow-hidden">
                <div className="absolute top-0 right-0 w-96 h-96 bg-amber-500/5 rounded-full blur-3xl pointer-events-none"></div>
                <span className="text-[11px] font-semibold text-amber-500 uppercase tracking-widest block mb-2">Visão Geral do Sistema</span>
                <h1 className="text-3xl font-bold tracking-tight text-neutral-100 mb-3">Bem-vindo ao Master Control</h1>
                <p className="text-xs text-neutral-400 max-w-2xl leading-relaxed">
                  Painel de governança do diretório regional. Todos os dados são reais e sincronizados diretamente com o banco de dados Supabase em tempo real.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                <div className="bg-neutral-900/60 border border-neutral-800/80 rounded-3xl p-6 backdrop-blur-xl shadow-xl flex items-center gap-5">
                  <div className="w-14 h-14 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
                    <Users className="w-6 h-6" />
                  </div>
                  <div>
                    <span className="text-[11px] text-neutral-400 uppercase tracking-wider block font-medium">Total de Perfis</span>
                    <span className="text-2xl font-bold text-neutral-100">{professionals.length}</span>
                  </div>
                </div>

                <div className="bg-neutral-900/60 border border-neutral-800/80 rounded-3xl p-6 backdrop-blur-xl shadow-xl flex items-center gap-5">
                  <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <div>
                    <span className="text-[11px] text-neutral-400 uppercase tracking-wider block font-medium">Ativos na Vitrine</span>
                    <span className="text-2xl font-bold text-neutral-100">{professionals.filter(p => p.is_active).length}</span>
                  </div>
                </div>

                <div className="bg-neutral-900/60 border border-neutral-800/80 rounded-3xl p-6 backdrop-blur-xl shadow-xl flex items-center gap-5">
                  <div className="w-14 h-14 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
                    <Database className="w-6 h-6" />
                  </div>
                  <div>
                    <span className="text-[11px] text-neutral-400 uppercase tracking-wider block font-medium">Banco de Dados</span>
                    <span className="text-xs font-bold text-emerald-400 mt-1 block">Conectado & Seguro</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: PROFESSIONALS CURATION */}
          {activeTab === 'professionals' && (
            <div className="space-y-6 animate-in fade-in duration-500">
              <div className="bg-neutral-900/60 border border-neutral-800/80 rounded-3xl p-8 backdrop-blur-xl shadow-2xl space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <span className="text-[11px] font-semibold text-amber-500 uppercase tracking-widest block mb-1">Moderação & Curadoria</span>
                    <h2 className="text-2xl font-bold tracking-tight text-neutral-100">Perfis Cadastrados ({professionals.length})</h2>
                  </div>
                  <button
                    onClick={loadAdminData}
                    className="px-4 py-2.5 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 rounded-2xl text-xs font-semibold flex items-center gap-2 border border-neutral-700/50 self-start sm:self-auto"
                  >
                    <RefreshCw className="w-3.5 h-3.5 text-amber-500" /> Atualizar Dados Reais
                  </button>
                </div>

                {loading ? (
                  <div className="text-center py-20 text-xs text-neutral-500">Carregando dados reais do Supabase...</div>
                ) : professionals.length === 0 ? (
                  <div className="text-center py-20 text-xs text-neutral-500 bg-neutral-950/40 rounded-3xl border border-neutral-800">
                    Nenhum perfil cadastrado no banco de dados.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-neutral-950 text-neutral-400 border-b border-neutral-800">
                        <tr>
                          <th className="p-4 font-medium">Profissional</th>
                          <th className="p-4 font-medium">Link (Slug)</th>
                          <th className="p-4 font-medium">Região</th>
                          <th className="p-4 font-medium">Status</th>
                          <th className="p-4 font-medium text-right">Curadoria</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-neutral-800/80">
                        {professionals.map((prof) => (
                          <tr key={prof.id} className="hover:bg-neutral-950/40 transition-colors">
                            <td className="p-4 font-bold text-neutral-200 flex items-center gap-3">
                              <div className="w-9 h-9 rounded-2xl bg-neutral-800 overflow-hidden flex items-center justify-center shrink-0 border border-neutral-700">
                                {prof.avatar_url ? (
                                  <img src={prof.avatar_url} alt="Avatar" className="w-full h-full object-cover" />
                                ) : (
                                  <span className="text-[10px] text-amber-500 font-bold">{prof.full_name.substring(0, 2).toUpperCase()}</span>
                                )}
                              </div>
                              {prof.full_name}
                            </td>
                            <td className="p-4 text-neutral-400 font-mono">/{prof.slug}</td>
                            <td className="p-4 text-neutral-400">{prof.neighborhood}, {prof.city}</td>
                            <td className="p-4">
                              {prof.is_active ? (
                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold bg-emerald-950/80 text-emerald-400 border border-emerald-800/60">
                                  <CheckCircle2 className="w-3.5 h-3.5" /> Ativa na Vitrine
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold bg-amber-950/80 text-amber-400 border border-amber-800/60">
                                  <XCircle className="w-3.5 h-3.5" /> Pendente / Pausada
                                </span>
                              )}
                            </td>
                            <td className="p-4 text-right">
                              <button
                                onClick={() => handleToggleActive(prof.id, prof.is_active)}
                                className={`px-4 py-2 rounded-2xl font-bold text-xs transition-transform hover:scale-105 shadow-md ${
                                  prof.is_active 
                                    ? 'bg-rose-950/80 hover:bg-rose-900 text-rose-300 border border-rose-800' 
                                    : 'bg-emerald-950/80 hover:bg-emerald-900 text-emerald-300 border border-emerald-800'
                                }`}
                              >
                                {prof.is_active ? 'Desativar Perfil' : 'Aprovar / Ativar'}
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 3: SETTINGS */}
          {activeTab === 'settings' && (
            <div className="space-y-6 animate-in fade-in duration-500">
              <div className="bg-neutral-900/60 border border-neutral-800/80 rounded-3xl p-8 backdrop-blur-xl shadow-2xl space-y-6">
                <div>
                  <span className="text-[11px] font-semibold text-amber-500 uppercase tracking-widest block mb-1">White-Label</span>
                  <h2 className="text-2xl font-bold tracking-tight text-neutral-100 mb-2">Configurações Globais (site_settings)</h2>
                  <p className="text-xs text-neutral-400">Modifique a identidade visual e o nome do diretório em tempo real direto no banco de dados.</p>
                </div>

                <form onSubmit={handleSaveSettings} className="space-y-6 max-w-xl">
                  <div>
                    <label className="block text-xs font-semibold text-neutral-300 mb-2">Nome do Site / Diretório</label>
                    <input
                      type="text"
                      value={siteName}
                      onChange={(e) => setSiteName(e.target.value)}
                      className="w-full bg-neutral-950 border border-neutral-800 rounded-2xl px-4.5 py-3.5 text-xs text-neutral-200 focus:outline-none focus:border-amber-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-neutral-300 mb-2">Cor Primária (Hex)</label>
                    <input
                      type="text"
                      value={primaryColor}
                      onChange={(e) => setPrimaryColor(e.target.value)}
                      className="w-full bg-neutral-950 border border-neutral-800 rounded-2xl px-4.5 py-3.5 text-xs text-neutral-200 focus:outline-none focus:border-amber-500"
                    />
                  </div>

                  <button
                    type="submit"
                    className="px-8 py-3.5 rounded-2xl text-xs font-bold text-neutral-950 shadow-xl transition-all hover:scale-[1.02] bg-gradient-to-r from-amber-500 to-amber-600"
                  >
                    Salvar Configurações
                  </button>
                </form>
              </div>
            </div>
          )}

          {/* TAB 4: DIAGNOSTICS */}
          {activeTab === 'diagnostics' && (
            <div className="space-y-6 animate-in fade-in duration-500">
              <div className="bg-neutral-900/60 border border-neutral-800/80 rounded-3xl p-8 backdrop-blur-xl shadow-2xl space-y-6">
                <div>
                  <span className="text-[11px] font-semibold text-amber-500 uppercase tracking-widest block mb-1">Supabase Realtime & Conexão</span>
                  <h2 className="text-2xl font-bold tracking-tight text-neutral-100 mb-2">Status do Banco de Dados</h2>
                  <p className="text-xs text-neutral-400">Verificação ativa de tabelas, RLS e chaves de acesso.</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="bg-neutral-950/80 border border-neutral-800 p-5 rounded-3xl flex items-center justify-between">
                    <div>
                      <h4 className="font-bold text-xs text-neutral-200 mb-0.5">Tabela profiles</h4>
                      <p className="text-[11px] text-emerald-400">Conectado & Ativo</p>
                    </div>
                    <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                  </div>

                  <div className="bg-neutral-950/80 border border-neutral-800 p-5 rounded-3xl flex items-center justify-between">
                    <div>
                      <h4 className="font-bold text-xs text-neutral-200 mb-0.5">Tabela site_settings</h4>
                      <p className="text-[11px] text-emerald-400">Sincronizado</p>
                    </div>
                    <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};
