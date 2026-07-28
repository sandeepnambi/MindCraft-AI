'use client';

import React, { useState } from 'react';
import {
  AlertTriangle,
  RotateCcw,
  Sparkles,
  Key,
  Code,
  ChevronDown,
  ChevronUp,
  Terminal,
} from 'lucide-react';

interface ErrorBannerProps {
  error: string;
  code: string | null;
  rawOutput: string | null;
  onRetry: () => void;
  onLoadSample: () => void;
}

export const ErrorBanner: React.FC<ErrorBannerProps> = ({
  error,
  code,
  rawOutput,
  onRetry,
  onLoadSample,
}) => {
  const [showRaw, setShowRaw] = useState(false);

  const isKeyMissing = code === 'API_KEY_MISSING';
  const isMalformed = code === 'MALFORMED_OUTPUT';

  return (
    <div className="glass-panel rounded-3xl p-6 sm:p-8 border border-rose-500/30 bg-rose-950/20 max-w-3xl mx-auto space-y-5 shadow-xl animate-fadeIn">
      <div className="flex items-start gap-4">
        <div className="p-3 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-400 shrink-0">
          {isKeyMissing ? <Key className="w-6 h-6" /> : <AlertTriangle className="w-6 h-6" />}
        </div>

        <div className="space-y-1 text-left flex-1">
          <h3 className="text-lg font-bold text-rose-200">
            {isKeyMissing
              ? 'API Key Required for Live AI Generation'
              : isMalformed
              ? 'AI Returned Unexpected Output Shape'
              : 'Generation Error Encountered'}
          </h3>
          <p className="text-sm text-slate-300 leading-relaxed">{error}</p>
        </div>
      </div>

      {/* Special setup guidance when API key is missing */}
      {isKeyMissing && (
        <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 text-xs space-y-2 text-slate-300">
          <div className="font-semibold text-amber-400 flex items-center gap-1.5">
            <Terminal className="w-4 h-4" /> Quick Setup Instructions:
          </div>
          <ol className="list-decimal list-inside space-y-1 text-slate-400">
            <li>Create or open <code className="text-indigo-300">.env.local</code> in your project root.</li>
            <li>Add line: <code className="text-emerald-300">GEMINI_API_KEY=your_key_here</code></li>
            <li>Get a free key from <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noreferrer" className="text-indigo-400 underline">Google AI Studio</a>.</li>
          </ol>
        </div>
      )}

      {/* Collapsible raw output toggle if malformed JSON */}
      {rawOutput && (
        <div className="space-y-2">
          <button
            onClick={() => setShowRaw((prev) => !prev)}
            className="flex items-center gap-1 text-xs text-rose-300 hover:underline font-medium"
          >
            <Code className="w-3.5 h-3.5" />
            {showRaw ? 'Hide Raw AI Response' : 'Inspect Raw AI Response Output'}
            {showRaw ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>

          {showRaw && (
            <pre className="p-4 rounded-2xl bg-slate-950 text-rose-300/90 text-xs font-mono overflow-x-auto max-h-48 border border-slate-800">
              {rawOutput}
            </pre>
          )}
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row items-center gap-3 pt-2">
        <button
          onClick={onRetry}
          className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-sm font-semibold flex items-center justify-center gap-2 transition shadow-md"
        >
          <RotateCcw className="w-4 h-4" />
          Retry Request
        </button>

        <button
          onClick={onLoadSample}
          className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold flex items-center justify-center gap-2 transition shadow-md"
        >
          <Sparkles className="w-4 h-4" />
          Load Interactive Sample Demo Data
        </button>
      </div>
    </div>
  );
};
