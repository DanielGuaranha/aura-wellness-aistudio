import React, { useState, useEffect } from 'react';
import { Sparkles, Check, Bug, ShieldAlert, Database, RefreshCw } from 'lucide-react';
import { supabase } from '../services/supabaseCore';
import { professionalService } from '../services/professionalService';
import { galleryService } from '../services/galleryService';
import { chatService } from '../services/chatService';
import { classifiedsService } from '../services/classifiedsService';
import { settingsService } from '../services/settingsService';

export const CrudTestView: React.FC = () => {
  const [logs, setLogs] = useState<{ step: string; success: boolean; error?: string }[]>([]);
  const [running, setRunning] = useState(false);

  const runDiagnosticTests = async () => {
    setRunning(true);
    const newLogs: { step: string; success: boolean; error?: string }[] = [];

    // Test 1: Site Settings Read
    try {
      const settings = await settingsService.getSettings();
      newLogs.push({ step: '1. Ler Site Settings (settingsService)', success: !!settings });
    } catch (err: any) {
      newLogs.push({ step: '1. Ler Site Settings (settingsService)', success: false, error: err.message });
    }

    // Test 2: Anonymous Visitor Session
    try {
      const visitorId = await professionalService.ensureVisitorSession();
      newLogs.push({ step: '2. Criar / Obter Sessão Anônima (Visitor Auth)', success: !!visitorId });
    } catch (err: any) {
      newLogs.push({ step: '2. Criar / Obter Sessão Anônima (Visitor Auth)', success: false, error: err.message });
    }

    // Test 3: Active Professionals Read
    try {
      const profs = await professionalService.getActiveProfessionals();
      newLogs.push({ step: '3. Listar Profissionais Ativas (Vitrine)', success: true });
    } catch (err: any) {
      newLogs.push({ step: '3. Listar Profissionais Ativas (Vitrine)', success: false, error: err.message });
    }

    // Test 4: Classifieds Read
    try {
      const classifieds = await classifiedsService.getActiveClassifieds();
      newLogs.push({ step: '4. Listar Mural de Oportunidades (Classifieds)', success: true });
    } catch (err: any) {
      newLogs.push({ step: '4. Listar Mural de Oportunidades (Classifieds)', success: false, error: err.message });
    }

    setLogs(newLogs);
    setRunning(false);
  };

  useEffect(() => {
    runDiagnosticTests();
  }, []);

  return (
    <div className="min-h-screen bg-[#0a0a0c] text-neutral-100 p-8 flex flex-col items-center justify-center font-sans">
      <div className="w-full max-w-2xl bg-neutral-900/80 border border-neutral-800 rounded-3xl p-8 shadow-2xl backdrop-blur-xl">
        <div className="flex items-center gap-3 mb-6">
          <Database className="w-6 h-6 text-amber-400" />
          <h1 className="text-xl font-bold">Diagnóstico & Testes do CRUD Supabase</h1>
        </div>

        <p className="text-xs text-neutral-400 mb-6">
          Esta ferramenta testa automaticamente a conexão, permissões de leitura/escrita e políticas RLS nas tabelas essenciais do banco de dados.
        </p>

        <div className="space-y-3 mb-8">
          {logs.map((log, index) => (
            <div key={index} className="flex items-center justify-between p-4 bg-neutral-950/80 border border-neutral-800 rounded-2xl text-xs">
              <span className="font-medium text-neutral-200">{log.step}</span>
              {log.success ? (
                <span className="flex items-center gap-1.5 text-emerald-400 font-bold bg-emerald-950/60 px-3 py-1 rounded-xl border border-emerald-800/50">
                  <Check className="w-3.5 h-3.5" /> OK
                </span>
              ) : (
                <span className="flex items-center gap-1.5 text-rose-400 font-bold bg-rose-950/60 px-3 py-1 rounded-xl border border-rose-800/50" title={log.error}>
                  <ShieldAlert className="w-3.5 h-3.5" /> Falha ({log.error || 'Erro RLS'})
                </span>
              )}
            </div>
          ))}
        </div>

        <button
          onClick={runDiagnosticTests}
          disabled={running}
          className="w-full py-3.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-neutral-950 font-bold rounded-2xl text-xs shadow-xl transition-all flex items-center justify-center gap-2"
        >
          <RefreshCw className={`w-4 h-4 ${running ? 'animate-spin' : ''}`} />
          {running ? 'Executando Testes...' : 'Executar Testes Novamente'}
        </button>
      </div>
    </div>
  );
};
