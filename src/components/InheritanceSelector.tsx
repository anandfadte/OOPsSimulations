import React from 'react';
import { Layers, PlayCircle, Compass, Footprints } from 'lucide-react';
import type { InheritanceType, TimeScaleMode } from '../engine/types';
import { INHERITANCE_EXAMPLES, INHERITANCE_ORDER } from '../examples';
import { useSimulationStore } from '../store/simulationStore';

const TIME_SCALES: Array<{
  mode: TimeScaleMode;
  label: string;
  desc: string;
  icon: React.ReactNode;
}> = [
  {
    mode: 'step',
    label: 'Class / Step',
    desc: 'Step through classes & inheritance links',
    icon: <Footprints className="w-4 h-4" />,
  },
  {
    mode: 'execution',
    label: 'Execution',
    desc: 'Animate object creation & method lookup',
    icon: <PlayCircle className="w-4 h-4" />,
  },
  {
    mode: 'explore',
    label: 'Interactive',
    desc: 'Create objects & test methods freely',
    icon: <Compass className="w-4 h-4" />,
  },
];

const TYPE_ACCENTS: Record<InheritanceType, string> = {
  single: 'from-indigo-600 to-blue-600',
  multilevel: 'from-violet-600 to-indigo-600',
  hierarchical: 'from-teal-600 to-cyan-600',
  multiple: 'from-amber-500 to-orange-600',
  hybrid: 'from-fuchsia-600 to-indigo-600',
};

export const InheritanceSelector: React.FC = () => {
  const { selectedType, timeScale, selectType, setTimeScale } =
    useSimulationStore();

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-200/90 dark:border-slate-700/80 bg-white/95 dark:bg-slate-900/90 p-3.5 shadow-sm">
        <div className="flex items-center gap-2 mb-2.5">
          <span className="p-1 rounded-lg bg-indigo-100 dark:bg-indigo-900/60 text-indigo-600 dark:text-indigo-300">
            <Layers className="w-4 h-4" />
          </span>
          <h2 className="text-sm font-extrabold text-slate-900 dark:text-slate-100">
            1. Inheritance Type
          </h2>
        </div>
        <div className="space-y-2" role="radiogroup" aria-label="Inheritance type">
          {INHERITANCE_ORDER.map((type: InheritanceType, idx) => {
            const ex = INHERITANCE_EXAMPLES[type];
            const active = selectedType === type;
            return (
              <button
                key={type}
                type="button"
                onClick={() => selectType(type)}
                aria-pressed={active}
                className={`w-full text-left px-3 py-2.5 rounded-xl border transition-all duration-200 active:scale-[0.98] ${
                  active
                    ? `border-transparent bg-gradient-to-r ${TYPE_ACCENTS[type]} text-white shadow-md shadow-indigo-500/20`
                    : 'border-slate-200 dark:border-slate-700/80 hover:border-indigo-300 dark:hover:border-indigo-700 hover:-translate-y-0.5 hover:bg-indigo-50/40 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-extrabold tracking-tight">
                    {idx + 1}. {ex.title}
                  </span>
                  {active && (
                    <span className="text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full bg-white/20 text-white backdrop-blur-sm">
                      Active
                    </span>
                  )}
                </div>
                <div
                  className={`text-[11px] mt-0.5 ${
                    active
                      ? 'text-white/90'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {ex.subtitle}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200/90 dark:border-slate-700/80 bg-white/95 dark:bg-slate-900/90 p-3.5 shadow-sm">
        <h2 className="text-sm font-extrabold text-slate-900 dark:text-slate-100 mb-2.5">
          2. Time-Scale Mode
        </h2>
        <div className="grid grid-cols-1 gap-2">
          {TIME_SCALES.map((item) => {
            const active = timeScale === item.mode;
            return (
              <button
                key={item.mode}
                type="button"
                onClick={() => setTimeScale(item.mode)}
                className={`flex items-start gap-2.5 text-left px-3 py-2 rounded-xl border transition-all duration-200 active:scale-[0.98] ${
                  active
                    ? 'border-teal-500 bg-gradient-to-r from-teal-50 to-cyan-50 text-teal-950 dark:from-teal-950/70 dark:to-cyan-950/60 dark:border-teal-500 dark:text-teal-100 shadow-sm'
                    : 'border-slate-200 dark:border-slate-700/80 hover:border-teal-300 dark:hover:border-teal-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300'
                }`}
              >
                <span
                  className={`mt-0.5 ${
                    active
                      ? 'text-teal-600 dark:text-teal-300'
                      : 'text-slate-400'
                  }`}
                >
                  {item.icon}
                </span>
                <div>
                  <div className="text-xs font-extrabold">{item.label} Mode</div>
                  <div className="text-[11px] opacity-85">{item.desc}</div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
