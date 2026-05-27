import React, { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { type HookType } from '../types';

interface HookSectionProps {
  hookTypes: HookType[];
  setHookTypes: React.Dispatch<React.SetStateAction<HookType[]>>;
}

export default function HookSection({ hookTypes, setHookTypes }: HookSectionProps) {
  const [newName, setNewName] = useState('');
  const [newDescription, setNewDescription] = useState('');

  const handleAddHook = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    
    setHookTypes([
      ...hookTypes, 
      { 
        id: `h_${Date.now()}`, 
        name: newName.trim(), 
        description: newDescription.trim() 
      }
    ]);
    
    setNewName('');
    setNewDescription('');
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl h-fit space-y-4">
        <h2 className="text-xs font-semibold text-white uppercase tracking-wider">
          Create Custom Hook Type
        </h2>
        <form onSubmit={handleAddHook} className="space-y-3">
          <input 
            type="text" 
            placeholder="Category Name" 
            value={newName} 
            onChange={e => setNewName(e.target.value)} 
            className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-emerald-500 text-slate-100" 
          />
          <textarea 
            placeholder="Target description properties..." 
            value={newDescription} 
            onChange={e => setNewDescription(e.target.value)} 
            rows={2} 
            className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-emerald-500 text-slate-100 resize-none" 
          />
          <button 
            type="submit" 
            className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-medium text-sm py-2 rounded-lg flex items-center justify-center gap-1 transition cursor-pointer"
          >
            <Plus size={16} /> Add Class
          </button>
        </form>
      </div>

      <div className="md:col-span-2 space-y-2">
        <h2 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
          Active Taxonomy Dictionary
        </h2>
        
        {hookTypes.length === 0 ? (
          <p className="text-sm text-slate-500 italic py-4">No active categories. Create a taxonomy hook type to begin analysis.</p>
        ) : (
          hookTypes.map(hook => (
            <div key={hook.id} className="flex items-center justify-between bg-slate-900 border border-slate-800 p-3.5 rounded-xl animate-fadeIn">
              <div>
                <span className="font-semibold text-slate-200 text-sm">{hook.name}</span>
                <p className="text-xs text-slate-400 mt-0.5">{hook.description}</p>
              </div>
              <button 
                type="button" 
                aria-label="Delete Hook" 
                onClick={() => setHookTypes(hookTypes.filter(h => h.id !== hook.id))} 
                className="text-slate-500 hover:text-rose-400 p-1.5 transition cursor-pointer"
              >
                <Trash2 size={15} />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
