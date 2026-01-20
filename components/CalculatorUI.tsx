
import React, { useState } from 'react';
import { Calculation } from '../types';

interface CalculatorUIProps {
  onCalculationComplete: (calc: Calculation) => void;
  onShowHistory: () => void;
}

const CalculatorUI: React.FC<CalculatorUIProps> = ({ onCalculationComplete, onShowHistory }) => {
  const [display, setDisplay] = useState('0');
  const [expression, setExpression] = useState('');
  const [shouldReset, setShouldReset] = useState(false);

  const handleNumber = (num: string) => {
    if (shouldReset || display === '0') {
      setDisplay(num);
      setShouldReset(false);
    } else {
      setDisplay(prev => prev + num);
    }
  };

  const handleOperator = (op: string) => {
    setExpression(prev => display + ' ' + op + ' ');
    setShouldReset(true);
  };

  const calculate = () => {
    try {
      const fullExpression = expression + display;
      const sanitized = fullExpression.replace(/[^-+*/().0-9]/g, '');
      const result = new Function(`return ${sanitized}`)();
      
      const resStr = Number.isInteger(result) ? result.toString() : result.toFixed(8).replace(/\.?0+$/, "");
      
      setDisplay(resStr);
      setExpression('');
      setShouldReset(true);

      onCalculationComplete({
        id: Math.random().toString(36).substr(2, 9),
        expression: fullExpression,
        result: resStr,
        timestamp: Date.now(),
        type: 'manual'
      });
    } catch (e) {
      setDisplay('Error');
      setShouldReset(true);
    }
  };

  const clear = () => {
    setDisplay('0');
    setExpression('');
    setShouldReset(false);
  };

  const deleteLast = () => {
    if (display.length > 1) {
      setDisplay(prev => prev.slice(0, -1));
    } else {
      setDisplay('0');
    }
  };

  const buttons = [
    { label: 'C', action: clear, className: 'text-red-400 bg-red-400/10 hover:bg-red-400/20' },
    { label: '(', action: () => handleNumber('('), className: 'text-blue-400 bg-slate-800' },
    { label: ')', action: () => handleNumber(')'), className: 'text-blue-400 bg-slate-800' },
    { label: '÷', action: () => handleOperator('/'), className: 'text-blue-400 bg-slate-800 font-bold' },
    
    { label: '7', action: () => handleNumber('7'), className: 'bg-slate-800' },
    { label: '8', action: () => handleNumber('8'), className: 'bg-slate-800' },
    { label: '9', action: () => handleNumber('9'), className: 'bg-slate-800' },
    { label: '×', action: () => handleOperator('*'), className: 'text-blue-400 bg-slate-800 font-bold' },
    
    { label: '4', action: () => handleNumber('4'), className: 'bg-slate-800' },
    { label: '5', action: () => handleNumber('5'), className: 'bg-slate-800' },
    { label: '6', action: () => handleNumber('6'), className: 'bg-slate-800' },
    { label: '-', action: () => handleOperator('-'), className: 'text-blue-400 bg-slate-800 font-bold' },
    
    { label: '1', action: () => handleNumber('1'), className: 'bg-slate-800' },
    { label: '2', action: () => handleNumber('2'), className: 'bg-slate-800' },
    { label: '3', action: () => handleNumber('3'), className: 'bg-slate-800' },
    { label: '+', action: () => handleOperator('+'), className: 'text-blue-400 bg-slate-800 font-bold' },
    
    { label: '0', action: () => handleNumber('0'), className: 'bg-slate-800' },
    { label: '.', action: () => handleNumber('.'), className: 'bg-slate-800' },
    { label: '⌫', action: deleteLast, className: 'text-slate-400 bg-slate-800' },
    { label: '=', action: calculate, className: 'bg-blue-600 text-white hover:bg-blue-500 shadow-lg shadow-blue-500/20' },
  ];

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl overflow-hidden relative">
      <div className="absolute -top-24 -right-24 w-48 h-48 bg-blue-600/10 blur-[100px] rounded-full"></div>
      
      <div className="mb-6 p-6 bg-slate-950 border border-slate-800 rounded-2xl flex flex-col items-end justify-end h-40 overflow-hidden relative group">
        <button 
          onClick={onShowHistory}
          className="absolute top-4 left-4 text-slate-500 hover:text-blue-400 transition-all flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest bg-slate-900/80 px-3 py-1.5 rounded-xl border border-slate-800 shadow-lg z-10"
          title="View History"
        >
          <i className="fas fa-history text-blue-400"></i>
          History
        </button>
        <div className="text-slate-500 text-sm font-mono h-6 mb-1 transition-all overflow-hidden whitespace-nowrap">
          {expression}
        </div>
        <div className="text-5xl font-bold font-mono tracking-tighter truncate w-full text-right text-slate-100">
          {display}
        </div>
      </div>

      <div className="grid grid-cols-4 gap-3">
        {buttons.map((btn, idx) => (
          <button
            key={idx}
            onClick={btn.action}
            className={`h-14 lg:h-16 rounded-2xl text-lg font-medium transition-all active:scale-95 flex items-center justify-center ${
              btn.className || 'bg-slate-800 hover:bg-slate-700'
            }`}
          >
            {btn.label}
          </button>
        ))}
      </div>
    </div>
  );
};

export default CalculatorUI;
