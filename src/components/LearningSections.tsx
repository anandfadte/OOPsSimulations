import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  HelpCircle,
  Table2,
  Trophy,
  XCircle,
} from 'lucide-react';
import {
  COMMON_MISTAKES,
  COMPARISON_ROWS,
  QUIZ_QUESTIONS,
} from '../examples/educationalData';
import { useSimulationStore } from '../store/simulationStore';

export const LearningSections: React.FC = () => {
  const { selectedType, selectType } = useSimulationStore();
  const [answers, setAnswers] = useState<Record<string, number>>({});

  const answeredCount = Object.keys(answers).length;
  const correctCount = QUIZ_QUESTIONS.filter(
    (q) => answers[q.id] === q.correctIndex
  ).length;
  const allCorrect =
    answeredCount === QUIZ_QUESTIONS.length &&
    correctCount === QUIZ_QUESTIONS.length;

  return (
    <section
      aria-label="Comparison, common mistakes, and quiz"
      className="mt-8 space-y-6"
    >
      {/* 1. Compare Inheritance Types */}
      <div className="rounded-2xl border border-indigo-200/80 dark:border-slate-700/80 bg-white/95 dark:bg-slate-900/90 p-5 shadow-sm">
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-xl bg-indigo-100 dark:bg-indigo-900/60 text-indigo-600 dark:text-indigo-300">
              <Table2 className="w-5 h-5" />
            </span>
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-slate-100">
              Compare the Five Types of Inheritance
            </h2>
          </div>
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            Click any row to load its simulation
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="border-b-2 border-indigo-100 dark:border-slate-700 text-slate-600 dark:text-slate-300">
                <th className="py-2.5 pr-3 font-extrabold">Type</th>
                <th className="py-2.5 pr-3 font-extrabold">Structure</th>
                <th className="py-2.5 pr-3 font-extrabold">Parents / Child</th>
                <th className="py-2.5 pr-3 font-extrabold">Lookup / MRO</th>
                <th className="py-2.5 pr-3 font-extrabold">Python Syntax</th>
                <th className="py-2.5 font-extrabold">Best Use Case</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {COMPARISON_ROWS.map((row) => {
                const isSelected = selectedType === row.type;
                return (
                  <tr
                    key={row.type}
                    onClick={() => selectType(row.type)}
                    className={`cursor-pointer transition-colors ${
                      isSelected
                        ? 'bg-indigo-50/90 dark:bg-indigo-950/50'
                        : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
                    }`}
                  >
                    <td className="py-3 pr-3 font-extrabold text-indigo-700 dark:text-indigo-300">
                      {row.label}
                    </td>
                    <td className="py-3 pr-3 font-medium text-slate-800 dark:text-slate-200">
                      {row.shape}
                    </td>
                    <td className="py-3 pr-3 text-slate-700 dark:text-slate-300">
                      {row.parentsPerChild}
                    </td>
                    <td className="py-3 pr-3 text-slate-700 dark:text-slate-300">
                      {row.mroComplexity}
                    </td>
                    <td className="py-3 pr-3 font-mono text-xs text-fuchsia-700 dark:text-fuchsia-300">
                      {row.pythonSyntax}
                    </td>
                    <td className="py-3 text-slate-700 dark:text-slate-300">
                      {row.whenToUse}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. Common Mistakes + 3. Knowledge-Check Quiz */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Common Mistakes */}
        <div className="rounded-2xl border border-amber-200/80 dark:border-slate-700/80 bg-white/95 dark:bg-slate-900/90 p-5 shadow-sm">
          <div className="flex items-center gap-2 mb-3">
            <span className="p-1.5 rounded-xl bg-amber-100 dark:bg-amber-900/60 text-amber-600 dark:text-amber-300">
              <AlertTriangle className="w-5 h-5" />
            </span>
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-slate-100">
              Common Student Mistakes
            </h2>
          </div>
          <div className="space-y-3">
            {COMMON_MISTAKES.map((item) => (
              <div
                key={item.id}
                className="rounded-xl border border-slate-200 dark:border-slate-700/80 p-3.5 bg-slate-50/70 dark:bg-slate-800/40 text-xs hover:border-indigo-300 dark:hover:border-indigo-700 transition"
              >
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="font-extrabold text-slate-900 dark:text-slate-100 text-sm">
                    {item.title}
                  </span>
                  <button
                    type="button"
                    onClick={() => selectType(item.relatedType)}
                    className="px-2.5 py-0.5 rounded-full bg-gradient-to-r from-indigo-600 to-blue-600 text-white font-bold capitalize shrink-0 active:scale-95 transition"
                  >
                    Try {item.relatedType}
                  </button>
                </div>
                <p className="text-rose-700 dark:text-rose-300 mb-1">
                  <strong>Myth:</strong> {item.misconception}
                </p>
                <p className="text-emerald-800 dark:text-emerald-300">
                  <strong>Reality:</strong> {item.reality}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Knowledge-Check Quiz */}
        <div className="rounded-2xl border border-teal-200/80 dark:border-slate-700/80 bg-white/95 dark:bg-slate-900/90 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <span className="p-1.5 rounded-xl bg-teal-100 dark:bg-teal-900/60 text-teal-600 dark:text-teal-300">
                <HelpCircle className="w-5 h-5" />
              </span>
              <h2 className="text-lg font-extrabold text-slate-900 dark:text-slate-100">
                Knowledge-Check Quiz
              </h2>
            </div>
            <span
              className={`inline-flex items-center gap-1 text-xs font-extrabold px-3 py-1 rounded-full shadow-sm ${
                allCorrect
                  ? 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white animate-badge-in'
                  : 'bg-teal-100 text-teal-800 dark:bg-teal-900/60 dark:text-teal-200'
              }`}
            >
              {allCorrect && <Trophy className="w-3.5 h-3.5" />}
              Score: {correctCount} / {QUIZ_QUESTIONS.length}
            </span>
          </div>

          <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden mb-4">
            <div
              className="h-full rounded-full bg-gradient-to-r from-teal-500 to-emerald-500 transition-all duration-300"
              style={{
                width: `${(answeredCount / QUIZ_QUESTIONS.length) * 100}%`,
              }}
            />
          </div>

          <div className="space-y-4">
            {QUIZ_QUESTIONS.map((q, qIdx) => {
              const selected = answers[q.id];
              const hasAnswered = selected !== undefined;
              const isCorrect = selected === q.correctIndex;

              return (
                <div
                  key={q.id}
                  className="rounded-xl border border-slate-200 dark:border-slate-700/80 p-3.5 text-xs space-y-2 bg-slate-50/40 dark:bg-slate-800/30"
                >
                  <div className="font-extrabold text-sm text-slate-900 dark:text-slate-100">
                    {qIdx + 1}. {q.question}
                  </div>
                  <div className="space-y-1.5">
                    {q.options.map((opt, optIdx) => {
                      const chosen = selected === optIdx;
                      const rightChoice = optIdx === q.correctIndex;
                      let btnClass =
                        'border-slate-200 dark:border-slate-700 hover:border-indigo-400 hover:bg-indigo-50/40 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200';
                      if (hasAnswered) {
                        if (rightChoice) {
                          btnClass =
                            'border-emerald-500 bg-emerald-50 text-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-200 font-bold';
                        } else if (chosen) {
                          btnClass =
                            'border-rose-500 bg-rose-50 text-rose-900 dark:bg-rose-950/60 dark:text-rose-200';
                        }
                      }

                      return (
                        <button
                          key={optIdx}
                          type="button"
                          onClick={() =>
                            setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))
                          }
                          className={`w-full text-left px-3 py-2 rounded-xl border transition-all active:scale-[0.99] flex items-center justify-between gap-2 ${btnClass}`}
                        >
                          <span>{opt}</span>
                          {hasAnswered && rightChoice && (
                            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                          )}
                          {hasAnswered && chosen && !rightChoice && (
                            <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {hasAnswered && (
                    <div
                      className={`animate-step-pop rounded-xl p-2.5 ${
                        isCorrect
                          ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200 border border-emerald-200 dark:border-emerald-800'
                          : 'bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200 border border-amber-200 dark:border-amber-800'
                      }`}
                    >
                      <strong>{isCorrect ? 'Correct!' : 'Not quite:'}</strong>{' '}
                      {q.explanation}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
