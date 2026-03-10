import React, { useState, useEffect } from 'react';
import { FileUpload } from './components/FileUpload';
import { AnalysisView } from './components/AnalysisView';
import { ComparativeAnalysisView } from './components/ComparativeAnalysisView';
import { History } from './components/History';
import { SidebarMenu } from './components/SidebarMenu';
import { FloatingMenu } from './components/FloatingMenu';
import { Chat } from './components/Chat';
import { HelpGuide } from './components/HelpGuide';
import { analyzeAdsData, analyzeImage, analyzeComparativeData } from './lib/gemini';
import { LayoutDashboard, Menu, History as HistoryIcon, Plus, Loader2, AlertCircle, BarChart3, TrendingUp, Target, HelpCircle, ArrowLeft } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface Report {
  id: number;
  filename: string;
  upload_date: string;
  data: string;
  analysis: string;
  file_type: string;
  is_comparative: number;
}

export default function App() {
  const [history, setHistory] = useState<any[]>([]);
  const [selectedReport, setSelectedReport] = useState<Report | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [view, setView] = useState<'upload' | 'analysis' | 'settings' | 'history'>('upload');

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const res = await fetch('/api/history');
      if (!res.ok) {
        const errorData = await res.json().catch(() => ({ error: 'Unknown error' }));
        throw new Error(errorData.error || `Server error: ${res.status}`);
      }
      const data = await res.json();
      // Sort history by date descending to show newest first
      const sortedData = data.sort((a: any, b: any) => 
        new Date(b.upload_date).getTime() - new Date(a.upload_date).getTime()
      );
      setHistory(sortedData);
    } catch (err) {
      console.error('Failed to fetch history:', err);
      setError('Nu s-a putut încărca istoricul rapoartelor.');
    }
  };

  const handleUpload = async (data: any[], filename: string, fileType: string, base64Image?: string) => {
    setIsLoading(true);
    setError(null);
    
    try {
      console.log(`Starting analysis for ${filename} (${fileType})`);
      let analysis: any;
      if (fileType === 'image' && base64Image) {
        analysis = await analyzeImage(base64Image);
      } else {
        analysis = await analyzeAdsData(data, fileType);
      }

      if (analysis.isError) {
        throw new Error(analysis.summary);
      }

      console.log('Analysis complete, uploading to server...');

      const res = await fetch('/api/upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          filename,
          data,
          analysis: JSON.stringify(analysis),
          file_type: fileType,
          is_comparative: 0
        })
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({ error: 'Eroare necunoscută la server' }));
        throw new Error(errorData.error || `Eroare server: ${res.status}`);
      }

      const result = await res.json();
      if (!result.id) {
        throw new Error('Serverul nu a returnat un ID valid pentru raport.');
      }

      await fetchHistory();
      handleSelectReport(result.id);
      console.log('Upload and selection successful');
    } catch (err: any) {
      const errorMessage = err.message || 'Eroare la analiză. Te rugăm să încerci din nou.';
      setError(errorMessage);
      console.error('Upload error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCompare = async (ids: number[]) => {
    setIsLoading(true);
    setError(null);
    try {
      const reports = await Promise.all(ids.map(async id => {
        const res = await fetch(`/api/report/${id}`);
        if (!res.ok) throw new Error('Eroare la încărcarea unuia dintre rapoarte.');
        const report = await res.json();
        let parsedData = [];
        try {
          parsedData = JSON.parse(report.data || '[]');
        } catch (e) {
          console.error('Failed to parse report data in handleCompare:', e);
        }
        return { 
          ...report, 
          data: parsedData,
          filename: report.filename
        };
      }));

      const analysis = await analyzeComparativeData(reports);
      const filename = `Analiză Comparativă (${reports.length} rapoarte)`;

      const res = await fetch('/api/upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          filename,
          data: [], // No raw data for comparative
          analysis: JSON.stringify(analysis),
          file_type: 'comparative',
          is_comparative: 1,
          report_ids: ids
        })
      });

      const { id } = await res.json();
      await fetchHistory();
      handleSelectReport(id);
    } catch (err) {
      setError('Eroare la analiza comparativă.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectReport = async (id: number) => {
    setIsLoading(true);
    try {
      const res = await fetch(`/api/report/${id}`);
      if (!res.ok) throw new Error('Eroare la încărcarea raportului.');
      const report = await res.json();
      
      // Safety check for analysis and data
      if (typeof report.analysis === 'string') {
        try {
          report.analysis_parsed = JSON.parse(report.analysis);
        } catch (e) {
          console.error('Failed to parse analysis:', e);
          report.analysis_parsed = {};
        }
      } else {
        report.analysis_parsed = report.analysis || {};
      }

      if (typeof report.data === 'string') {
        try {
          report.data_parsed = JSON.parse(report.data);
        } catch (e) {
          console.error('Failed to parse data:', e);
          report.data_parsed = [];
        }
      } else {
        report.data_parsed = report.data || [];
      }

      if (report.is_comparative && report.report_ids) {
        try {
          const ids = JSON.parse(report.report_ids);
          const originalReports = await Promise.all(ids.map(async (rid: number) => {
            const rres = await fetch(`/api/report/${rid}`);
            if (!rres.ok) return null;
            const r = await rres.json();
            return {
              ...r,
              data_parsed: JSON.parse(r.data || '[]')
            };
          }));
          report.original_reports = originalReports.filter(r => r !== null);
        } catch (e) {
          console.error('Failed to fetch original reports for comparative:', e);
        }
      }

      setSelectedReport(report);
      setView('analysis');
    } catch (err) {
      setError('Eroare la încărcarea raportului.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteReport = async (id: number) => {
    try {
      await fetch(`/api/report/${id}`, { method: 'DELETE' });
      if (selectedReport?.id === id) {
        setSelectedReport(null);
        setView('upload');
      }
      fetchHistory();
    } catch (err) {
      console.error('Failed to delete report:', err);
    }
  };

  const handleNavigate = (newView: string) => {
    if (newView === 'home') setView('upload');
    else if (newView === 'history') setView('history');
    else if (newView === 'help') setIsHelpOpen(true);
    else if (newView === 'settings') setView('settings');
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA] flex flex-col font-sans text-zinc-900">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md border-b border-zinc-200 sticky top-0 z-50 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsMenuOpen(true)}
              className="p-2 hover:bg-zinc-100 rounded-xl transition-colors"
            >
              <Menu className="w-6 h-6 text-zinc-600" />
            </button>
            <div className="flex items-center gap-3">
              <div className="bg-indigo-600 p-2 rounded-xl text-white shadow-lg shadow-indigo-200">
                <BarChart3 className="w-6 h-6" />
              </div>
              <div className="hidden sm:block">
                <h1 className="text-xl font-black tracking-tight">AdsAnalyzer AI</h1>
                <p className="text-[10px] text-zinc-400 font-bold uppercase tracking-widest">Expert Optimization</p>
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <button
              onClick={() => setView('history')}
              className="p-2 text-zinc-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all"
              title="Istoric"
            >
              <HistoryIcon className="w-5 h-5" />
            </button>
            <button
              onClick={() => setIsHelpOpen(true)}
              className="p-2 text-zinc-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all"
              title="Ajutor"
            >
              <HelpCircle className="w-5 h-5" />
            </button>
            <div className="w-px h-6 bg-zinc-200 mx-2" />
              <button
                onClick={() => {
                  setView('upload');
                  setError(null);
                }}
                className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 text-white rounded-2xl text-sm font-bold shadow-xl shadow-indigo-100 hover:bg-indigo-700 transition-all active:scale-95"
              >
                <Plus className="w-4 h-4" />
                <span className="hidden sm:inline">Analiză Nouă</span>
              </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto p-6">
        <AnimatePresence mode="wait">
          {view === 'upload' && (
            <motion.div
              key="upload"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="py-12"
            >
              <div className="text-center mb-16">
                <motion.div
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="inline-block px-4 py-1.5 bg-indigo-50 text-indigo-600 rounded-full text-xs font-bold uppercase tracking-widest mb-6"
                >
                  Powered by Gemini 2.0 Flash
                </motion.div>
                <h2 className="text-5xl font-black text-zinc-900 mb-6 tracking-tight">
                  Optimizare Ads la nivel <span className="text-indigo-600">Enterprise</span>
                </h2>
                <p className="text-xl text-zinc-500 max-w-2xl mx-auto leading-relaxed">
                  Încarcă rapoartele tale și primește recomandări bazate pe modelele Hagakure și Modern Search Excellence.
                </p>
              </div>
              
              <FileUpload onUpload={handleUpload} isLoading={isLoading} />

              <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-20">
                {[
                  { icon: TrendingUp, title: "Hagakure Model", desc: "Consolidare campanii și eficiență Broad Match." },
                  { icon: Target, title: "Search Excellence", desc: "RSA performance și semnale de audiență." },
                  { icon: LayoutDashboard, title: "Audituri Globale", desc: "Recomandări strategice pentru întreg contul." }
                ].map((feature, i) => (
                  <div key={i} className="bg-white p-8 rounded-3xl border border-zinc-100 shadow-sm hover:shadow-md transition-shadow">
                    <div className="p-3 bg-indigo-50 rounded-2xl text-indigo-600 w-fit mb-6">
                      <feature.icon className="w-6 h-6" />
                    </div>
                    <h4 className="text-lg font-bold text-zinc-900 mb-2">{feature.title}</h4>
                    <p className="text-sm text-zinc-500 leading-relaxed">{feature.desc}</p>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {view === 'analysis' && selectedReport && (
            <motion.div
              key="analysis"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-8"
            >
              <div className="flex items-center justify-between bg-white p-6 rounded-3xl border border-zinc-100 shadow-sm">
                <div className="flex items-center gap-4">
                  <button 
                    onClick={() => setView('upload')}
                    className="p-2 hover:bg-zinc-100 rounded-xl transition-colors"
                  >
                    <ArrowLeft className="w-5 h-5 text-zinc-600" />
                  </button>
                  <div>
                    <h2 className="text-xl font-bold text-zinc-900">{selectedReport.filename}</h2>
                    <p className="text-xs text-zinc-400 font-medium">Creat la {new Date(selectedReport.upload_date).toLocaleString()}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setView('upload')}
                    className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-sm font-bold shadow-lg shadow-indigo-100"
                  >
                    Upload Nou
                  </button>
                </div>
              </div>
              
              {selectedReport.is_comparative ? (
                <ComparativeAnalysisView 
                  analysis={(selectedReport as any).analysis_parsed} 
                  originalReports={(selectedReport as any).original_reports}
                  onUploadMore={() => setView('upload')}
                />
              ) : (
                <AnalysisView 
                  analysis={(selectedReport as any).analysis_parsed} 
                  data={(selectedReport as any).data_parsed} 
                  onUploadMore={() => setView('upload')}
                />
              )}
            </motion.div>
          )}

          {view === 'history' && (
            <motion.div
              key="history"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="max-w-3xl mx-auto py-8"
            >
              <div className="flex items-center gap-4 mb-8">
                <button 
                  onClick={() => setView('upload')}
                  className="p-2 hover:bg-zinc-100 rounded-xl transition-colors"
                >
                  <ArrowLeft className="w-6 h-6 text-zinc-600" />
                </button>
                <h2 className="text-3xl font-black text-zinc-900">Istoric Audituri</h2>
              </div>
              <History 
                items={history} 
                onSelect={handleSelectReport} 
                onDelete={handleDeleteReport}
                onCompare={handleCompare}
                selectedId={selectedReport?.id}
              />
            </motion.div>
          )}

          {view === 'settings' && (
            <motion.div
              key="settings"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="max-w-xl mx-auto py-12 text-center"
            >
              <div className="bg-white p-12 rounded-[40px] border border-zinc-100 shadow-sm">
                <div className="w-20 h-20 bg-indigo-50 rounded-3xl flex items-center justify-center mx-auto mb-6">
                  <Target className="w-10 h-10 text-indigo-600" />
                </div>
                <h2 className="text-2xl font-bold text-zinc-900 mb-2">Setări Cont</h2>
                <p className="text-zinc-500 mb-8">Configurează-ți profilul și preferințele de analiză.</p>
                <div className="space-y-4 text-left">
                  <div className="p-4 bg-zinc-50 rounded-2xl border border-zinc-100">
                    <p className="text-xs font-bold text-zinc-400 uppercase mb-1">Email</p>
                    <p className="font-medium text-zinc-900">utilizator@exemplu.ro</p>
                  </div>
                  <div className="p-4 bg-zinc-50 rounded-2xl border border-zinc-100">
                    <p className="text-xs font-bold text-zinc-400 uppercase mb-1">Model Preferat</p>
                    <p className="font-medium text-zinc-900">Hagakure + Search Excellence</p>
                  </div>
                </div>
                <button 
                  onClick={() => setView('upload')}
                  className="mt-10 w-full py-4 bg-zinc-900 text-white rounded-2xl font-bold hover:bg-zinc-800 transition-all"
                >
                  Înapoi la Dashboard
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {error && (
          <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-[150] w-full max-w-md px-4">
            <div className="p-4 bg-white border border-red-100 rounded-2xl flex flex-col gap-3 text-red-600 shadow-2xl">
              <div className="flex items-center gap-3">
                <AlertCircle className="w-5 h-5 shrink-0" />
                <p className="text-sm font-bold">{error}</p>
              </div>
              <div className="flex items-center justify-end gap-3 pt-2 border-t border-red-50">
                <button 
                  onClick={() => setError(null)} 
                  className="px-3 py-1.5 text-xs font-bold text-zinc-400 hover:text-zinc-600 uppercase transition-colors"
                >
                  Închide
                </button>
                <button 
                  onClick={() => setView('upload')} 
                  className="px-4 py-1.5 bg-red-600 text-white text-xs font-bold rounded-lg hover:bg-red-700 transition-all shadow-lg shadow-red-100"
                >
                  Încearcă din nou
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      <SidebarMenu 
        isOpen={isMenuOpen} 
        onClose={() => setIsMenuOpen(false)} 
        onNavigate={handleNavigate} 
      />
      
      <FloatingMenu onAction={(action) => {
        if (action === 'chat') setIsChatOpen(true);
        else if (action === 'help') setIsHelpOpen(true);
        else if (action === 'history') setView('history');
        else if (action === 'upload') setView('upload');
        else if (action === 'home') setView('upload');
        else if (action === 'settings') setView('settings');
      }} />

      {/* Chat Bubble Toggle */}
      {!isChatOpen && (
        <motion.button
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          onClick={() => setIsChatOpen(true)}
          className="fixed bottom-8 right-8 p-4 bg-indigo-600 text-white rounded-full shadow-2xl z-[90] hover:bg-indigo-700 transition-all hover:scale-110 group"
        >
          <div className="relative">
            <BarChart3 className="w-6 h-6" />
            <div className="absolute -top-1 -right-1 w-3 h-3 bg-emerald-500 border-2 border-white rounded-full" />
          </div>
          <span className="absolute right-full mr-4 px-3 py-1.5 bg-zinc-900 text-white text-xs font-bold rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
            Asistent AI Ads
          </span>
        </motion.button>
      )}

      <Chat isOpen={isChatOpen} onClose={() => setIsChatOpen(false)} />
      
      <HelpGuide isOpen={isHelpOpen} onClose={() => setIsHelpOpen(false)} />

      {isLoading && (
        <div className="fixed inset-0 bg-white/60 backdrop-blur-sm z-[200] flex flex-col items-center justify-center gap-4">
          <div className="relative">
            <Loader2 className="w-12 h-12 animate-spin text-indigo-600" />
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-2 h-2 bg-indigo-600 rounded-full animate-ping" />
            </div>
          </div>
          <p className="text-sm font-bold text-indigo-600 animate-pulse tracking-widest uppercase">Se procesează datele...</p>
        </div>
      )}
    </div>
  );
}
