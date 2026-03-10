import React from 'react';
import { X, Home, Settings, History, HelpCircle, User } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface SidebarMenuProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (view: string) => void;
}

export function SidebarMenu({ isOpen, onClose, onNavigate }: SidebarMenuProps) {
  const menuItems = [
    { id: 'home', label: 'Acasa', icon: Home },
    { id: 'history', label: 'Istoric Audituri', icon: History },
    { id: 'settings', label: 'Setari Cont', icon: Settings },
    { id: 'help', label: 'Ajutor', icon: HelpCircle },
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
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[60]"
          />
          <motion.div
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed top-0 left-0 h-full w-72 bg-white z-[70] shadow-2xl p-6 flex flex-col"
          >
            <div className="flex items-center justify-between mb-10">
              <div className="flex items-center gap-3">
                <div className="bg-indigo-600 p-2 rounded-xl text-white">
                  <User className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="font-bold text-zinc-900">Meniu</h2>
                  <p className="text-xs text-zinc-400">Google Ads Analyzer</p>
                </div>
              </div>
              <button onClick={onClose} className="p-2 hover:bg-zinc-100 rounded-full transition-colors">
                <X className="w-5 h-5 text-zinc-500" />
              </button>
            </div>

            <nav className="flex-1 space-y-2">
              {menuItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => {
                    onNavigate(item.id);
                    onClose();
                  }}
                  className="w-full flex items-center gap-4 p-4 rounded-2xl text-zinc-600 hover:bg-indigo-50 hover:text-indigo-600 transition-all font-medium group"
                >
                  <item.icon className="w-5 h-5 transition-transform group-hover:scale-110" />
                  {item.label}
                </button>
              ))}
            </nav>

            <div className="pt-6 border-t border-zinc-100">
              <p className="text-[10px] text-zinc-400 uppercase tracking-widest font-bold text-center">
                v1.0.0 • AI Powered
              </p>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
