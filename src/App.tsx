import React, { useState, useEffect } from 'react';
import { supabase, SiteSettings, Profile } from './services/supabaseCore';
import { settingsService } from './services/settingsService';
import { professionalService } from './services/professionalService';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { VitrineView } from './components/VitrineView';
import { ProfileView } from './components/ProfileView';
import { ClassifiedsView } from './components/ClassifiedsView';
import { LoginView } from './components/LoginView';
import { ProfessionalDashboard } from './components/ProfessionalDashboard';
import { AdminDashboard } from './components/AdminDashboard';
import { Sparkles } from 'lucide-react';

export default function App() {
  const [settings, setSettings] = useState<SiteSettings>({
    id: '00000000-0000-0000-0000-000000000001',
    site_name: 'Aura Wellness DF',
    logo_url: '',
    primary_color: '#8b5cf6',
    global_enable_chat: true,
    global_enable_whatsapp: true,
    global_enable_telegram: true,
    auto_approve_media: true,
    updated_at: new Date().toISOString()
  });

  const [currentView, setCurrentView] = useState<string>('vitrine');
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [userProfile, setUserProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    initApp();
  }, []);

  const initApp = async () => {
    try {
      const sett = await settingsService.getSettings();
      setSettings(sett);

      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        setCurrentUser(session.user);
        const prof = await professionalService.getProfileById(session.user.id);
        setUserProfile(prof);
      }
    } catch (err) {
      console.error('Error initializing app:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectProfile = (slug: string) => {
    setSelectedSlug(slug);
    setCurrentView('perfil');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLoginSuccess = async (user: any) => {
    setCurrentUser(user);
    const prof = await professionalService.getProfileById(user.id);
    setUserProfile(prof);
    if (prof?.role === 'admin') {
      setCurrentView('admin');
    } else {
      setCurrentView('painel');
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setCurrentUser(null);
    setUserProfile(null);
    setCurrentView('vitrine');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-stone-950 flex items-center justify-center text-stone-400">
        <Sparkles className="w-8 h-8 animate-spin text-purple-500" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-stone-950 text-stone-100 flex flex-col font-sans selection:bg-purple-500 selection:text-white">
      {currentView !== 'login' && currentView !== 'painel' && currentView !== 'admin' && (
        <Navbar
          currentView={currentView}
          setCurrentView={(view) => {
            setCurrentView(view);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          settings={settings}
          userProfile={userProfile}
          onLogout={handleLogout}
        />
      )}

      <main className="flex-1">
        {currentView === 'vitrine' && (
          <VitrineView settings={settings} onSelectProfile={handleSelectProfile} />
        )}

        {currentView === 'perfil' && selectedSlug && (
          <ProfileView
            slug={selectedSlug}
            settings={settings}
            onBack={() => setCurrentView('vitrine')}
            currentUser={currentUser}
            onRequireLogin={() => setCurrentView('login')}
          />
        )}

        {currentView === 'oportunidades' && (
          <ClassifiedsView
            settings={settings}
            currentUser={currentUser}
            onRequireLogin={() => setCurrentView('login')}
          />
        )}

        {currentView === 'login' && (
          <LoginView
            settings={settings}
            onLoginSuccess={handleLoginSuccess}
            onBack={() => setCurrentView('vitrine')}
          />
        )}

        {currentView === 'painel' && currentUser && (
          <ProfessionalDashboard
            user={currentUser}
            settings={settings}
            onLogout={handleLogout}
          />
        )}

        {currentView === 'admin' && currentUser && (
          <AdminDashboard
            settings={settings}
            onUpdateSettings={setSettings}
            onLogout={handleLogout}
            onBack={() => setCurrentView('vitrine')}
          />
        )}
      </main>

      {currentView !== 'login' && currentView !== 'painel' && currentView !== 'admin' && (
        <Footer settings={settings} />
      )}
    </div>
  );
}
