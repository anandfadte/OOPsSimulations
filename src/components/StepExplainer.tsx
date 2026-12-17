import React from 'react';
import { BookOpenCheck } from 'lucide-react';
import { useSimulationStore } from '../store/simulationStore';

export const StepExplainer: React.FC = () => {
  const { classes, traces, currentStepIndex } = useSimulationStore();
  const trace = traces[currentStepIndex];
  const byId = new Map(classes.map((c) => [c.id, c]));

  if (!trace) return null;

  const involvedClass = byId.get(trace.currentClassId)?.name ?? trace.currentClassId;
  const ownerClass = byId.get(trace.sourceClassId)?.name ?? trace.sourceClassId;

  const methodStatus =
    trace.phase === 'instantiate'
      ? 'Object Instantiation (__init__)'
      : trace.inherited
      ? 'Inherited from Parent'
      : trace.overridden
      ? 'Overridden in Child'
      : 'Locally Defined';

  const statusBadgeClass =
    trace.inherited
      ? 'bg-gradient-to-r from-indigo-600 to-blue-600 text-white'
      : trace.overridden
      ? 'bg-gradient-to-r from-amber-500 to-orange-600 text-white'
      : 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white';

  return (
    <div
      key={trace.id}
      className="animate-step-pop rounded-2xl border border-indigo-200/80 dark:border-slate-700/80 bg-white/95 dark:bg-slate-900/90 p-4 shadow-sm"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <span className="p-1 rounded-lg bg-indigo-100 dark:bg-indigo-900/60 text-indigo-600 dark:text-indigo-300">
            <BookOpenCheck className="w-4 h-4" />
          </span>
          <h3 className="text-sm font-extrabold text-slate-900 dark:text-slate-100">
            Step Explainer
          </h3>
        </div>
        <span
          className={`animate-badge-in px-2.5 py-0.5 rounded-full text-[11px] font-extrabold shadow-sm ${statusBadgeClass}`}
        >
          {methodStatus}
        </span>
      </div>

      <div className="rounded-xl bg-gradient-to-r from-slate-50 to-indigo-50/60 dark:from-slate-800/80 dark:to-indigo-950/40 border border-indigo-200/60 dark:border-indigo-900/50 p-3 mb-3">
        <div className="text-[10px] font-extrabold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 mb-0.5">
          What is happening?
        </div>
        <p className="text-sm font-bold text-slate-900 dark:text-slate-100 leading-snug">
          {trace.stepDescription}
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 mb-3 text-xs">
        <div className="rounded-xl border border-slate-200 dark:border-slate-700/80 px-3 py-2 bg-slate-50/60 dark:bg-slate-800/40">
          <div className="text-[10px] uppercase font-bold text-slate-400">
            Involved Class
          </div>
          <div className="font-mono font-extrabold text-slate-900 dark:text-slate-100 mt-0.5">
            {involvedClass}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-700/80 px-3 py-2 bg-slate-50/60 dark:bg-slate-800/40">
          <div className="text-[10px] uppercase font-bold text-slate-400">
            Member Owner
          </div>
          <div className="font-mono font-extrabold text-emerald-600 dark:text-emerald-400 mt-0.5">
            {ownerClass}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-700/80 px-3 py-2 bg-slate-50/60 dark:bg-slate-800/40">
          <div className="text-[10px] uppercase font-bold text-slate-400">
            Method / Member
          </div>
          <div className="font-mono font-extrabold text-indigo-600 dark:text-indigo-400 mt-0.5">
            {trace.methodName}()
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-xs">
        <div className="rounded-xl bg-indigo-50/80 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800/60 p-3">
          <div className="font-extrabold text-indigo-900 dark:text-indigo-200 mb-0.5">
            Why is this step happening?
          </div>
          <p className="text-indigo-800 dark:text-indigo-300 leading-relaxed">
            {trace.whyHappening}
          </p>
        </div>
        <div className="rounded-xl bg-teal-50/80 dark:bg-teal-950/40 border border-teal-200 dark:border-teal-800/60 p-3">
          <div className="font-extrabold text-teal-900 dark:text-teal-200 mb-0.5">
            What should you understand?
          </div>
          <p className="text-teal-800 dark:text-teal-300 leading-relaxed">
            {trace.studentTakeaway}
          </p>
        </div>
      </div>
    </div>
  );
};
