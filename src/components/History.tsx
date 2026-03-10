import React, { useState } from 'react';
import { Clock, FileText, Image as ImageIcon, ChevronRight, Trash2, CheckCircle2, Layers, User } from 'lucide-react';
import { motion } from 'motion/react';

interface HistoryItem {
  id: number;
  filename: string;
  upload_date: string;
  file_type: string;
  is_comparative: number;
}

interface HistoryProps {
  items: HistoryItem[];
  onSelect: (id: number) => void;
  onDelete: (id: number) => void;
  onCompare: (ids: number[]) => void;
  selectedId?: number;
}

export function History({ items, onSelect, onDelete, onCompare, selectedId }: HistoryProps) {
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [activeTab, setActiveTab] = useState<'individual' | 'comparative'>('individual');

  const toggleSelection = (id: number, e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedIds(prev => 
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const filteredItems = items.filter(item => 
    activeTab === 'individual' ? !item.is_comparative : item.is_comparative
  );

  return (
    <div className="space-y-6">
      <div className="flex p-1 bg-zinc-100 rounded-xl">
        <button
          onClick={() => setActiveTab('individual')}
          className={`flex-1 flex items-center justify-center gap-2 py-2 text-xs font-bold rounded-lg transition-all ${
            activeTab === 'individual' ? 'bg-white text-indigo-600 shadow-sm' : 'text-zinc-500 hover:text-zinc-700'
          }`}
        >
          <User className="w-3.5 h-3.5" />
          Individuale
        </button>
        <button
          onClick={() => setActiveTab('comparative')}
          className={`flex-1 flex items-center justify-center gap-2 py-2 text-xs font-bold rounded-lg transition-all ${
            activeTab === 'comparative' ? 'bg-white text-indigo-600 shadow-sm' : 'text-zinc-500 hover:text-zinc-700'
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          Comparative
        </button>
      </div>

      <div className="flex items-center justify-between px-2">
        <h3 className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">
          {activeTab === 'individual' ? 'Audituri Recente' : 'Analize Comparative'}
        </h3>
        {selectedIds.length > 1 && (
          <button
            onClick={() => onCompare(selectedIds)}
            className="text-[10px] font-bold bg-indigo-600 text-white px-3 py-1 rounded-full hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-100"
          >
            Compară ({selectedIds.length})
          </button>
        )}
      </div>
      
      <div className="space-y-2">
        {filteredItems.length === 0 ? (
          <div className="text-center py-12 bg-zinc-50 rounded-2xl border border-dashed border-zinc-200">
            <Clock className="w-8 h-8 text-zinc-300 mx-auto mb-2" />
            <p className="text-sm text-zinc-400">Niciun raport găsit</p>
          </div>
        ) : (
          filteredItems.map((item) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className={`group relative flex items-center gap-3 p-4 rounded-2xl transition-all cursor-pointer border ${
                selectedId === item.id 
                  ? 'bg-indigo-50 border-indigo-200' 
                  : 'bg-white border-zinc-100 hover:border-indigo-100 hover:bg-zinc-50'
              } ${selectedIds.includes(item.id) ? 'ring-2 ring-indigo-500 ring-offset-2' : ''}`}
              onClick={() => onSelect(item.id)}
            >
              <button
                onClick={(e) => toggleSelection(item.id, e)}
                className={`shrink-0 transition-colors ${selectedIds.includes(item.id) ? 'text-indigo-600' : 'text-zinc-200 group-hover:text-zinc-300'}`}
              >
                <CheckCircle2 className="w-5 h-5" />
              </button>

              <div className={`p-2 rounded-lg ${
                item.file_type === 'image' ? 'bg-amber-50 text-amber-600' : 'bg-emerald-50 text-emerald-600'
              }`}>
                {item.file_type === 'image' ? <ImageIcon className="w-4 h-4" /> : <FileText className="w-4 h-4" />}
              </div>
              
              <div className="flex-1 min-w-0">
                <h4 className="text-sm font-bold text-zinc-900 truncate">{item.filename}</h4>
                <p className="text-[10px] text-zinc-400 mt-0.5 font-medium">
                  {new Date(item.upload_date).toLocaleDateString()} • {new Date(item.upload_date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>

              <div className="flex items-center gap-1">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete(item.id);
                  }}
                  className="opacity-0 group-hover:opacity-100 p-2 text-zinc-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
                <ChevronRight className={`w-4 h-4 text-zinc-300 transition-transform ${selectedId === item.id ? 'translate-x-1 text-indigo-400' : ''}`} />
              </div>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
}
