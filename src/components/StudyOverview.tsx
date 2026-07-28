'use client';

import React, { useState } from 'react';
import { StudyMaterial } from '@/lib/schemas';
import { DashboardView } from '@/components/Navbar';
import {
  BookOpen,
  HelpCircle,
  CheckSquare,
  Square,
  Sparkles,
  ArrowRight,
  Lightbulb,
  FileText,
} from 'lucide-react';

interface StudyOverviewProps {
  material: StudyMaterial;
  onNavigateView: (view: DashboardView) => void;
}

export const StudyOverview: React.FC<StudyOverviewProps> = ({ material, onNavigateView }) => {
  const [checkedTakeaways, setCheckedTakeaways] = useState<Record<number, boolean>>({});

  const toggleCheck = (index: number) => {
    setCheckedTakeaways((prev) => ({
      ...prev,
      [index]: !prev[index],
    }));
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Title & Summary Hero */}
      <div className="theme-panel rounded-3xl p-6 sm:p-8 space-y-4 shadow-xl border">
        <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 text-xs sm:text-sm font-bold uppercase tracking-wider">
          <Sparkles className="w-4 h-4" />
          Active Study Pack Overview
        </div>

        <h2 className="text-2xl sm:text-4xl font-black theme-text-primary leading-tight">
          {material.title}
        </h2>

        <p className="theme-text-secondary text-sm sm:text-base leading-relaxed font-medium">
          {material.summary}
        </p>

        {/* Quick Stats Badges */}
        <div className="flex flex-wrap items-center gap-3 pt-2">
          <div className="px-3.5 py-1.5 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-700 dark:text-indigo-300 text-xs font-bold flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-indigo-500" />
            {material.flashcards.length} Flashcards
          </div>
          <div className="px-3.5 py-1.5 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-700 dark:text-purple-300 text-xs font-bold flex items-center gap-2">
            <HelpCircle className="w-4 h-4 text-purple-500" />
            {material.quiz.length} Quiz Questions
          </div>
          <div className="px-3.5 py-1.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-700 dark:text-amber-300 text-xs font-bold flex items-center gap-2">
            <Lightbulb className="w-4 h-4 text-amber-500" />
            {material.keyTakeaways.length} Key Concepts
          </div>
        </div>
      </div>

      {/* Key Takeaways Interactive Checklist */}
      {material.keyTakeaways && material.keyTakeaways.length > 0 && (
        <div className="theme-panel rounded-3xl p-6 sm:p-8 space-y-4 border">
          <h3 className="text-lg font-bold theme-text-primary flex items-center gap-2">
            <FileText className="w-5 h-5 text-indigo-500" />
            Key Concept Checklist
          </h3>

          <div className="space-y-2.5">
            {material.keyTakeaways.map((takeaway, idx) => {
              const isChecked = checkedTakeaways[idx] || false;
              return (
                <div
                  key={idx}
                  onClick={() => toggleCheck(idx)}
                  className={`p-4 rounded-2xl border transition cursor-pointer flex items-start gap-3 text-sm font-medium ${
                    isChecked
                      ? 'bg-emerald-500/10 border-emerald-500/30 theme-text-muted line-through'
                      : 'theme-card-front hover:border-indigo-500/50'
                  }`}
                >
                  <button className="shrink-0 mt-0.5 text-indigo-500">
                    {isChecked ? (
                      <CheckSquare className="w-5 h-5 text-emerald-500" />
                    ) : (
                      <Square className="w-5 h-5 theme-text-muted" />
                    )}
                  </button>
                  <span className="leading-relaxed">{takeaway}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Navigation Action Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Flashcards Action Card */}
        <div
          onClick={() => onNavigateView('flashcards')}
          className="group theme-panel rounded-3xl p-6 border hover:border-indigo-500/60 transition cursor-pointer space-y-4 flex flex-col justify-between shadow-lg"
        >
          <div className="space-y-2">
            <div className="w-10 h-10 rounded-2xl bg-indigo-500/10 text-indigo-500 flex items-center justify-center">
              <BookOpen className="w-5 h-5" />
            </div>
            <h4 className="text-lg font-bold theme-text-primary group-hover:text-indigo-500 transition">
              Flashcard Deck Dashboard
            </h4>
            <p className="text-xs sm:text-sm theme-text-muted">
              Flip through {material.flashcards.length} cards with 3D perspective animation, mastery tracking, and review filtering.
            </p>
          </div>

          <div className="flex items-center text-xs font-bold text-indigo-500 group-hover:translate-x-1 transition-transform gap-1 pt-2">
            Open Flashcard Deck <ArrowRight className="w-4 h-4" />
          </div>
        </div>

        {/* Quiz Action Card */}
        <div
          onClick={() => onNavigateView('quiz')}
          className="group theme-panel rounded-3xl p-6 border hover:border-purple-500/60 transition cursor-pointer space-y-4 flex flex-col justify-between shadow-lg"
        >
          <div className="space-y-2">
            <div className="w-10 h-10 rounded-2xl bg-purple-500/10 text-purple-500 flex items-center justify-center">
              <HelpCircle className="w-5 h-5" />
            </div>
            <h4 className="text-lg font-bold theme-text-primary group-hover:text-purple-500 transition">
              Interactive Quiz Arena
            </h4>
            <p className="text-xs sm:text-sm theme-text-muted">
              Take {material.quiz.length} graded multiple-choice questions with instant explanations and wrong answer re-tests.
            </p>
          </div>

          <div className="flex items-center text-xs font-bold text-purple-500 group-hover:translate-x-1 transition-transform gap-1 pt-2">
            Launch Quiz Arena <ArrowRight className="w-4 h-4" />
          </div>
        </div>
      </div>
    </div>
  );
};
