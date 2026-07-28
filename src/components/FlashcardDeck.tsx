'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Flashcard } from '@/lib/schemas';
import {
  RotateCw,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  HelpCircle,
  Sparkles,
  Bookmark,
  BookmarkCheck,
  Filter,
} from 'lucide-react';

interface FlashcardDeckProps {
  cards: Flashcard[];
}

export const FlashcardDeck: React.FC<FlashcardDeckProps> = ({ cards }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [masteredIds, setMasteredIds] = useState<Set<string>>(new Set());
  const [needsReviewIds, setNeedsReviewIds] = useState<Set<string>>(new Set());
  const [filterMode, setFilterMode] = useState<'all' | 'needsReview'>('all');

  // Touch swipe refs for mobile gestures
  const touchStartXRef = useRef<number | null>(null);
  const touchEndXRef = useRef<number | null>(null);

  const activeCards = cards.filter((card) => {
    if (filterMode === 'needsReview') {
      return needsReviewIds.has(card.id);
    }
    return true;
  });

  const safeIndex = activeCards.length > 0 ? Math.min(currentIndex, activeCards.length - 1) : 0;
  const currentCard = activeCards[safeIndex];

  useEffect(() => {
    setIsFlipped(false);
    setShowHint(false);
  }, [safeIndex, filterMode]);

  const handleNext = useCallback(() => {
    if (activeCards.length === 0) return;
    setCurrentIndex((prev) => (prev + 1) % activeCards.length);
  }, [activeCards.length]);

  const handlePrev = useCallback(() => {
    if (activeCards.length === 0) return;
    setCurrentIndex((prev) => (prev - 1 + activeCards.length) % activeCards.length);
  }, [activeCards.length]);

  const toggleFlip = useCallback(() => {
    setIsFlipped((prev) => !prev);
  }, []);

  // Mobile Touch Swipe Handlers
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartXRef.current = e.targetTouches[0].clientX;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    touchEndXRef.current = e.targetTouches[0].clientX;
  };

  const handleTouchEnd = () => {
    if (!touchStartXRef.current || !touchEndXRef.current) return;
    const distance = touchStartXRef.current - touchEndXRef.current;
    const isLeftSwipe = distance > 45;
    const isRightSwipe = distance < -45;

    if (isLeftSwipe) {
      handleNext();
    } else if (isRightSwipe) {
      handlePrev();
    }

    touchStartXRef.current = null;
    touchEndXRef.current = null;
  };

  const toggleMastered = (id: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    setMasteredIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
        setNeedsReviewIds((rPrev) => {
          const rNext = new Set(rPrev);
          rNext.delete(id);
          return rNext;
        });
      }
      return next;
    });
  };

  const toggleNeedsReview = (id: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    setNeedsReviewIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
        setMasteredIds((mPrev) => {
          const mNext = new Set(mPrev);
          mNext.delete(id);
          return mNext;
        });
      }
      return next;
    });
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement)?.tagName)) return;

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handlePrev();
      } else if (e.key === ' ' || e.key === 'ArrowUp' || e.key === 'ArrowDown') {
        e.preventDefault();
        toggleFlip();
      } else if (e.key.toLowerCase() === 'm' && currentCard) {
        toggleMastered(currentCard.id);
      } else if (e.key.toLowerCase() === 'r' && currentCard) {
        toggleNeedsReview(currentCard.id);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleNext, handlePrev, toggleFlip, currentCard]);

  if (cards.length === 0) {
    return (
      <div className="text-center py-12 theme-text-muted">
        No flashcards available in this study pack.
      </div>
    );
  }

  if (activeCards.length === 0 && filterMode === 'needsReview') {
    return (
      <div className="theme-panel rounded-3xl p-8 text-center space-y-4 max-w-lg mx-auto border animate-scaleUp">
        <Sparkles className="w-12 h-12 text-indigo-500 mx-auto animate-bounce" />
        <h3 className="text-xl font-bold theme-text-primary">No Cards Marked for Review!</h3>
        <p className="theme-text-muted text-sm leading-relaxed">
          You have mastered all cards in this category or haven&apos;t marked any cards for review yet.
        </p>
        <button
          onClick={() => setFilterMode('all')}
          className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition shadow-md cursor-pointer active:scale-95"
        >
          View All {cards.length} Cards
        </button>
      </div>
    );
  }

  const isMastered = currentCard ? masteredIds.has(currentCard.id) : false;
  const isReviewNeeded = currentCard ? needsReviewIds.has(currentCard.id) : false;

  return (
    <div className="space-y-6 max-w-2xl mx-auto animate-fadeIn">
      {/* Controls & Filter Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-1 text-xs sm:text-sm theme-text-secondary">
        <div className="flex items-center gap-2">
          <span className="font-bold theme-text-primary">
            Card {safeIndex + 1} of {activeCards.length}
          </span>
          <span className="theme-text-muted">•</span>
          <span className="text-emerald-600 dark:text-emerald-400 font-bold">{masteredIds.size} Mastered</span>
          <span className="theme-text-muted">•</span>
          <span className="text-amber-600 dark:text-amber-400 font-bold">{needsReviewIds.size} Needs Review</span>
        </div>

        {/* Filter Toggle Buttons */}
        <div className="flex items-center gap-1 theme-panel p-1 rounded-xl border">
          <button
            onClick={() => setFilterMode('all')}
            className={`px-3 py-1 rounded-lg transition text-xs font-bold cursor-pointer active:scale-95 ${
              filterMode === 'all'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'theme-text-muted hover:theme-text-primary'
            }`}
          >
            All ({cards.length})
          </button>
          <button
            onClick={() => setFilterMode('needsReview')}
            className={`px-3 py-1 rounded-lg transition text-xs font-bold flex items-center gap-1 cursor-pointer active:scale-95 ${
              filterMode === 'needsReview'
                ? 'bg-amber-600 text-white shadow-sm'
                : 'theme-text-muted hover:theme-text-primary'
            }`}
          >
            <Filter className="w-3 h-3" />
            Needs Review ({needsReviewIds.size})
          </button>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="w-full theme-pill h-2 rounded-full overflow-hidden border">
        <div
          className="bg-gradient-to-r from-indigo-500 via-purple-500 to-indigo-500 h-full transition-all duration-300"
          style={{ width: `${((safeIndex + 1) / activeCards.length) * 100}%` }}
        />
      </div>

      {/* 3D Flip Flashcard Container with Mobile Touch Swipe */}
      <div
        onClick={toggleFlip}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        className="perspective-1000 w-full min-h-[300px] sm:min-h-[360px] cursor-pointer group select-none touch-pan-y"
      >
        <div
          className={`preserve-3d relative w-full h-full min-h-[300px] sm:min-h-[360px] rounded-3xl shadow-2xl transition-all duration-500 ${
            isFlipped ? 'rotate-y-180' : ''
          }`}
        >
          {/* FRONT SIDE */}
          <div className="backface-hidden absolute inset-0 p-5 sm:p-8 flex flex-col justify-between theme-card-front rounded-3xl border shadow-xl">
            <div className="flex items-start justify-between gap-2">
              <span className="text-[11px] sm:text-xs uppercase font-bold tracking-wider px-2.5 sm:px-3 py-1 rounded-full bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20">
                Front • Concept
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={(e) => toggleMastered(currentCard.id, e)}
                  title="Mark as Mastered (M)"
                  className={`p-2 rounded-xl transition active:scale-90 ${
                    isMastered
                      ? 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30'
                      : 'theme-text-muted hover:text-emerald-500 hover:bg-emerald-500/10'
                  }`}
                >
                  <CheckCircle2 className="w-5 h-5" />
                </button>
                <button
                  onClick={(e) => toggleNeedsReview(currentCard.id, e)}
                  title="Mark for Review (R)"
                  className={`p-2 rounded-xl transition active:scale-90 ${
                    isReviewNeeded
                      ? 'bg-amber-500/20 text-amber-600 dark:text-amber-400 border border-amber-500/30'
                      : 'theme-text-muted hover:text-amber-500 hover:bg-amber-500/10'
                  }`}
                >
                  {isReviewNeeded ? (
                    <BookmarkCheck className="w-5 h-5" />
                  ) : (
                    <Bookmark className="w-5 h-5" />
                  )}
                </button>
              </div>
            </div>

            {/* Front Question Content */}
            <div className="my-auto text-center space-y-3 py-4">
              <h3 className="text-lg sm:text-2xl font-black theme-text-primary leading-snug">
                {currentCard.front}
              </h3>

              {/* Tags */}
              {currentCard.tags && currentCard.tags.length > 0 && (
                <div className="flex flex-wrap justify-center gap-1.5 pt-1">
                  {currentCard.tags.map((tag, tIdx) => (
                    <span
                      key={tIdx}
                      className="text-[10px] sm:text-[11px] px-2.5 py-0.5 rounded-lg theme-pill font-semibold border"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Hint & Flip Footer */}
            <div className="flex items-center justify-between text-xs theme-text-muted pt-3 border-t border-slate-200 dark:border-slate-800">
              {currentCard.hint ? (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowHint((prev) => !prev);
                  }}
                  className="flex items-center gap-1 text-amber-600 dark:text-amber-400 font-bold transition"
                >
                  <HelpCircle className="w-3.5 h-3.5" />
                  {showHint ? 'Hide Hint' : 'Show Hint'}
                </button>
              ) : (
                <span />
              )}

              <span className="flex items-center gap-1 text-indigo-600 dark:text-indigo-400 font-bold group-hover:underline">
                <RotateCw className="w-3.5 h-3.5" />
                Tap or Space to flip
              </span>
            </div>

            {/* Hint Box popup */}
            {showHint && currentCard.hint && (
              <div className="mt-2 p-3 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-700 dark:text-amber-300 text-xs font-medium animate-fadeIn">
                💡 <strong>Hint:</strong> {currentCard.hint}
              </div>
            )}
          </div>

          {/* BACK SIDE */}
          <div className="backface-hidden rotate-y-180 absolute inset-0 p-5 sm:p-8 flex flex-col justify-between theme-card-back rounded-3xl border shadow-xl">
            <div className="flex items-start justify-between gap-2">
              <span className="text-[11px] sm:text-xs uppercase font-bold tracking-wider px-3 py-1 rounded-full bg-purple-500/20 text-purple-700 dark:text-purple-300 border border-purple-500/30">
                Back • Explanation
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={(e) => toggleMastered(currentCard.id, e)}
                  className={`p-2 rounded-xl transition active:scale-90 ${
                    isMastered ? 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-400' : 'theme-text-muted'
                  }`}
                >
                  <CheckCircle2 className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Back Answer Content */}
            <div className="my-auto text-center py-4">
              <p className="text-base sm:text-lg theme-text-primary leading-relaxed font-bold">
                {currentCard.back}
              </p>
            </div>

            <div className="flex items-center justify-center text-xs text-purple-700 dark:text-purple-300 font-bold pt-3 border-t border-purple-500/30">
              <span className="flex items-center gap-1">
                <RotateCw className="w-3.5 h-3.5" />
                Tap to flip back
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Footer Navigation Buttons */}
      <div className="flex items-center justify-between gap-4 pt-2">
        <button
          onClick={handlePrev}
          className="flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-xl theme-panel theme-text-primary text-xs font-bold border transition shadow-sm cursor-pointer active:scale-95"
        >
          <ChevronLeft className="w-4 h-4" />
          Previous
        </button>

        <div className="text-xs theme-text-muted hidden sm:block font-semibold">
          Swipe left/right on mobile or use <kbd className="px-1.5 py-0.5 theme-pill rounded border">←</kbd>{' '}
          <kbd className="px-1.5 py-0.5 theme-pill rounded border">→</kbd>
        </div>

        <button
          onClick={handleNext}
          className="flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition shadow-md cursor-pointer active:scale-95"
        >
          Next
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
