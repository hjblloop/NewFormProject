import React from 'react';
import { Calendar, BarChart3, Play, Plus } from 'lucide-react';
import { TimeframePicker } from './TimeframePicker';
import { type MinMax } from '../types';

export const Platform = {
  facebook: "facebook",
  tiktok: "tiktok"
} as const;
export type Platform = typeof Platform[keyof typeof Platform];

interface DataEntrySectionProps {
  timeFrame: MinMax;
  setTimeFrame: React.Dispatch<React.SetStateAction<MinMax>>;
  platType: Platform;
  setPlatType: React.Dispatch<React.SetStateAction<Platform>>;
  playCount: MinMax;
  setPlayCount: React.Dispatch<React.SetStateAction<MinMax>>;
  estimatedConversion: MinMax;
  setEstimatedConversion: React.Dispatch<React.SetStateAction<MinMax>>;
  keyWords: string[];
  keywordInput: string;
  setKeywordInput: React.Dispatch<React.SetStateAction<string>>;
  handleAddKeyword: (e: React.FormEvent<HTMLFormElement>) => void;
  handleRemoveKeyword: (keyword: string) => void;
}

export default function DataEntrySection({
  timeFrame,
  setTimeFrame,
  platType,
  setPlatType,
  playCount,
  setPlayCount,
  estimatedConversion,
  setEstimatedConversion,
  keyWords,
  keywordInput,
  setKeywordInput,
  handleAddKeyword,
  handleRemoveKeyword
}: DataEntrySectionProps) {
  return (
    <section className="bg-slate-900 border border-slate-800 rounded-xl p-6 grid grid-cols-1 md:grid-cols-2 gap-6 shadow-xl">
      <div className="space-y-4">
        <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-2">
          <Calendar size={14} className="text-emerald-400" /> Timeframe
        </h3>
        <div className="grid grid-cols-3 gap-3">
          <div>
            <TimeframePicker timeFrame={timeFrame} setTimeFrame={setTimeFrame} />
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-[11px] text-slate-400 mb-1 font-medium">Data Stream</label>
          <select 
            value={platType} 
            aria-label="platform"
            onChange={e => setPlatType(e.target.value as Platform)}
            className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs text-slate-200 focus:outline-none focus:border-emerald-500"
          >
            <option value={Platform.tiktok}>TikTok Ads</option>
            <option value={Platform.facebook}>Facebook Ads</option>
          </select>
        </div>
        
        <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-2">
          <BarChart3 size={14} className="text-emerald-400" /> Performance Thresholds
        </h3>
        
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-[14px] text-slate-400 mb-1 font-medium">Play Count Range</label>
            <div className="flex gap-1 items-center">
              <div>
                <label className="block text-[11px] text-slate-400 mb-1 font-medium">Min</label>
                <input 
                  type="number" 
                  placeholder="e.g. 1000" 
                  value={playCount.min} 
                  onChange={e => setPlayCount({ ...playCount, min: e.target.value })} 
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs text-slate-200 focus:outline-none focus:border-emerald-500" 
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-400 mb-1 font-medium">Max</label>
                <input 
                  type="number" 
                  placeholder="e.g. 100000" 
                  value={playCount.max} 
                  onChange={e => setPlayCount({ ...playCount, max: e.target.value })} 
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs text-slate-200 focus:outline-none focus:border-emerald-500" 
                />
              </div>
            </div>
          </div>
          
          <div>
            <label className="block text-[14px] text-slate-400 mb-1 font-medium">Conversion Est.</label>
            <div className="flex gap-1 items-center">
              <div>
                <label className="block text-[11px] text-slate-400 mb-1 font-medium">Min</label>
                <input 
                  type="number" 
                  placeholder="e.g. 0.01" 
                  value={estimatedConversion.min} 
                  onChange={e => setEstimatedConversion({ ...estimatedConversion, min: e.target.value })} 
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs text-slate-200 focus:outline-none focus:border-emerald-500" 
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-400 mb-1 font-medium">Max</label>
                <input 
                  type="number" 
                  placeholder="e.g. 0.1" 
                  value={estimatedConversion.max} 
                  onChange={e => setEstimatedConversion({ ...estimatedConversion, max: e.target.value })} 
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs text-slate-200 focus:outline-none focus:border-emerald-500" 
                />
              </div>
            </div>
          </div>
        </div>
        
        <div className="space-y-3">
          <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-2">
            <Play size={14} className="text-emerald-400" /> Ad Keywords
          </h3>
          <form onSubmit={handleAddKeyword} className="flex gap-1.5">
            <input 
              type="text" 
              placeholder="e.g., fitness, cosmetics" 
              value={keywordInput}
              onChange={e => setKeywordInput(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-emerald-500" 
            />
            <button type="submit" aria-label="add" className="bg-slate-800 hover:bg-slate-700 p-1.5 rounded-lg border border-slate-700 transition text-slate-300">
              <Plus size={14} />
            </button>
          </form>
          <div className="flex flex-wrap gap-1 max-h-12 overflow-y-auto pr-1">
            {keyWords.map(kw => (
              <span key={kw} className="flex items-center gap-1 bg-slate-950 border border-slate-800 rounded text-[10px] font-medium text-emerald-400 px-1.5 py-0.5">
                {kw} 
                <button type="button" onClick={() => handleRemoveKeyword(kw)} className="text-slate-500 hover:text-rose-400 font-bold ml-0.5">
                  ×
                </button>
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
