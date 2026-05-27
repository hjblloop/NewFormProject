import { useState } from 'react';
import { Sparkles, AlertCircle } from 'lucide-react';
import { serverURL } from '../config';
import { type HookType } from '../types';

interface HookAnalyzerProps {
  searchFilters: any;
  onDataReceived: (data: any) => void;
  onLoadingChange: (loading: boolean) => void;
  loading: boolean;
  hookTypes: HookType[];
}

export default function HookAnalyzer({ searchFilters, onDataReceived, onLoadingChange, loading, hookTypes }: HookAnalyzerProps) {
  const [apiError, setApiError] = useState('');

  const handleRunClassification = async () => {
    onLoadingChange(true);
    setApiError('');

    try {
      const response = await fetch(`${serverURL}/api/auto-research-chart`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          searchKeyword: searchFilters.keyWords.join(" "), // Combines active keywords to parse matching indexes
          activeCategories: hookTypes.map(h => ({ name: h.name, description: h.description })),
          
          filters: {
            timeframe_min: parseInt(searchFilters.timeFrame.min) || null,
            timeframe_max: parseInt(searchFilters.timeFrame.max)  || null,
            platform: searchFilters.platType,
            views_min: parseInt(searchFilters.playCount.min) || null,
            views_max: parseInt(searchFilters.playCount.max) || null,
            conv_min: parseFloat(searchFilters.estimatedConversion.min) || null,
            conv_max: parseFloat(searchFilters.estimatedConversion.max) || null
          }
        })
      });

      if (!response.ok) throw new Error("Server rejected classification pipeline transaction framework.");
      
      const data = await response.json();
      onDataReceived(data);
    } catch (err: any) {
      setApiError(err.message || "Connection refused by backend layer engine.");
    } finally {
      onLoadingChange(false);
    }
  };

  return (
    <div className="space-y-8">

      <section className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4">
        <button
          onClick={handleRunClassification}
          disabled={loading}
          className="bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-800 disabled:text-slate-600 text-white font-semibold text-sm py-2.5 px-5 rounded-lg transition"
        >
          {loading ? "AI Processing Active..." : "Run Ad and AI Analysis"}
        </button>

        {apiError && (
          <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 p-4 rounded-lg flex items-center gap-2.5 text-sm">
            <AlertCircle size={18} /> {apiError}
          </div>
        )}
      </section>
    </div>
  );
}
