'use client';

import React from 'react';
import {
  Wand2,
  Sparkles,
  BookOpen,
  HelpCircle,
  Zap,
  Send,
  RefreshCw,
  Lightbulb,
} from 'lucide-react';

interface PresetTopic {
  label: string;
  prompt: string;
}

interface LandingHubProps {
  promptInput: string;
  onPromptChange: (val: string) => void;
  onGenerate: () => void;
  onLoadSample: () => void;
  isLoading: boolean;
  presetTopics: PresetTopic[];
}

export const LandingHub: React.FC<LandingHubProps> = ({
  promptInput,
  onPromptChange,
  onGenerate,
  onLoadSample,
  isLoading,
  presetTopics,
}) => {
  return (
    <div className="space-y-6 sm:space-y-10 max-w-5xl mx-auto">
      {/* HERO SECTION */}
      <section className="text-center space-y-4 sm:space-y-5 pt-1 sm:pt-2">
        <div className="inline-flex items-center gap-2 px-3.5 sm:px-4 py-1.5 rounded-full bg-indigo-500/10 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-300 border border-indigo-500/30 text-[11px] sm:text-xs font-bold uppercase tracking-wider">
          <Zap className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-indigo-500" />
          Interactive AI Learning Engine
        </div>

        <h1 className="text-3xl sm:text-5xl md:text-6xl font-black theme-text-primary tracking-tight leading-tight sm:leading-none">
          Turn Unstructured Notes into{' '}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-600 dark:from-indigo-400 dark:via-purple-400 dark:to-indigo-400">
            Interactive Tools
          </span>
        </h1>

        <p className="max-w-2xl mx-auto theme-text-secondary text-xs sm:text-base leading-relaxed font-normal px-2">
          Paste any study notes, textbook outline, or topic below. Our AI parses structured JSON into 3D flip flashcards and instant-graded quizzes with mistake re-testing.
        </p>

        {/* FEATURE HIGHLIGHT CARDS */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 pt-2 sm:pt-4 text-left">
          <div className="theme-panel p-4 sm:p-5 rounded-2xl space-y-2 border shadow-sm transition-all">
            <div className="w-9 h-9 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
              <BookOpen className="w-4.5 h-4.5" />
            </div>
            <h3 className="font-bold text-sm theme-text-primary">3D Flip Flashcards</h3>
            <p className="text-xs theme-text-muted">
              Mastery tracking, hints, keyboard shortcuts, and review filters.
            </p>
          </div>

          <div className="theme-panel p-5 rounded-2xl space-y-2 border shadow-sm transition-all">
            <div className="w-9 h-9 rounded-xl bg-purple-500/10 text-purple-600 dark:text-purple-400 flex items-center justify-center">
              <HelpCircle className="w-4.5 h-4.5" />
            </div>
            <h3 className="font-bold text-sm theme-text-primary">Interactive Quiz Arena</h3>
            <p className="text-xs theme-text-muted">
              Multiple choice questions, instant feedback, explanations, and wrong answer re-tests.
            </p>
          </div>

          <div className="theme-panel p-5 rounded-2xl space-y-2 border shadow-sm transition-all">
            <div className="w-9 h-9 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center">
              <Sparkles className="w-4.5 h-4.5" />
            </div>
            <h3 className="font-bold text-sm theme-text-primary">Refinement Loop</h3>
            <p className="text-xs theme-text-muted">
              Edit active sets with follow-up prompts (*&quot;Add 3 harder cards&quot;*).
            </p>
          </div>
        </div>
      </section>

      {/* FREE-FORM INPUT CONTAINER */}
      <section className="theme-panel rounded-3xl p-4 sm:p-8 space-y-4 sm:space-y-6 shadow-2xl border">
        {/* MOBILE RESPONSIVE HEADER */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-1.5 sm:gap-2">
          <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
            <Wand2 className="w-4 h-4 shrink-0 text-indigo-500" />
            <span>Study Notes &amp; Generator Input</span>
          </div>
          <span className="text-[11px] theme-text-muted font-medium self-end sm:self-auto">
            {promptInput.length} chars • {promptInput.split(/\s+/).filter(Boolean).length} words
          </span>
        </div>

        {/* Textarea with guaranteed theme variables */}
        <textarea
          rows={5}
          value={promptInput}
          onChange={(e) => onPromptChange(e.target.value)}
          placeholder="Paste your raw study notes, book chapter outline, or topic summary here... (e.g. 'Photosynthesis light reactions in chloroplasts...')"
          className="w-full theme-input rounded-2xl p-3.5 sm:p-4 text-xs sm:text-sm focus:outline-none transition leading-relaxed shadow-inner font-medium border"
        />

        {/* PRESET TOPICS */}
        <div className="space-y-2">
          <span className="text-xs theme-text-muted font-semibold flex items-center gap-1">
            <Lightbulb className="w-3.5 h-3.5 text-amber-500" />
            Or start with a sample study prompt:
          </span>
          <div className="flex flex-col sm:flex-row sm:flex-wrap gap-2">
            {presetTopics.map((topic, tIdx) => (
              <button
                key={tIdx}
                onClick={() => onPromptChange(topic.prompt)}
                className="w-full sm:w-auto text-xs px-3.5 py-2.5 rounded-xl theme-pill border font-semibold text-left shadow-sm cursor-pointer hover:border-indigo-500 transition active:scale-98"
              >
                {topic.label}
              </button>
            ))}
          </div>
        </div>

        {/* ACTION BUTTONS */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-3 sm:pt-4 border-t border-slate-200 dark:border-slate-800">
          <button
            onClick={onLoadSample}
            className="w-full sm:w-auto px-5 py-3 rounded-xl bg-purple-600/10 text-purple-700 dark:text-purple-300 border-2 border-purple-500/40 text-xs font-extrabold flex items-center justify-center gap-2 hover:bg-purple-600/20 transition cursor-pointer shadow-sm active:scale-95"
          >
            <Sparkles className="w-4 h-4 text-purple-600 dark:text-purple-400" />
            Load Interactive Demo Study Set
          </button>

          <button
            onClick={onGenerate}
            disabled={!promptInput.trim() || isLoading}
            className={`w-full sm:w-auto px-8 py-3.5 rounded-xl font-bold text-sm flex items-center justify-center gap-2.5 transition shadow-lg ${
              promptInput.trim() && !isLoading
                ? 'bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-600 hover:from-indigo-500 hover:to-purple-500 text-white shadow-indigo-500/25 cursor-pointer active:scale-95'
                : 'theme-pill theme-text-muted cursor-not-allowed border'
            }`}
          >
            {isLoading ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin text-white" />
                Generating Interactive Study Pack...
              </>
            ) : (
              <>
                <Send className="w-4 h-4" />
                Generate Study Pack
              </>
            )}
          </button>
        </div>
      </section>
    </div>
  );
};
