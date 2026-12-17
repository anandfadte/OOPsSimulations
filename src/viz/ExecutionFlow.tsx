import React from 'react';
import { ArrowRight, CheckCircle2, Search, Terminal } from 'lucide-react';
import { useSimulationStore } from '../store/simulationStore';

export const ExecutionFlow: React.FC = () => {
  const {
    classes,
    traces,
    currentStepIndex,
    instantiatedObjects,
    activeObjectId,
    selectedMethodName,
    executeMethod,
  } = useSimulationStore();

  const currentTrace = traces[currentStepIndex];
  const activeObj =
    instantiatedObjects.find((o) => o.id === activeObjectId) ??
    instantiatedObjects[0];

  const byId = new Map(classes.map((c) => [c.id, c]));
  const mro = currentTrace?.mroSequence ?? activeObj?.mro ?? [];

  return (
    <div className="rounded-2xl border border-slate-200/90 dark:border-slate-700/80 bg-white/95 dark:bg-slate-900/90 p-4 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <span className="p-1 rounded-lg bg-cyan-100 dark:bg-cyan-900/60 text-cyan-600 dark:text-cyan-300">
            <Search className="w-4 h-4" />
          </span>
          <h3 className="text-sm font-extrabold text-slate-900 dark:text-slate-100">
            Method Lookup &amp; Execution Flow
          </h3>
        </div>
        {activeObj && (
          <div className="flex flex-wrap items-center gap-1.5">
            {activeObj.methods.map((m) => (
              <button
                key={m.name}
                type="button"
                onClick={() => executeMethod(m.name, true)}
                className={`px-2.5 py-1 rounded-lg text-xs font-mono font-bold transition-all active:scale-95 ${
                  selectedMethodName === m.name
                    ? 'bg-gradient-to-r from-indigo-600 to-cyan-600 text-white shadow-sm'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-indigo-50 dark:hover:bg-slate-700'
                }`}
              >
                {activeObj.variableName}.{m.name}()
              </button>
            ))}
          </div>
        )}
      </div>

      {mro.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs font-bold text-slate-500 dark:text-slate-400 mr-1">
            Lookup Path:
          </span>
          {mro.map((clsId, idx) => {
            const cls = byId.get(clsId);
            const isActive = currentTrace?.currentClassId === clsId;
            const isSource =
              currentTrace?.sourceClassId === clsId &&
              currentTrace?.phase !== 'relationship';
            const isCheckedBefore =
              currentTrace?.mroIndex !== undefined &&
              idx < currentTrace.mroIndex;

            return (
              <React.Fragment key={clsId}>
                <div
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold transition-all duration-200 ${
                    isSource &&
                    (currentTrace?.phase === 'execute' ||
                      currentTrace?.mroIndex === idx)
                      ? 'bg-emerald-500 text-white border-emerald-400 shadow-md shadow-emerald-500/25 scale-105'
                      : isActive
                      ? 'bg-amber-500 text-white border-amber-400 shadow-md shadow-amber-500/25 scale-105'
                      : isCheckedBefore
                      ? 'bg-slate-100 border-slate-300 text-slate-400 line-through dark:bg-slate-800 dark:border-slate-700'
                      : 'bg-slate-50 border-slate-200 text-slate-700 dark:bg-slate-800/70 dark:border-slate-700 dark:text-slate-300'
                  }`}
                >
                  <span className="text-[10px] opacity-80">{idx + 1}.</span>
                  <span className="font-mono">{cls?.name ?? clsId}</span>
                  {isSource &&
                    (currentTrace?.phase === 'execute' ||
                      currentTrace?.mroIndex === idx) && (
                      <CheckCircle2 className="w-3.5 h-3.5 text-white" />
                    )}
                </div>
                {idx < mro.length - 1 && (
                  <ArrowRight className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                )}
              </React.Fragment>
            );
          })}
        </div>
      )}

      {currentTrace?.output && (
        <div className="animate-step-pop mt-3 flex items-center gap-2 rounded-xl bg-slate-950 border border-emerald-500/40 text-emerald-300 px-3.5 py-2.5 font-mono text-xs shadow-sm">
          <Terminal className="w-3.5 h-3.5 shrink-0 text-emerald-400" />
          <span className="text-slate-400">&gt;&gt;&gt;</span>
          <span className="break-all font-semibold">{currentTrace.output}</span>
        </div>
      )}
    </div>
  );
};
