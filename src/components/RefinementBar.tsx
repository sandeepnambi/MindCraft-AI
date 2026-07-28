'use client';

import React from 'react';
import { Sparkles, Send, RefreshCw, PlusCircle } from 'lucide-react';

interface RefinementBarProps {
  value: string;
  onChange: (val: string) => void;
  onRefine: () => void;
  isLoading: boolean;
}

export const RefinementBar: React.FC<RefinementBarProps> = ({
  value,
  onChange,
  onRefine,
  isLoading,
}) => {
  const PRESET_INSTRUCTIONS = [
    'Add 3 more advanced questions',
    'Simplify all explanations',
    'Focus on formulas and key definitions',
    'Add hints to all flashcards',
  ];

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (value.trim() && !isLoading) {
        onRefine();
      }
    }
  };

  return (
    <div className="theme-panel rounded-3xl p-5 border space-y-3 shadow-lg">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 text-xs sm:text-sm font-bold">
          <Sparkles className="w-4 h-4 text-indigo-500" />
          Refinement Loop (Follow-Up Edit)
        </div>
        <span className="text-[11px] theme-text-muted">Edit active set with AI</span>
      </div>

      <div className="flex flex-col sm:flex-row items-center gap-2">
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="e.g. Add 3 more hard questions on topic X..."
          disabled={isLoading}
          className="w-full theme-input rounded-xl px-4 py-2.5 text-sm placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none transition shadow-inner font-medium border"
        />

        <button
          onClick={onRefine}
          disabled={!value.trim() || isLoading}
          className={`w-full sm:w-auto px-5 py-2.5 rounded-xl font-bold text-xs flex items-center justify-center gap-2 shrink-0 transition ${
            value.trim() && !isLoading
              ? 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-md cursor-pointer'
              : 'theme-pill theme-text-muted cursor-not-allowed border'
          }`}
        >
          {isLoading ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin" />
              Refining...
            </>
          ) : (
            <>
              <Send className="w-4 h-4" />
              Refine Pack
            </>
          )}
        </button>
      </div>

      {/* Preset Suggestions */}
      <div className="flex flex-wrap items-center gap-1.5 pt-1">
        <span className="text-[11px] theme-text-muted mr-1 flex items-center gap-1 font-semibold">
          <PlusCircle className="w-3.5 h-3.5 text-indigo-500" /> Suggestions:
        </span>
        {PRESET_INSTRUCTIONS.map((preset, pIdx) => (
          <button
            key={pIdx}
            onClick={() => onChange(preset)}
            className="text-[11px] px-3 py-1 rounded-xl theme-pill border font-semibold cursor-pointer hover:border-indigo-500 transition shadow-sm"
          >
            {preset}
          </button>
        ))}
      </div>
    </div>
  );
};
