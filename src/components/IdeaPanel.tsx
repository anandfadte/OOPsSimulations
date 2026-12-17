import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Lightbulb, Target, Info } from 'lucide-react';
import { INHERITANCE_EXAMPLES } from '../examples';
import { GLOSSARY_TOOLTIPS } from '../examples/educationalData';
import { useSimulationStore } from '../store/simulationStore';

export const IdeaPanel: React.FC = () => {
  const [open, setOpen] = useState(true);
  const { selectedType } = useSimulationStore();
  const example = INHERITANCE_EXAMPLES[selectedType];

  return (
    <div className="rounded-2xl border border-slate-200/90 dark:border-slate-700/80 bg-white/95 dark:bg-slate-900/90 shadow-sm overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-3.5 py-3 text-left hover:bg-indigo-50/40 dark:hover:bg-slate-800/60 transition"
        aria-expanded={open}
      >
        <div className="flex items-center gap-2">
          <span className="p-1 rounded-lg bg-amber-100 dark:bg-amber-900/60 text-amber-600 dark:text-amber-300">
            <Lightbulb className="w-4 h-4" />
          </span>
          <span className="text-sm font-extrabold text-slate-900 dark:text-slate-100">
            The Idea (60-Second Guide)
          </span>
        </div>
        {open ? (
          <ChevronUp className="w-4 h-4 text-slate-500" />
        ) : (
          <ChevronDown className="w-4 h-4 text-slate-500" />
        )}
      </button>

      {open && (
        <div className="animate-step-pop px-3.5 pb-3.5 pt-2 space-y-3 border-t border-slate-100 dark:border-slate-800 text-xs">
          <p className="leading-relaxed text-slate-700 dark:text-slate-300">
            <strong>Inheritance</strong> lets a new{' '}
            <abbr
              title={GLOSSARY_TOOLTIPS.ChildClass}
              className="underline decoration-dotted decoration-indigo-500 cursor-help font-bold text-indigo-700 dark:text-indigo-300"
            >
              child class
            </abbr>{' '}
            reuse properties and methods from an existing{' '}
            <abbr
              title={GLOSSARY_TOOLTIPS.ParentClass}
              className="underline decoration-dotted decoration-indigo-500 cursor-help font-bold text-indigo-700 dark:text-indigo-300"
            >
              parent class
            </abbr>{' '}
            instead of rewriting them. Child classes can also add new methods or{' '}
            <abbr
              title={GLOSSARY_TOOLTIPS.MethodOverriding}
              className="underline decoration-dotted decoration-amber-500 cursor-help font-bold text-amber-700 dark:text-amber-300"
            >
              override
            </abbr>{' '}
            inherited ones.
          </p>

          <div className="rounded-xl bg-gradient-to-r from-indigo-50 to-blue-50 dark:from-indigo-950/50 dark:to-blue-950/40 border border-indigo-200 dark:border-indigo-800/70 p-3">
            <div className="font-extrabold text-indigo-900 dark:text-indigo-200 mb-1">
              {example.title} Analogy
            </div>
            <p className="text-indigo-800 dark:text-indigo-300 leading-relaxed">
              {example.realWorldAnalogy}
            </p>
          </div>

          <div>
            <div className="flex items-center gap-1.5 font-extrabold text-slate-900 dark:text-slate-100 mb-1.5">
              <Target className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
              Learning Objectives
            </div>
            <ul className="space-y-1 text-slate-700 dark:text-slate-300 list-disc pl-4">
              {example.learningObjectives.map((obj, idx) => (
                <li key={idx} className="leading-snug">
                  {obj}
                </li>
              ))}
            </ul>
          </div>

          <div className="flex items-start gap-2 rounded-xl bg-amber-50/90 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/70 p-2.5 text-amber-900 dark:text-amber-200">
            <Info className="w-4 h-4 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
            <p className="leading-snug">{example.languageNote}</p>
          </div>
        </div>
      )}
    </div>
  );
};
