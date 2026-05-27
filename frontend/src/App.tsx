import React, {useState, useMemo} from 'react';
import HookAnalyzer from './components/HookAnalyzer'; 
import './App.css'
import { type HookType, Platform, type MinMax } from './types';
import AutoResearchResultView from './components/AutoResearchResultView';
import HookSection from './components/HookSection';
import DataEntrySection from './components/DataEntrySection';

function App() {
  const [timeFrame, setTimeFrame] = useState<MinMax>({ min: '', max: '' });
  const [estimatedConversion, setEstimatedConversion] = useState<MinMax>({ min: '', max: '' });
  const [playCount, setPlayCount] = useState<MinMax>({ min: '', max: '' });
  const [platType, setPlatType] = useState<Platform>(Platform.tiktok);
  const [keyWords, setKeyWords] = useState<string[]>([]);
  const [keywordInput, setKeywordInput] = useState('');
  const [researchData, setResearchData] = useState<any>(null);
  const [hookTypes, setHookTypes] = useState<HookType[]>([
    { id: "h1", name: "Negative Frame", description: "Focuses on mistakes, avoiding pain, or explicit warnings." },
    { id: "h2", name: "Curiosity Loop", description: "Creates an immediate cliffhanger that forces the viewer to stay." },
    { id: "h3", name: "Pattern Interrupt", description: "Unexpected visual shifts or jarring behavioral actions." }
  ]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const searchFilters = useMemo(() => ({
    timeFrame,
    estimatedConversion,
    playCount,
    platType,
    keyWords
  }), [timeFrame, estimatedConversion, playCount, platType, keyWords]);

  const handleAddKeyword = (e: React.FormEvent) => {
    e.preventDefault();
    if (keywordInput.trim() && !keyWords.includes(keywordInput.trim())) {
      setKeyWords([...keyWords, keywordInput.trim()]);
      setKeywordInput('');
    }
  };

  const handleRemoveKeyword = (target: string) => {
    setKeyWords(keyWords.filter(k => k !== target));
  };
  
  return (
    <div className="max-w-5xl mx-auto p-8 bg-slate-950 min-h-screen text-slate-100 font-sans space-y-8">
      <header className="border-b border-slate-900 pb-6">
        <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
          Top Hooks Analyzer
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Manage custom marketing classification scopes and route pipeline text strings dynamically.
        </p>
      </header>

      <DataEntrySection 
        timeFrame={timeFrame}
        setTimeFrame={setTimeFrame}
        platType={platType}
        setPlatType={setPlatType}
        playCount={playCount}
        setPlayCount={setPlayCount}
        estimatedConversion={estimatedConversion}
        setEstimatedConversion={setEstimatedConversion}
        keyWords={keyWords}
        keywordInput={keywordInput}
        setKeywordInput={setKeywordInput}
        handleAddKeyword={handleAddKeyword}
        handleRemoveKeyword={handleRemoveKeyword}
      />

      <HookSection hookTypes={hookTypes} setHookTypes={setHookTypes} />

      <HookAnalyzer 
        searchFilters={searchFilters} 
        onDataReceived={setResearchData}
        onLoadingChange={setIsLoading}
        loading={isLoading}
        hookTypes={hookTypes}
      />
      
      {isLoading && (
        <div className="text-center py-12 text-slate-500 font-medium">
          Gemini is analyzing hooks... This may take a minute.
        </div>
      )}

      {!isLoading && researchData && (
        <div className="mt-8">
          <AutoResearchResultView data={researchData} />
        </div>
      )}
    </div>
  );
}

export default App
