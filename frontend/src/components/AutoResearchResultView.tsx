import { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { serverURL } from '../config';

interface VideoAd {
  id: string;
  title: string;
  hook: string;
  reasoning: string;
  video_url: string;
  cover: string;
  minCPA: number | null;
  minCPM: number | null;
}

interface ChartItem {
  category: string;
  count: number;
}

interface AutoResearchResultViewProps {
  data: {
    chart_data: ChartItem[];
    ads_by_category: Record<string, VideoAd[]>;
    total_analyzed: number;
  };
}

export default function AutoResearchResultView({ data }: AutoResearchResultViewProps) {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [companyDescription, setCompanyDescription] = useState<string>("");
  const [executionPlan, setExecutionPlan] = useState<string | null>(null);
  const [isGeneratingStrategy, setIsGeneratingStrategy] = useState<boolean>(false);
  const [strategyError, setStrategyError] = useState<string | null>(null);

  const getWinningCategory = (): string => {
    if (!data.chart_data || data.chart_data.length === 0) return "General Overview";
    return [...data.chart_data].sort((a, b) => b.count - a.count)[0].category;
  };

  const winningCategory = getWinningCategory();

  const triggerStrategyGeneration = async () => {
    if (!companyDescription.trim()) {
      setStrategyError("Please provide context regarding your product/company before building a roadmap.");
      return;
    }

    setIsGeneratingStrategy(true);
    setStrategyError(null);

    try {
      const response = await fetch(`${serverURL}/api/generate-execution-plan`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          companyDescription: companyDescription,
          winningCategory: winningCategory,
          chartData: data.chart_data
        })
      });

      if (!response.ok) throw new Error("Failed to process strategy framework blueprints.");
      
      const resData = await response.json();
      setExecutionPlan(resData.execution_plan);
    } catch (err: any) {
      setStrategyError(err.message || "An expected network drop stalled the agent pipeline.");
    } finally {
      setIsGeneratingStrategy(false);
    }
  };

  const handleBarClick = (chartState: any) => {
    if (chartState && chartState.activeLabel) {
      const categoryClicked = chartState.activeLabel;
      setSelectedCategory(prev => prev === categoryClicked ? null : categoryClicked);
    }
  };

  const activeVideos = selectedCategory ? data.ads_by_category[selectedCategory] || [] : [];

  return (
    <div className="w-full max-w-5xl mx-auto p-6 bg-white rounded-xl shadow-sm border border-slate-100">
      <div className="mb-6">
        <h2 className="text-xl font-bold text-slate-800">Hook Velocity Distribution</h2>
        <p className="text-sm text-slate-500">
          Analyzed {data.total_analyzed} ads. Click on an individual category bar to isolate and review performance video files.
        </p>
      </div>

      <div className="h-72 w-full bg-slate-50 rounded-lg p-4 mb-8">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart 
            data={data.chart_data} 
            onClick={handleBarClick}
            margin={{ top: 10, right: 10, left: -20, bottom: 5 }}
          >
            <XAxis 
              dataKey="category" 
              tick={{ fill: '#64748b', fontSize: 12 }}
              tickLine={false}
            />
            <YAxis 
              tick={{ fill: '#64748b', fontSize: 12 }} 
              tickLine={false}
              allowDecimals={false}
            />
            <Tooltip 
              cursor={{ fill: 'rgba(148, 163, 184, 0.1)' }}
              contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.08)' }}
            />
            <Bar dataKey="count" radius={[4, 4, 0, 0]} className="cursor-pointer">
              {data.chart_data.map((entry, index) => (
                <Cell 
                  key={`cell-${index}`} 
                  fill={entry.category === selectedCategory ? '#3b82f6' : '#93c5fd'} 
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <div className="border-t border-slate-100 pt-6">
        <div className="mb-4">
          <div className="flex items-center gap-2 mb-1">
            <span className="bg-emerald-100 text-emerald-800 text-xs font-bold px-2 py-0.5 rounded-full">Step 2 Unlocked</span>
            <h3 className="text-lg font-bold text-slate-800">Generate Tailored Playbook</h3>
          </div>
          <p className="text-sm text-slate-500">
            Based on your research, the top-performing competitor angle is <span className="font-semibold text-slate-700">"{winningCategory}"</span>. Enter your brand context to transform this intelligence into custom ad scripts.
          </p>
        </div>

        <div className="space-y-4">
          <textarea
            value={companyDescription}
            onChange={(e) => setCompanyDescription(e.target.value)}
            placeholder="Describe your company or specific product parameters (e.g., An organic shampoo brand launching an anti-frizz formula targeted towards working professionals)..."
            className="w-full h-24 p-3 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 placeholder:text-slate-400 text-black"
            disabled={isGeneratingStrategy}
          />

          {strategyError && <p className="text-xs text-red-500 font-medium">{strategyError}</p>}

          <div className="flex justify-end">
            <button
              onClick={triggerStrategyGeneration}
              disabled={isGeneratingStrategy || !companyDescription.trim()}
              className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 disabled:bg-slate-200 disabled:text-slate-400 text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer"
            >
              {isGeneratingStrategy ? "Drafting Content Strategies..." : "Compile AI Action Plan"}
            </button>
          </div>
        </div>

        {executionPlan && (
          <div className="mt-6 bg-linear-to-br from-blue-50/50 to-indigo-50/30 p-6 rounded-xl border border-blue-100/60 animate-fadeIn">
            <div className="flex items-center gap-2 mb-3">
              <span className="p-1.5 bg-blue-600 rounded-md text-white font-black text-xs tracking-widest uppercase">AI Blueprint</span>
              <h4 className="text-sm font-bold text-slate-800">Ad Campaign Copywriting Directions</h4>
            </div>
            <div className="text-sm text-slate-700 leading-relaxed font-medium whitespace-pre-wrap">
              {executionPlan}
            </div>
          </div>
        )}
      </div>

      {selectedCategory && (
        <div className="border-t border-slate-100 pt-6 animate-fadeIn">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
              Videos Categorized Under: <span className="text-blue-600 font-bold px-2 py-0.5 bg-blue-50 rounded text-sm">{selectedCategory}</span>
            </h3>
            <span className="text-xs font-medium text-slate-400 bg-slate-100 px-2 py-1 rounded-full">
              {activeVideos.length} matches found
            </span>
          </div>

          {activeVideos.length === 0 ? (
            <p className="text-sm text-slate-400 italic py-4">No structural matches mapped to this bucket range from this current scrape sample.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {activeVideos.map((video) => (
                <div 
                  key={video.id} 
                  className="flex flex-col sm:flex-row gap-4 p-4 bg-slate-50 rounded-xl border border-slate-100 hover:border-slate-200 transition-all shadow-xs"
                >
                  <div className="relative w-full sm:w-28 h-40 sm:h-auto shrink-0 bg-slate-200 rounded-lg overflow-hidden group">
                    <img 
                      src={video.cover} 
                      alt="Ad performance asset thumbnail" 
                      className="w-full height-full object-cover"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = 'https://placehold.co/150x200?text=No+Thumbnail';
                      }}
                    />
                    {video.video_url && (
                      <a 
                        href={video.video_url} 
                        target="_blank" 
                        rel="noreferrer"
                        className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity rounded-lg"
                      >
                        <span className="text-xs font-bold text-white bg-blue-600 px-3 py-1.5 rounded-full shadow-md">
                          Launch Video
                        </span>
                      </a>
                    )}
                  </div>

                  <div className="flex flex-col justify-between flex-1 py-0.5">
                    <div>
                      <h4 className="text-sm font-bold text-slate-800 line-clamp-1 mb-1" title={video.title}>
                        {video.title || "Unlabeled Ad Copy Profile"}
                      </h4>
                      <p className="text-xs text-slate-500 italic bg-white border border-slate-200/60 p-2 rounded mb-2">
                        &ldquo;{video.hook}&rdquo;
                      </p>
                    </div>
                    
                    <div className="bg-blue-50/50 rounded-lg p-2.5 border border-blue-100/40">
                      <span className="text-[10px] font-bold text-blue-500 tracking-wider uppercase block mb-0.5">AI Classification Context</span>
                      <p className="text-xs text-slate-600 leading-relaxed font-medium">
                        {video.reasoning}
                      </p>
                    </div>
                    <div className="bg-blue-50/50 rounded-lg p-2.5 border border-blue-100/40">
                        <span className="text-[10px] font-bold text-black tracking-wider uppercase block mb-0.5">
                            Min CPA: {video.minCPA !== null && video.minCPA !== undefined ? `$${video.minCPA}` : "N/A"}
                        </span>
                    </div>
                    <div className="bg-blue-50/50 rounded-lg p-2.5 border border-blue-100/40">
                        <span className="text-[10px] font-bold text-black tracking-wider uppercase block mb-0.5">
                            Min CPM: {video.minCPM !== null && video.minCPM !== undefined ? `$${video.minCPM}` : "N/A"}
                        </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
