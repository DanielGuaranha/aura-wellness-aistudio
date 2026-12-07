import React, { useState, useEffect } from 'react';
import { Sparkles, Shield, Clock, ArrowRight, Lock, Mail, Eye, EyeOff, User, Check, Globe } from 'lucide-react';
import { supabase, SiteSettings } from '../services/supabaseCore';

interface LoginViewProps {
  settings: SiteSettings;
  onLoginSuccess: (user: any) => void;
  onBack: () => void;
}

export const LoginView: React.FC<LoginViewProps> = ({ settings, onLoginSuccess, onBack }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [sessionDuration, setSessionDuration] = useState<'8h' | '24h' | '7d' | '30d'>('7d');
  const [isRegistering, setIsRegistering] = useState(false);
  const [fullName, setFullName] = useState('');
  const [slug, setSlug] = useState('');
  const [neighborhood, setNeighborhood] = useState('Asa Sul');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Auto-generate slug when full name changes
  useEffect(() => {
    if (fullName) {
      const generated = fullName
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]/g, '-')
        .replace(/-+/g, '-')
        .replace(/^-|-$/g, '');
      setSlug(generated);
    }
  }, [fullName]);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      if (isRegistering) {
        if (password !== confirmPassword) {
          throw new Error('As senhas digitadas não coincidem. Por favor, verifique.');
        }
        if (password.length < 6) {
          throw new Error('A senha deve ter pelo menos 6 caracteres.');
        }

        const generatedSlug = slug || 'profissional-' + Math.random().toString(36).substring(2, 8);
        const { data, error: signUpError } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              role: 'professional',
              full_name: fullName,
              slug: generatedSlug,
              neighborhood,
              city: 'Brasília - DF',
              is_active: false
            }
          }
        });
        if (signUpError) throw signUpError;
        if (data.user) {
          alert('Cadastro realizado com sucesso! Aguarde a aprovação do administrador.');
          onLoginSuccess(data.user);
        }
      } else {
        const { data, error: signInError } = await supabase.auth.signInWithPassword({
          email,
          password
        });
        if (signInError) throw signInError;
        if (data.user) {
          if (rememberMe) {
            localStorage.setItem('aura_session_duration', sessionDuration);
          } else {
            localStorage.removeItem('aura_session_duration');
          }
          onLoginSuccess(data.user);
        }
      }
    } catch (err: any) {
      setError(err.message || 'Erro na autenticação. Verifique seus dados.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#070709] text-neutral-100 flex flex-col items-center justify-start py-12 px-6 selection:bg-amber-500 selection:text-neutral-950 font-sans overflow-y-auto">
      <div className="w-full max-w-md bg-neutral-900/85 border border-neutral-800/80 rounded-3xl p-8 sm:p-10 shadow-2xl backdrop-blur-2xl relative overflow-hidden my-auto">
        <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="text-center mb-8">
          <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-neutral-950 mx-auto mb-4 shadow-xl bg-gradient-to-tr from-amber-500 to-amber-400">
            <Sparkles className="w-7 h-7" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-neutral-100">
            {isRegistering ? 'Criar Perfil Profissional' : 'Acesso ao Painel'}
          </h1>
          <p className="text-xs text-neutral-400 mt-1 font-light">{settings.site_name}</p>
        </div>

        {error && (
          <div className="bg-rose-950/80 border border-rose-800/60 text-rose-300 p-3.5 rounded-2xl text-xs mb-6 font-medium animate-in fade-in">
            {error}
          </div>
        )}

        <form onSubmit={handleAuth} className="space-y-4" autoComplete="off">
          {isRegistering && (
            <>
              <div>
                <label className="block text-xs font-semibold text-neutral-300 mb-1.5">Nome Completo / Profissional</label>
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
                  <input
                    type="text"
                    required
                    placeholder="Ex: Ana Clara Massoterapia"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-2xl pl-11 pr-4.5 py-3.5 text-xs text-neutral-200 focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              {/* Live URL Slug Preview & Customization */}
              <div className="bg-neutral-950/90 border border-neutral-800 rounded-2xl p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-amber-400 flex items-center gap-1.5">
                    <Globe className="w-3.5 h-3.5" /> Seu Link Personalizado na Vitrine:
                  </span>
                </div>
                <div className="bg-neutral-900 border border-neutral-800 rounded-xl px-3.5 py-2.5 flex items-center gap-2 overflow-x-auto">
                  <span className="text-[11px] text-neutral-500 shrink-0">aurawellness.df/perfil/</span>
                  <input
                    type="text"
                    required
                    value={slug}
                    onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''))}
                    className="bg-transparent text-xs font-mono text-amber-300 focus:outline-none w-full"
                  />
                </div>
                <p className="text-[10px] text-neutral-500">Você pode editar o link acima se desejar um endereço diferente.</p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-neutral-300 mb-1.5">Bairro / Região de Atendimento</label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Asa Sul"
                  value={neighborhood}
                  onChange={(e) => setNeighborhood(e.target.value)}
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-2xl px-4.5 py-3.5 text-xs text-neutral-200 focus:outline-none focus:border-amber-500"
                />
              </div>
            </>
          )}

          <div>
            <label className="block text-xs font-semibold text-neutral-300 mb-1.5">E-mail de Acesso</label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
              <input
                type="email"
                required
                placeholder="seu@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-neutral-950 border border-neutral-800 rounded-2xl pl-11 pr-4.5 py-3.5 text-xs text-neutral-200 focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-neutral-300 mb-1.5">Senha de Acesso</label>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                placeholder="Mínimo de 6 caracteres"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-neutral-950 border border-neutral-800 rounded-2xl pl-11 pr-12 py-3.5 text-xs text-neutral-200 focus:outline-none focus:border-amber-500"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-200"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {isRegistering && (
            <div>
              <label className="block text-xs font-semibold text-neutral-300 mb-1.5">Confirme a Senha</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder="Digite a senha novamente"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className={`w-full bg-neutral-950 border rounded-2xl pl-11 pr-4.5 py-3.5 text-xs text-neutral-200 focus:outline-none ${
                    confirmPassword && confirmPassword !== password ? 'border-rose-500' : confirmPassword && confirmPassword === password ? 'border-emerald-500' : 'border-neutral-800'
                  }`}
                />
              </div>
              {confirmPassword && confirmPassword === password && (
                <span className="text-[10px] text-emerald-400 mt-1 block flex items-center gap-1">
                  <Check className="w-3 h-3" /> As senhas coincidem perfeitamente
                </span>
              )}
            </div>
          )}

          {!isRegistering && (
            <div className="bg-neutral-950/80 border border-neutral-800/80 rounded-2xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="w-4 h-4 accent-amber-500 rounded"
                  />
                  <span className="text-xs font-medium text-neutral-300">Lembrar de mim neste dispositivo</span>
                </label>
                <Clock className="w-3.5 h-3.5 text-amber-500" />
              </div>

              {rememberMe && (
                <div>
                  <span className="block text-[11px] text-neutral-400 mb-1.5">Duração da Sessão:</span>
                  <div className="grid grid-cols-4 gap-1.5">
                    {[
                      { id: '8h', label: '8 Horas' },
                      { id: '24h', label: '24 Horas' },
                      { id: '7d', label: '7 Dias' },
                      { id: '30d', label: '30 Dias' }
                    ].map((dur) => (
                      <button
                        key={dur.id}
                        type="button"
                        onClick={() => setSessionDuration(dur.id as any)}
                        className={`py-1.5 rounded-xl text-[10px] font-bold border transition-all ${
                          sessionDuration === dur.id
                            ? 'bg-amber-500 border-amber-400 text-neutral-950 shadow-md'
                            : 'bg-neutral-900 border-neutral-800 text-neutral-400 hover:text-neutral-200'
                        }`}
                      >
                        {dur.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-2xl text-xs font-bold text-neutral-950 shadow-xl transition-all hover:scale-[1.02] bg-gradient-to-r from-amber-500 to-amber-600 flex items-center justify-center gap-2"
          >
            {loading ? 'Processando...' : isRegistering ? 'Concluir Cadastro Profissional' : 'Acessar Painel'}
            {!loading && <ArrowRight className="w-4 h-4" />}
          </button>
        </form>

        <div className="mt-8 text-center space-y-3">
          <button
            type="button"
            onClick={() => {
              setIsRegistering(!isRegistering);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="text-xs text-amber-400 hover:underline block mx-auto font-medium"
          >
            {isRegistering ? 'Já possui cadastro? Faça login' : 'Quero cadastrar meu perfil profissional'}
          </button>

          <button
            type="button"
            onClick={onBack}
            className="text-xs text-neutral-500 hover:text-neutral-300 block mx-auto"
          >
            ← Voltar à Vitrine Pública
          </button>
        </div>
      </div>
    </div>
  );
};
