'use client';

import React, { useState, useEffect } from 'react';
import { QuizQuestion } from '@/lib/schemas';
import confetti from 'canvas-confetti';
import {
  CheckCircle,
  XCircle,
  RotateCcw,
  Award,
  ChevronRight,
  HelpCircle,
  Sparkles,
  AlertTriangle,
} from 'lucide-react';

interface QuizRunnerProps {
  questions: QuizQuestion[];
}

export const QuizRunner: React.FC<QuizRunnerProps> = ({ questions }) => {
  const [activeQuestions, setActiveQuestions] = useState<QuizQuestion[]>(questions);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [submittedQuestions, setSubmittedQuestions] = useState<Record<number, boolean>>({});
  const [isFinished, setIsFinished] = useState(false);
  const [isReTesting, setIsReTesting] = useState(false);

  useEffect(() => {
    setActiveQuestions(questions);
    setCurrentIndex(0);
    setSelectedAnswers({});
    setSubmittedQuestions({});
    setIsFinished(false);
    setIsReTesting(false);
  }, [questions]);

  if (activeQuestions.length === 0) {
    return (
      <div className="text-center py-12 theme-text-muted">
        No quiz questions available in this study pack.
      </div>
    );
  }

  const currentQ = activeQuestions[currentIndex];
  const selectedOptionIndex = selectedAnswers[currentIndex];
  const isSubmitted = submittedQuestions[currentIndex] || false;

  const handleSelectOption = (optionIdx: number) => {
    if (isSubmitted) return;
    setSelectedAnswers((prev) => ({ ...prev, [currentIndex]: optionIdx }));
  };

  const handleSubmitAnswer = () => {
    if (selectedOptionIndex === undefined) return;
    setSubmittedQuestions((prev) => ({ ...prev, [currentIndex]: true }));
  };

  const handleNextQuestion = () => {
    if (currentIndex < activeQuestions.length - 1) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      setIsFinished(true);
      const score = calculateScore();
      if (score / activeQuestions.length >= 0.7) {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 },
        });
      }
    }
  };

  const calculateScore = () => {
    let score = 0;
    activeQuestions.forEach((q, idx) => {
      if (selectedAnswers[idx] === q.correctAnswerIndex) {
        score += 1;
      }
    });
    return score;
  };

  const handleRestartFullQuiz = () => {
    setActiveQuestions(questions);
    setCurrentIndex(0);
    setSelectedAnswers({});
    setSubmittedQuestions({});
    setIsFinished(false);
    setIsReTesting(false);
  };

  const handleReTestWrongAnswers = () => {
    const wrongQuestions = activeQuestions.filter((q, idx) => {
      return selectedAnswers[idx] !== q.correctAnswerIndex;
    });

    if (wrongQuestions.length > 0) {
      setActiveQuestions(wrongQuestions);
      setCurrentIndex(0);
      setSelectedAnswers({});
      setSubmittedQuestions({});
      setIsFinished(false);
      setIsReTesting(true);
    }
  };

  // QUIZ SCORE SUMMARY SCREEN
  if (isFinished) {
    const score = calculateScore();
    const total = activeQuestions.length;
    const percentage = Math.round((score / total) * 100);
    const wrongCount = total - score;

    return (
      <div className="theme-panel rounded-3xl p-6 sm:p-10 max-w-xl mx-auto text-center space-y-6 shadow-2xl border animate-scaleUp">
        <div className="inline-flex p-4 rounded-full bg-gradient-to-br from-indigo-500/20 to-purple-500/20 border border-indigo-500/30 text-indigo-500">
          <Award className="w-12 h-12 animate-bounce" />
        </div>

        <div className="space-y-2">
          <h3 className="text-2xl sm:text-3xl font-extrabold theme-text-primary">
            {isReTesting ? 'Re-Test Completed!' : 'Quiz Completed!'}
          </h3>
          <p className="theme-text-muted text-sm leading-relaxed">
            {percentage >= 80
              ? 'Outstanding performance! You have mastered this concept.'
              : percentage >= 50
              ? 'Good effort! Review the wrong answers to strengthen your knowledge.'
              : 'Keep practicing! Re-testing wrong answers will solidify your learning.'}
          </p>
        </div>

        {/* Score Ring / Pill */}
        <div className="py-2">
          <div className="inline-flex flex-col items-center justify-center p-6 sm:p-8 rounded-3xl theme-pill border shadow-inner">
            <span className="text-4xl sm:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-indigo-500 to-purple-500">
              {percentage}%
            </span>
            <span className="text-xs theme-text-muted mt-1 font-bold">
              {score} out of {total} Correct
            </span>
          </div>
        </div>

        {/* Breakdown details */}
        <div className="grid grid-cols-2 gap-3 sm:gap-4 text-xs sm:text-sm">
          <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-800 dark:text-emerald-300 font-black">
            <span className="font-extrabold text-xl block">{score}</span>
            Correct Answers
          </div>
          <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-800 dark:text-rose-300 font-black">
            <span className="font-extrabold text-xl block">{wrongCount}</span>
            Needs Review
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          {wrongCount > 0 && (
            <button
              onClick={handleReTestWrongAnswers}
              className="w-full sm:w-auto px-5 py-3 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-md transition cursor-pointer active:scale-95"
            >
              <RotateCcw className="w-4 h-4" />
              Re-Test {wrongCount} Wrong {wrongCount === 1 ? 'Answer' : 'Answers'}
            </button>
          )}

          <button
            onClick={handleRestartFullQuiz}
            className="w-full sm:w-auto px-5 py-3 rounded-xl theme-pill theme-text-primary border font-bold text-xs flex items-center justify-center gap-2 transition cursor-pointer active:scale-95"
          >
            <RotateCcw className="w-4 h-4" />
            Restart Full Quiz
          </button>
        </div>
      </div>
    );
  }

  // ACTIVE QUESTION SCREEN
  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fadeIn">
      {/* Header Info & Progress */}
      <div className="flex items-center justify-between text-xs sm:text-sm theme-text-secondary">
        <span className="font-extrabold text-indigo-600 dark:text-indigo-400">
          Question {currentIndex + 1} of {activeQuestions.length}
        </span>
        {isReTesting && (
          <span className="px-3 py-1 rounded-full bg-amber-500/20 text-amber-800 dark:text-amber-300 border border-amber-500/30 font-bold text-xs flex items-center gap-1">
            <AlertTriangle className="w-3.5 h-3.5" /> Re-Testing Mistakes
          </span>
        )}
      </div>

      {/* Progress Bar */}
      <div className="w-full theme-pill h-2 rounded-full overflow-hidden border">
        <div
          className="bg-gradient-to-r from-indigo-500 via-purple-500 to-indigo-500 h-full transition-all duration-300"
          style={{ width: `${((currentIndex + 1) / activeQuestions.length) * 100}%` }}
        />
      </div>

      {/* Question Box */}
      <div className="theme-panel rounded-3xl p-5 sm:p-8 space-y-6 shadow-xl border">
        <h3 className="text-lg sm:text-2xl font-black theme-text-primary leading-snug">
          {currentQ.question}
        </h3>

        {/* Options List */}
        <div className="space-y-3">
          {currentQ.options.map((option, oIdx) => {
            const isSelected = selectedOptionIndex === oIdx;
            const isCorrect = oIdx === currentQ.correctAnswerIndex;

            let optionStyle = 'bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 hover:border-indigo-500';
            let badgeStyle = 'bg-slate-200 dark:bg-slate-800 text-slate-900 dark:text-slate-100';

            if (isSubmitted) {
              if (isCorrect) {
                // Correct option - Vibrant green background with deep black/emerald text
                optionStyle = 'bg-emerald-100 dark:bg-emerald-950/80 border-2 border-emerald-600 dark:border-emerald-500 text-emerald-950 dark:text-emerald-100 font-extrabold shadow-sm';
                badgeStyle = 'bg-emerald-600 text-white font-black';
              } else if (isSelected && !isCorrect) {
                // Selected wrong option - High-contrast rose background with dark red text
                optionStyle = 'bg-rose-100 dark:bg-rose-950/80 border-2 border-rose-600 dark:border-rose-500 text-rose-950 dark:text-rose-100 font-extrabold shadow-sm';
                badgeStyle = 'bg-rose-600 text-white font-black';
              } else {
                // Unselected options after submission - Legible slate text
                optionStyle = 'bg-slate-100/60 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-400 font-semibold opacity-75';
                badgeStyle = 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400';
              }
            } else if (isSelected) {
              // Selected before submit
              optionStyle = 'bg-indigo-100 dark:bg-indigo-950/80 border-2 border-indigo-600 dark:border-indigo-500 text-indigo-950 dark:text-indigo-100 font-extrabold shadow-sm';
              badgeStyle = 'bg-indigo-600 text-white font-black';
            }

            return (
              <button
                key={oIdx}
                disabled={isSubmitted}
                onClick={() => handleSelectOption(oIdx)}
                className={`w-full text-left p-4 rounded-2xl transition-all flex items-start justify-between gap-3 text-sm sm:text-base cursor-pointer active:scale-98 ${optionStyle}`}
              >
                <div className="flex items-start gap-3">
                  <span className={`inline-flex items-center justify-center w-6 h-6 rounded-full text-xs shrink-0 mt-0.5 border ${badgeStyle}`}>
                    {String.fromCharCode(65 + oIdx)}
                  </span>
                  <span className="leading-relaxed font-bold">{option}</span>
                </div>

                {isSubmitted && (
                  <div className="shrink-0 mt-0.5">
                    {isCorrect ? (
                      <CheckCircle className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                    ) : isSelected ? (
                      <XCircle className="w-5 h-5 text-rose-600 dark:text-rose-400" />
                    ) : null}
                  </div>
                )}
              </button>
            );
          })}
        </div>

        {/* High-Contrast Explanation Box after submitting */}
        {isSubmitted && (
          <div className="p-5 rounded-2xl bg-indigo-50/90 dark:bg-indigo-950/60 border-2 border-indigo-300 dark:border-indigo-800 space-y-2 text-xs sm:text-sm animate-fadeIn shadow-sm">
            <div className="flex items-center gap-1.5 text-indigo-900 dark:text-indigo-300 font-black text-sm">
              <HelpCircle className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              Explanation
            </div>
            <p className="text-slate-900 dark:text-slate-100 leading-relaxed font-semibold">{currentQ.explanation}</p>
          </div>
        )}

        {/* Footer Actions */}
        <div className="flex items-center justify-end gap-3 pt-2">
          {!isSubmitted ? (
            <button
              onClick={handleSubmitAnswer}
              disabled={selectedOptionIndex === undefined}
              className={`px-6 py-3 rounded-xl text-xs font-bold transition active:scale-95 ${
                selectedOptionIndex !== undefined
                  ? 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-md cursor-pointer'
                  : 'theme-pill theme-text-muted cursor-not-allowed border'
              }`}
            >
              Submit Answer
            </button>
          ) : (
            <button
              onClick={handleNextQuestion}
              className="px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-extrabold flex items-center gap-2 shadow-md transition cursor-pointer active:scale-95"
            >
              {currentIndex < activeQuestions.length - 1 ? (
                <>
                  Next Question <ChevronRight className="w-4 h-4" />
                </>
              ) : (
                <>
                  View Quiz Results <Sparkles className="w-4 h-4" />
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
