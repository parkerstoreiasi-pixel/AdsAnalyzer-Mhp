import React from 'react';
import { X, BookOpen, Upload, BarChart3, History, MessageSquare } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface HelpGuideProps {
  isOpen: boolean;
  onClose: () => void;
}

export function HelpGuide({ isOpen, onClose }: HelpGuideProps) {
  const steps = [
    {
      icon: Upload,
      title: 'Încărcare Date',
      description: 'Încarcă rapoarte Google Ads în format CSV, Excel sau chiar capturi de ecran ale dashboard-ului tău.'
    },
    {
      icon: BarChart3,
      title: 'Analiză AI',
      description: 'Sistemul nostru folosește modelele Hagakure și Modern Search Excellence pentru a identifica oportunități de optimizare.'
    },
    {
      icon: History,
      title: 'Istoric și Comparare',
      description: 'Poți vedea toate auditurile trecute și poți selecta mai multe rapoarte pentru a genera o analiză comparativă.'
    },
    {
      icon: MessageSquare,
      title: 'Asistent Chat',
      description: 'Ai întrebări specifice? Folosește chat-ul AI pentru a primi răspunsuri rapide de la un expert virtual în Ads.'
    }
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[110]"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-2xl bg-white rounded-3xl shadow-2xl z-[120] overflow-hidden"
          >
            <div className="bg-indigo-600 p-8 text-white relative">
              <button onClick={onClose} className="absolute top-6 right-6 p-2 hover:bg-white/10 rounded-full transition-colors">
                <X className="w-6 h-6" />
              </button>
              <div className="flex items-center gap-4 mb-4">
                <div className="p-3 bg-white/20 rounded-2xl">
                  <BookOpen className="w-8 h-8" />
                </div>
                <h2 className="text-3xl font-bold">Ghid de Utilizare</h2>
              </div>
              <p className="text-indigo-100 max-w-md">
                Învață cum să folosești AdsAnalyzer pentru a maximiza performanța campaniilor tale Google Ads.
              </p>
            </div>

            <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-8 bg-zinc-50">
              {steps.map((step, idx) => (
                <div key={idx} className="flex gap-4">
                  <div className="shrink-0 w-12 h-12 bg-white rounded-xl shadow-sm border border-zinc-100 flex items-center justify-center text-indigo-600">
                    <step.icon className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="font-bold text-zinc-900 mb-1">{step.title}</h4>
                    <p className="text-sm text-zinc-500 leading-relaxed">{step.description}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="p-6 border-t border-zinc-100 flex justify-center bg-white">
              <button
                onClick={onClose}
                className="px-8 py-3 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100"
              >
                Am înțeles
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
