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
      className="sticky top-0 z-50 backdrop-blur-xl border-b px-4 sm:px-8 py-3 transition-colors duration-300 shadow-sm"
      style={{
        backgroundColor: 'var(--bg-panel)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        {/* LOGO & BRAND NAME (Redirects to Landing Dashboard) */}
        <button
          onClick={() => onNavigate('landing')}
          className="flex items-center gap-3 group text-left focus:outline-none cursor-pointer"
          title="Return to Home Dashboard"
        >
          <div className="p-2.5 rounded-2xl bg-gradient-to-tr from-indigo-600 to-purple-600 text-white shadow-lg shadow-indigo-500/25 group-hover:scale-105 transition-transform">
            <BrainCircuit className="w-6 h-6" />
          </div>
          <div>
            <span className="text-lg sm:text-xl font-black tracking-tight theme-text-primary flex items-center gap-2">
              MindCraft AI
              <span className="text-[10px] uppercase font-extrabold tracking-widest px-2.5 py-0.5 rounded-full bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 border border-indigo-500/30">
                Studio
              </span>
            </span>
            <p className="text-[11px] theme-text-muted hidden md:block font-medium">
              Interactive AI Learning &amp; Study Engine
            </p>
          </div>
        </button>

        {/* DASHBOARD NAVIGATION PIPES */}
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
        <div className="flex items-center gap-2">
          <button
            onClick={onLoadSample}
            className="hidden sm:flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white text-xs font-extrabold shadow-md hover:shadow-indigo-500/20 transition cursor-pointer"
          >
            <Sparkles className="w-4 h-4 text-amber-300" />
            Try Demo Pack
          </button>

          {/* Theme Toggle Button */}
          <button
            onClick={onToggleTheme}
            title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            className="p-2.5 rounded-xl theme-pill border transition-transform cursor-pointer hover:scale-105"
          >
            {theme === 'dark' ? (
              <Sun className="w-4.5 h-4.5 text-amber-400" />
            ) : (
              <Moon className="w-4.5 h-4.5 text-indigo-600" />
            )}
          </button>
        </div>
      </div>

      {/* MOBILE DASHBOARD TABS */}
      <div className="flex lg:hidden items-center justify-around pt-2 border-t mt-2 text-xs border-slate-200 dark:border-slate-800">
        <button
          onClick={() => onNavigate('landing')}
          className={`py-1 px-2 font-semibold ${
            currentView === 'landing' ? 'text-indigo-600 dark:text-indigo-400 border-b-2 border-indigo-600' : 'theme-text-muted'
          }`}
        >
          Generate
        </button>
        {hasActiveMaterial && (
          <>
            <button
              onClick={() => onNavigate('overview')}
              className={`py-1 px-2 font-semibold ${
                currentView === 'overview' ? 'text-indigo-600 dark:text-indigo-400 border-b-2 border-indigo-600' : 'theme-text-muted'
              }`}
            >
              Overview
            </button>
            <button
              onClick={() => onNavigate('flashcards')}
              className={`py-1 px-2 font-semibold ${
                currentView === 'flashcards' ? 'text-indigo-600 dark:text-indigo-400 border-b-2 border-indigo-600' : 'theme-text-muted'
              }`}
            >
              Flashcards
            </button>
            <button
              onClick={() => onNavigate('quiz')}
              className={`py-1 px-2 font-semibold ${
                currentView === 'quiz' ? 'text-indigo-600 dark:text-indigo-400 border-b-2 border-indigo-600' : 'theme-text-muted'
              }`}
            >
              Quiz
            </button>
          </>
        )}
        <button
          onClick={() => onNavigate('library')}
          className={`py-1 px-2 font-semibold ${
            currentView === 'library' ? 'text-indigo-600 dark:text-indigo-400 border-b-2 border-indigo-600' : 'theme-text-muted'
          }`}
        >
          Library ({savedCount})
        </button>
      </div>
    </header>
  );
};
