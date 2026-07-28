'use client';

import React, { useState, useEffect } from 'react';
import { useStudyAssistant, SAMPLE_STUDY_MATERIAL } from '@/hooks/useStudyAssistant';
import { StudyMaterial } from '@/lib/schemas';
import { Navbar, DashboardView } from '@/components/Navbar';
import { LandingHub } from '@/components/LandingHub';
import { StudyOverview } from '@/components/StudyOverview';
import { FlashcardDeck } from '@/components/FlashcardDeck';
import { QuizRunner } from '@/components/QuizRunner';
import { RefinementBar } from '@/components/RefinementBar';
import { ErrorBanner } from '@/components/ErrorBanner';
import { SavedPacksDashboard } from '@/components/SavedPacksDashboard';
import {
  Sparkles,
  BookmarkPlus,
  Check,
  Plus,
} from 'lucide-react';

const PRESET_TOPICS = [
  {
    label: 'Cellular Respiration & Photosynthesis',
    prompt:
      'Photosynthesis converts solar light into chemical bond energy in chloroplasts. The light reactions produce ATP and NADPH while releasing oxygen from water split. The Calvin cycle uses RuBisCO to fix carbon dioxide into sugars. Cellular respiration in mitochondria breaks down glucose via glycolysis, Krebs cycle, and electron transport chain yielding 30-32 ATP.',
  },
  {
    label: 'Data Structures & Algorithms',
    prompt:
      'Binary Search Trees (BST) maintain sorted data where left children are smaller and right children are larger. Average search time is O(log n). Hash tables provide O(1) average time complexity using key hashing function and handling collisions via chaining or open addressing. Sorting algorithms like QuickSort use divide-and-conquer.',
  },
  {
    label: 'World War II Key Events',
    prompt:
      'World War II lasted from 1939 to 1945. Major Axis powers included Germany, Japan, and Italy. Allied powers included USA, UK, USSR, and China. Major turning points included the Battle of Stalingrad (1942-1943), D-Day Normandy landings (June 6, 1944), and atomic bomb drops on Hiroshima and Nagasaki in August 1945.',
  },
];

