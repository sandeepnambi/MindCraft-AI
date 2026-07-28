'use client';

import React from 'react';
import {
  BrainCircuit,
  Sparkles,
  BookOpen,
  HelpCircle,
  LayoutDashboard,
  Sun,
  Moon,
  FolderHeart,
  Wand2,
} from 'lucide-react';

export type DashboardView = 'landing' | 'overview' | 'flashcards' | 'quiz' | 'library';

interface NavbarProps {
  currentView: DashboardView;
  onNavigate: (view: DashboardView) => void;
  hasActiveMaterial: boolean;
  activeTitle?: string;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  onLoadSample: () => void;
  savedCount: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentView,
  onNavigate,
  hasActiveMaterial,
  theme,
  onToggleTheme,
  onLoadSample,
  savedCount,
}) => {
  return (
    <header
      className="sticky top-0 z-50 backdrop-blur-xl border-b px-3 sm:px-8 py-2.5 sm:py-3 transition-colors duration-300 shadow-sm"
      style={{
        backgroundColor: 'var(--bg-panel)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-2 sm:gap-4">
        {/* LOGO & BRAND NAME (Redirects to Landing Dashboard) */}
        <button
          onClick={() => onNavigate('landing')}
          className="flex items-center gap-2 sm:gap-3 group text-left focus:outline-none cursor-pointer shrink-0"
          title="Return to Home Dashboard"
        >
          <div className="p-2 sm:p-2.5 rounded-xl sm:rounded-2xl bg-gradient-to-tr from-indigo-600 to-purple-600 text-white shadow-md group-hover:scale-105 transition-transform">
            <BrainCircuit className="w-5 h-5 sm:w-6 sm:h-6" />
          </div>
          <div className="flex flex-col">
            <div className="flex items-center gap-1.5">
              <span className="text-base sm:text-xl font-black tracking-tight theme-text-primary">
                MindCraft AI
              </span>
              <span className="text-[9px] sm:text-[10px] uppercase font-extrabold tracking-wider px-1.5 py-0.5 rounded-md bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20">
                STUDIO
              </span>
            </div>
            <p className="text-[10px] sm:text-[11px] theme-text-muted hidden md:block font-medium">
              Interactive AI Learning &amp; Study Engine
            </p>
          </div>
        </button>

        {/* DESKTOP DASHBOARD NAVIGATION PIPES */}
        <nav className="hidden lg:flex items-center gap-1 p-1.5 rounded-2xl theme-pill border">
          <button
            onClick={() => onNavigate('landing')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
              currentView === 'landing'
                ? 'bg-indigo-600 text-white shadow-md'
                : 'theme-text-muted hover:theme-text-primary'
            }`}
          >
            <Wand2 className="w-3.5 h-3.5" />
            Generate Hub
          </button>

          {hasActiveMaterial && (
            <>
              <button
                onClick={() => onNavigate('overview')}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
                  currentView === 'overview'
                    ? 'bg-indigo-600 text-white shadow-md'
                    : 'theme-text-muted hover:theme-text-primary'
                }`}
              >
                <LayoutDashboard className="w-3.5 h-3.5" />
                Overview
              </button>

              <button
                onClick={() => onNavigate('flashcards')}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
                  currentView === 'flashcards'
                    ? 'bg-indigo-600 text-white shadow-md'
                    : 'theme-text-muted hover:theme-text-primary'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" />
                Flashcards
              </button>

              <button
                onClick={() => onNavigate('quiz')}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
                  currentView === 'quiz'
                    ? 'bg-indigo-600 text-white shadow-md'
                    : 'theme-text-muted hover:theme-text-primary'
                }`}
              >
                <HelpCircle className="w-3.5 h-3.5" />
                Quiz Arena
              </button>
            </>
          )}

          <button
            onClick={() => onNavigate('library')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
              currentView === 'library'
                ? 'bg-indigo-600 text-white shadow-md'
                : 'theme-text-muted hover:theme-text-primary'
            }`}
          >
            <FolderHeart className="w-3.5 h-3.5" />
            Library ({savedCount})
          </button>
        </nav>

        {/* RIGHT TOOLBAR: VIBRANT DEMO & THEME SWITCHER */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            onClick={onLoadSample}
            className="flex items-center gap-1 px-2.5 sm:px-4 py-1.5 sm:py-2 rounded-lg sm:rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white text-[11px] sm:text-xs font-extrabold shadow-md hover:shadow-indigo-500/20 transition cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            <span className="hidden sm:inline">Try Demo Pack</span>
            <span className="inline sm:hidden">Demo</span>
          </button>

          {/* Theme Toggle Button */}
          <button
            onClick={onToggleTheme}
            title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            className="p-2 sm:p-2.5 rounded-lg sm:rounded-xl theme-pill border transition-transform cursor-pointer hover:scale-105 shrink-0"
          >
            {theme === 'dark' ? (
              <Sun className="w-4 h-4 sm:w-4.5 sm:h-4.5 text-amber-400" />
            ) : (
              <Moon className="w-4 h-4 sm:w-4.5 sm:h-4.5 text-indigo-600" />
            )}
          </button>
        </div>
      </div>

      {/* MOBILE SCROLLABLE TAB BAR (No Text Wrapping, Touch Optimized) */}
      <div className="flex lg:hidden items-center gap-1.5 overflow-x-auto pt-2 border-t mt-2 text-xs no-scrollbar border-slate-200 dark:border-slate-800">
        <button
          onClick={() => onNavigate('landing')}
          className={`px-3 py-1.5 rounded-lg font-bold whitespace-nowrap shrink-0 transition ${
            currentView === 'landing'
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'theme-text-muted hover:theme-text-primary'
          }`}
        >
          Generate
        </button>

        {hasActiveMaterial && (
          <>
            <button
              onClick={() => onNavigate('overview')}
              className={`px-3 py-1.5 rounded-lg font-bold whitespace-nowrap shrink-0 transition ${
                currentView === 'overview'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'theme-text-muted hover:theme-text-primary'
              }`}
            >
              Overview
            </button>
            <button
              onClick={() => onNavigate('flashcards')}
              className={`px-3 py-1.5 rounded-lg font-bold whitespace-nowrap shrink-0 transition ${
                currentView === 'flashcards'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'theme-text-muted hover:theme-text-primary'
              }`}
            >
              Flashcards
            </button>
            <button
              onClick={() => onNavigate('quiz')}
              className={`px-3 py-1.5 rounded-lg font-bold whitespace-nowrap shrink-0 transition ${
                currentView === 'quiz'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'theme-text-muted hover:theme-text-primary'
              }`}
            >
              Quiz
            </button>
          </>
        )}

        <button
          onClick={() => onNavigate('library')}
          className={`px-3 py-1.5 rounded-lg font-bold whitespace-nowrap shrink-0 transition ${
            currentView === 'library'
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'theme-text-muted hover:theme-text-primary'
          }`}
        >
          Library ({savedCount})
        </button>
      </div>
    </header>
  );
};
