
import React, { useState, useEffect, useCallback } from 'react';
import { Calculation } from './types';
import CalculatorUI from './components/CalculatorUI';
import AISolver from './components/AISolver';

const App: React.FC = () => {
  const [history, setHistory] = useState<Calculation[]>([]);
  const [activeTab, setActiveTab] = useState<'calc' | 'ai'>('calc');
  const [showHistory, setShowHistory] = useState(false);

  // Load history from local storage
  useEffect(() => {
    const saved = localStorage.getItem('calc_history');
    if (saved) {
      try {
        setHistory(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to load history", e);
      }
    }
  }, []);

  // Save history to local storage
  useEffect(() => {
    localStorage.setItem('calc_history', JSON.stringify(history));
  }, [history]);

  const addHistory = useCallback((calc: Calculation) => {
    setHistory(prev => [calc, ...prev].slice(0, 50));
  }, []);

  const clearHistory = useCallback(() => {
    setHistory([]);
    localStorage.removeItem('calc_history');
  }, []);

  const toggleHistory = () => setShowHistory(prev => !prev);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-slate-950 text-slate-100 relative">
      <div className="w-full max-w-lg space-y-4">
        <header className="flex items-center justify-between mb-2 px-2">
          <div>
            <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-emerald-400">
              Gemini Smart Calc
            </h1>
            <p className="text-xs text-slate-500 font-medium">Next-Gen Intelligence</p>
          </div>
          
          <div className="flex bg-slate-900 p-1 rounded-xl border border-slate-800">
            <button 
              onClick={() => setActiveTab('calc')}
              className={`px-4 py-1.5 rounded-lg text-sm font-semibold transition-all ${
                activeTab === 'calc' 
                  ? 'bg-blue-600 text-white shadow-lg' 
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Standard
            </button>
            <button 
              onClick={() => setActiveTab('ai')}
              className={`px-4 py-1.5 rounded-lg text-sm font-semibold transition-all ${
                activeTab === 'ai' 
                  ? 'bg-emerald-600 text-white shadow-lg' 
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              AI Solver
            </button>
          </div>
        </header>

        <main className="relative">
          <div className={`transition-all duration-300 ${activeTab === 'calc' ? 'opacity-100 scale-100' : 'opacity-0 scale-95 pointer-events-none absolute inset-0'}`}>
            <CalculatorUI onCalculationComplete={addHistory} onShowHistory={toggleHistory} />
          </div>
          <div className={`transition-all duration-300 ${activeTab === 'ai' ? 'opacity-100 scale-100' : 'opacity-0 scale-95 pointer-events-none absolute inset-0'}`}>
            <AISolver onCalculationComplete={addHistory} onShowHistory={toggleHistory} />
          </div>
        </main>

        <footer className="mt-8 text-slate-600 text-xs text-center flex items-center justify-center gap-2">
          <span>Powered by Gemini 3 Pro</span>
          <span className="h-1 w-1 rounded-full bg-slate-700"></span>
          <span>Secure Cloud Compute</span>
        </footer>
      </div>

      {/* History Modal Overlay */}
      {showHistory && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-md h-[600px] flex flex-col shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between p-6 border-b border-slate-800">
              <h2 className="text-lg font-bold flex items-center gap-2">
                <i className="fas fa-history text-blue-400"></i>
                Calculation History
              </h2>
              <div className="flex items-center gap-3">
                <button 
                  onClick={clearHistory}
                  className="text-xs text-slate-500 hover:text-red-400 transition-colors px-2 py-1"
                >
                  Clear All
                </button>
                <button 
                  onClick={toggleHistory}
                  className="text-slate-400 hover:text-white transition-colors p-2"
                >
                  <i className="fas fa-times"></i>
                </button>
              </div>
            </div>
            
            <div className="flex-1 overflow-y-auto space-y-3 p-6 custom-scrollbar">
              {history.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-slate-600 space-y-2 opacity-50">
                  <i className="fas fa-ghost text-4xl"></i>
                  <p className="text-sm">No calculations yet</p>
                </div>
              ) : (
                history.map((item) => (
                  <HistoryItem key={item.id} calculation={item} />
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const HistoryItem: React.FC<{ calculation: Calculation }> = ({ calculation }) => {
  return (
    <div className="p-4 rounded-2xl bg-slate-800/50 border border-slate-700/50 hover:border-slate-600 transition-all group">
      <div className="flex justify-between items-start mb-1">
        <span className="text-xs font-mono text-slate-500">
          {calculation.type === 'ai' ? (
            <span className="text-emerald-400 flex items-center gap-1">
              <i className="fas fa-robot text-[10px]"></i> AI
            </span>
          ) : 'MANUAL'}
        </span>
        <span className="text-[10px] text-slate-600">
          {new Date(calculation.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </span>
      </div>
      <div className="text-sm font-mono text-slate-400 truncate mb-1">
        {calculation.expression}
      </div>
      <div className="text-xl font-bold text-white font-mono">
        = {calculation.result}
      </div>
      {calculation.explanation && (
        <div className="mt-2 pt-2 border-t border-slate-700/30">
          <p className="text-[11px] text-slate-400 leading-relaxed italic">
            {calculation.explanation}
          </p>
        </div>
      )}
    </div>
  );
};

export default App;