export default function Home() {
  const {
    promptInput,
    setPromptInput,
    status,
    material,
    setMaterial,
    error,
    errorCode,
    rawOutput,
    refinementInput,
    setRefinementInput,
    isRefining,
    generateStudyMaterial,
    refineStudyMaterial,
    loadSampleData,
    retryLastPrompt,
  } = useStudyAssistant();

  const [currentView, setCurrentView] = useState<DashboardView>('landing');
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [savedSessions, setSavedSessions] = useState<{ id: string; title: string; material: StudyMaterial }[]>([]);
  const [sessionSavedNotice, setSessionSavedNotice] = useState(false);

  useEffect(() => {
    const savedTheme = (localStorage.getItem('mindcraft_theme') as 'dark' | 'light') || 'dark';
    setTheme(savedTheme);
    document.documentElement.setAttribute('data-theme', savedTheme);

    try {
      const storedPacks = localStorage.getItem('mindcraft_saved_packs');
      if (storedPacks) {
        setSavedSessions(JSON.parse(storedPacks));
      }
    } catch (e) {
      console.error('Failed to load saved packs', e);
    }
  }, []);

  const toggleTheme = () => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(nextTheme);
    document.documentElement.setAttribute('data-theme', nextTheme);
    localStorage.setItem('mindcraft_theme', nextTheme);
  };

  const handleGenerate = async () => {
    await generateStudyMaterial();
  };

  useEffect(() => {
    if (status === 'success' && material) {
      setCurrentView('overview');
    }
  }, [status, material]);

  const handleSaveSession = () => {
    if (!material) return;
    const newSession = {
      id: `pack-${Date.now()}`,
      title: material.title,
      material,
    };
    const updated = [newSession, ...savedSessions.filter((s) => s.title !== material.title)].slice(0, 15);
    setSavedSessions(updated);
    localStorage.setItem('mindcraft_saved_packs', JSON.stringify(updated));
    setSessionSavedNotice(true);
    setTimeout(() => setSessionSavedNotice(false), 2500);
  };

  const handleLoadSavedSession = (savedMat: StudyMaterial, targetView: DashboardView = 'overview') => {
    setMaterial(savedMat);
    setCurrentView(targetView);
  };

  const handleDeleteSession = (id: string) => {
    const updated = savedSessions.filter((s) => s.id !== id);
    setSavedSessions(updated);
    localStorage.setItem('mindcraft_saved_packs', JSON.stringify(updated));
  };

  const handleDemoLoad = () => {
    loadSampleData();
    setCurrentView('overview');
  };

  return (
    <div className="min-h-screen flex flex-col transition-colors duration-300">
      {/* NAVBAR WITH LOGO REDIRECT & DASHBOARD SWITCHES */}
      <Navbar
        currentView={currentView}
        onNavigate={setCurrentView}
        hasActiveMaterial={!!material}
        activeTitle={material?.title}
        theme={theme}
        onToggleTheme={toggleTheme}
        onLoadSample={handleDemoLoad}
        savedCount={savedSessions.length}
      />

      {/* MAIN CONTENT AREA */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-3 sm:px-8 py-4 sm:py-8 space-y-6 sm:space-y-8">
        {/* VIEW 1: LANDING & GENERATOR HUB */}
        {currentView === 'landing' && (
          <div className="space-y-6 sm:space-y-8">
            <LandingHub
              promptInput={promptInput}
              onPromptChange={setPromptInput}
              onGenerate={handleGenerate}
              onLoadSample={handleDemoLoad}
              isLoading={status === 'loading'}
              presetTopics={PRESET_TOPICS}
            />

            {/* Error Banner on Landing if generation failed */}
            {status === 'error' && error && (
              <ErrorBanner
                error={error}
                code={errorCode}
                rawOutput={rawOutput}
                onRetry={retryLastPrompt}
                onLoadSample={handleDemoLoad}
              />
            )}
          </div>
        )}

        {/* LOADING SKELETON STATE */}
        {status === 'loading' && (
          <div className="theme-panel rounded-3xl p-6 sm:p-8 space-y-6 max-w-3xl mx-auto border animate-pulse my-4 sm:my-8">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-indigo-500/20 animate-shimmer" />
              <div className="space-y-2 flex-1">
                <div className="h-5 bg-slate-400/20 rounded-lg w-1/3 animate-shimmer" />
                <div className="h-3 bg-slate-400/20 rounded-lg w-1/2 animate-shimmer" />
              </div>
            </div>

            <div className="space-y-3 pt-4">
              <div className="h-4 bg-slate-400/20 rounded-lg w-full animate-shimmer" />
              <div className="h-4 bg-slate-400/20 rounded-lg w-5/6 animate-shimmer" />
              <div className="h-4 bg-slate-400/20 rounded-lg w-4/6 animate-shimmer" />
            </div>

            <div className="text-center py-6 space-y-2">
              <Sparkles className="w-8 h-8 text-indigo-500 mx-auto animate-spin" />
              <p className="text-sm font-bold theme-text-primary">
                Processing Notes into Interactive Flashcards &amp; Quiz...
              </p>
              <p className="text-xs theme-text-muted">
                Parsing structured JSON schema, validating cards, and building question options.
              </p>
            </div>
          </div>
        )}

        {/* ACTIVE STUDY MATERIAL WORKSPACE (OVERVIEW, FLASHCARDS, QUIZ) */}
        {material && status !== 'loading' && currentView !== 'landing' && currentView !== 'library' && (
          <div className="space-y-4 sm:space-y-6">
            {/* MOBILE & DESKTOP ACTIVE SET TOOLBAR */}
            <div className="theme-panel rounded-2xl p-3 sm:p-4 border flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 shadow-md">
              <div className="flex items-center gap-2 overflow-hidden">
                <span className="text-[10px] sm:text-xs font-black uppercase tracking-wider px-2.5 py-1 rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20 whitespace-nowrap shrink-0">
                  ACTIVE SET
                </span>
                <h2 className="text-xs sm:text-base font-extrabold theme-text-primary truncate">
                  {material.title}
                </h2>
              </div>

              {/* Pack Utility Actions */}
              <div className="grid grid-cols-2 sm:flex items-center gap-2 shrink-0">
                <button
                  onClick={handleSaveSession}
                  className="px-3 py-2 rounded-xl bg-indigo-600/10 text-indigo-600 dark:text-indigo-300 border border-indigo-500/30 text-xs font-bold flex items-center justify-center gap-1.5 hover:bg-indigo-600/20 transition cursor-pointer active:scale-95"
                >
                  {sessionSavedNotice ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-500" /> Saved!
                    </>
                  ) : (
                    <>
                      <BookmarkPlus className="w-3.5 h-3.5 text-indigo-500" /> Save Pack
                    </>
                  )}
                </button>

                <button
                  onClick={() => setCurrentView('landing')}
                  className="px-3 py-2 rounded-xl theme-pill theme-text-primary text-xs font-bold flex items-center justify-center gap-1.5 border transition cursor-pointer active:scale-95"
                >
                  <Plus className="w-3.5 h-3.5" /> New Set
                </button>
              </div>
            </div>

            {/* REFINEMENT LOOP CONTROL BAR */}
            <RefinementBar
              value={refinementInput}
              onChange={setRefinementInput}
              onRefine={() => refineStudyMaterial()}
              isLoading={isRefining}
            />

            {/* VIEW CONTENTS */}
            <div className="pt-2">
              {currentView === 'overview' && (
                <StudyOverview material={material} onNavigateView={setCurrentView} />
              )}

              {currentView === 'flashcards' && <FlashcardDeck cards={material.flashcards} />}

              {currentView === 'quiz' && <QuizRunner questions={material.quiz} />}
            </div>
          </div>
        )}

        {/* VIEW 5: SAVED LIBRARY DASHBOARD */}
        {currentView === 'library' && (
          <SavedPacksDashboard
            sessions={savedSessions}
            onLoadSession={handleLoadSavedSession}
            onDeleteSession={handleDeleteSession}
            onNavigateLanding={() => setCurrentView('landing')}
          />
        )}
      </main>
    </div>
  );
}
