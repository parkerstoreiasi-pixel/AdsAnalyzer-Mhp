import React from 'react';
import { Plus, MessageSquare, History, HelpCircle, Settings, Home } from 'lucide-react';
import { motion } from 'motion/react';

interface FloatingMenuProps {
  onAction: (action: string) => void;
}

export function FloatingMenu({ onAction }: FloatingMenuProps) {
  return (
    <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-50">
      <motion.div
        initial={{ y: 100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="bg-zinc-900/90 backdrop-blur-md border border-white/10 p-2 rounded-full shadow-2xl flex items-center gap-1 sm:gap-2"
      >
        <button
          onClick={() => onAction('upload')}
          className="p-3 bg-indigo-600 text-white rounded-full hover:bg-indigo-500 transition-colors shadow-lg"
          title="Analiză Nouă"
        >
          <Plus className="w-6 h-6" />
        </button>
        
        <div className="w-px h-6 bg-white/10 mx-1" />
        
        <button
          onClick={() => onAction('home')}
          className="p-3 text-zinc-400 hover:text-white hover:bg-white/10 rounded-full transition-all"
          title="Acasă"
        >
          <Home className="w-5 h-5" />
        </button>

        <button
          onClick={() => onAction('history')}
          className="p-3 text-zinc-400 hover:text-white hover:bg-white/10 rounded-full transition-all"
          title="Istoric"
        >
          <History className="w-5 h-5" />
        </button>

        <button
          onClick={() => onAction('settings')}
          className="p-3 text-zinc-400 hover:text-white hover:bg-white/10 rounded-full transition-all"
          title="Setări"
        >
          <Settings className="w-5 h-5" />
        </button>
        
        <button
          onClick={() => onAction('chat')}
          className="p-3 text-zinc-400 hover:text-white hover:bg-white/10 rounded-full transition-all"
          title="Chat AI"
        >
          <MessageSquare className="w-5 h-5" />
        </button>
        
        <button
          onClick={() => onAction('help')}
          className="p-3 text-zinc-400 hover:text-white hover:bg-white/10 rounded-full transition-all"
          title="Ajutor"
        >
          <HelpCircle className="w-5 h-5" />
        </button>
      </motion.div>
    </div>
  );
}
