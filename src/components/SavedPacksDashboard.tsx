'use client';

import React, { useState } from 'react';
import { StudyMaterial } from '@/lib/schemas';
import { DashboardView } from '@/components/Navbar';
import {
  FolderHeart,
  BookOpen,
  HelpCircle,
  Trash2,
  ArrowRight,
  Search,
  Plus,
} from 'lucide-react';

interface SavedSession {
  id: string;
  title: string;
  material: StudyMaterial;
}

interface SavedPacksDashboardProps {
  sessions: SavedSession[];
  onLoadSession: (mat: StudyMaterial, targetView: DashboardView) => void;
  onDeleteSession: (id: string) => void;
  onNavigateLanding: () => void;
}

export const SavedPacksDashboard: React.FC<SavedPacksDashboardProps> = ({
  sessions,
  onLoadSession,
  onDeleteSession,
  onNavigateLanding,
}) => {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredSessions = sessions.filter((s) => {
    const term = searchTerm.toLowerCase();
    return (
      s.title.toLowerCase().includes(term) ||
      s.material.summary.toLowerCase().includes(term)
    );
  });

  if (sessions.length === 0) {
    return (
      <div className="theme-panel rounded-3xl p-10 text-center space-y-6 max-w-xl mx-auto border shadow-xl">
        <div className="w-16 h-16 rounded-full bg-indigo-500/10 text-indigo-500 mx-auto flex items-center justify-center">
          <FolderHeart className="w-8 h-8" />
        </div>

        <div className="space-y-2">
          <h3 className="text-2xl font-bold theme-text-primary">No Saved Study Packs Yet</h3>
          <p className="theme-text-muted text-sm leading-relaxed">
            Generate a study pack from your notes, then click <strong>&quot;Save Pack&quot;</strong> in the toolbar to save it to your local library.
          </p>
        </div>

        <button
          onClick={onNavigateLanding}
          className="px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-bold inline-flex items-center gap-2 transition shadow-md cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Create First Study Pack
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      {/* HEADER & SEARCH BAR */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-extrabold theme-text-primary flex items-center gap-2">
            <FolderHeart className="w-7 h-7 text-indigo-500" />
            Saved Study Library
          </h2>
          <p className="text-xs sm:text-sm theme-text-muted font-medium">
            Manage and re-open your saved interactive study packs ({sessions.length} saved)
          </p>
        </div>

        {/* High-Contrast Theme Search Input */}
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 theme-text-muted absolute left-3.5 top-3" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search study packs..."
            className="w-full theme-input rounded-xl pl-10 pr-4 py-2.5 text-xs font-semibold placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-indigo-500 border transition shadow-inner"
          />
        </div>
      </div>

      {/* PACKS GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredSessions.map((session) => (
          <div
            key={session.id}
            className="theme-panel rounded-3xl p-6 border hover:border-indigo-500/60 transition-all space-y-4 flex flex-col justify-between shadow-lg"
          >
            <div className="space-y-2">
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-lg font-bold theme-text-primary leading-snug line-clamp-2">
                  {session.title}
                </h3>
                <button
                  onClick={() => onDeleteSession(session.id)}
                  title="Delete Study Pack"
                  className="p-1.5 rounded-lg theme-text-muted hover:text-rose-500 transition cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <p className="text-xs theme-text-muted line-clamp-3 leading-relaxed font-medium">
                {session.material.summary}
              </p>
            </div>

            <div className="space-y-4 pt-2 border-t border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-3 text-xs theme-text-secondary font-bold">
                <span className="flex items-center gap-1">
                  <BookOpen className="w-3.5 h-3.5 text-indigo-500" />
                  {session.material.flashcards.length} Cards
                </span>
                <span>•</span>
                <span className="flex items-center gap-1">
                  <HelpCircle className="w-3.5 h-3.5 text-purple-500" />
                  {session.material.quiz.length} Questions
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => onLoadSession(session.material, 'flashcards')}
                  className="flex-1 px-3 py-2 rounded-xl bg-indigo-600/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/30 text-xs font-bold hover:bg-indigo-600/20 transition flex items-center justify-center gap-1 cursor-pointer"
                >
                  Flashcards <ArrowRight className="w-3 h-3" />
                </button>
                <button
                  onClick={() => onLoadSession(session.material, 'quiz')}
                  className="flex-1 px-3 py-2 rounded-xl bg-purple-600/10 text-purple-600 dark:text-purple-400 border border-purple-500/30 text-xs font-bold hover:bg-purple-600/20 transition flex items-center justify-center gap-1 cursor-pointer"
                >
                  Quiz Arena <ArrowRight className="w-3 h-3" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
