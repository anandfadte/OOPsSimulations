import React from 'react';
import { Box, ListOrdered, ScrollText } from 'lucide-react';
import { useSimulationStore } from '../store/simulationStore';

export const ObjectInspector: React.FC = () => {
  const {
    classes,
    instantiatedObjects,
    activeObjectId,
    inspectMode,
    showMro,
    traces,
    currentStepIndex,
    selectObject,
    executeMethod,
    jumpToStep,
  } = useSimulationStore();

  const activeObj =
    instantiatedObjects.find((o) => o.id === activeObjectId) ??
    instantiatedObjects[0];
  const byId = new Map(classes.map((c) => [c.id, c]));

  const visibleLogs = traces.slice(0, currentStepIndex + 1);

  return (
    <div className="space-y-4">
      {/* Object Instance Inspector */}
      <div className="rounded-2xl border border-slate-200/90 dark:border-slate-700/80 bg-white/95 dark:bg-slate-900/90 p-3.5 shadow-sm space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="p-1 rounded-lg bg-teal-100 dark:bg-teal-900/60 text-teal-600 dark:text-teal-300">
              <Box className="w-4 h-4" />
            </span>
            <h3 className="text-sm font-extrabold text-slate-900 dark:text-slate-100">
              Object Inspector
            </h3>
          </div>
          <div className="flex flex-wrap gap-1">
            {instantiatedObjects.map((obj) => (
              <button
                key={obj.id}
                type="button"
                onClick={() => selectObject(obj.id)}
                className={`px-2.5 py-0.5 rounded-full text-xs font-mono font-bold transition active:scale-95 ${
                  obj.id === activeObj?.id
                    ? 'bg-gradient-to-r from-teal-600 to-cyan-600 text-white shadow-sm'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-teal-50'
                }`}
              >
                {obj.variableName}: {obj.className}
              </button>
            ))}
          </div>
        </div>

        {activeObj && (
          <div className="space-y-3 text-xs">
            {(inspectMode === 'all' || inspectMode === 'properties') && (
              <div>
                <div className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                  Accessible Properties ({activeObj.properties.length})
                </div>
                <div className="space-y-1.5">
                  {activeObj.properties.map((p) => (
                    <div
                      key={p.name}
                      className="flex items-center justify-between rounded-xl border border-slate-200 dark:border-slate-700/80 px-2.5 py-1.5 bg-slate-50/70 dark:bg-slate-800/50"
                    >
                      <div>
                        <span className="font-mono font-bold text-slate-900 dark:text-slate-100">
                          {p.name}
                        </span>
                        <span className="text-slate-500 dark:text-slate-400">
                          {' '}
                          = {JSON.stringify(p.value)}
                        </span>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                          p.inherited
                            ? 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/60 dark:text-indigo-200'
                            : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/60 dark:text-emerald-200'
                        }`}
                      >
                        {p.inherited ? `inherited ← ${p.definedIn}` : `own (${p.definedIn})`}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {(inspectMode === 'all' || inspectMode === 'methods') && (
              <div>
                <div className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                  Accessible Methods ({activeObj.methods.length})
                </div>
                <div className="space-y-1.5">
                  {activeObj.methods.map((m) => (
                    <div
                      key={m.name}
                      className="flex items-center justify-between rounded-xl border border-slate-200 dark:border-slate-700/80 px-2.5 py-1.5 bg-slate-50/70 dark:bg-slate-800/50"
                    >
                      <button
                        type="button"
                        onClick={() => executeMethod(m.name, true)}
                        className="font-mono font-bold text-indigo-700 dark:text-indigo-300 hover:underline text-left"
                        title="Click to animate this method"
                      >
                        {m.name}()
                      </button>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                          m.inherited
                            ? 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/60 dark:text-indigo-200'
                            : m.overridden
                            ? 'bg-amber-100 text-amber-800 dark:bg-amber-900/60 dark:text-amber-200'
                            : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/60 dark:text-emerald-200'
                        }`}
                      >
                        {m.inherited
                          ? `inherited ← ${m.definedIn}`
                          : m.overridden
                          ? `overridden in ${m.definedIn}`
                          : `local (${m.definedIn})`}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {showMro && (
              <div className="rounded-xl bg-gradient-to-r from-indigo-50 to-violet-50 dark:from-indigo-950/60 dark:to-violet-950/40 border border-indigo-200 dark:border-indigo-800 p-3">
                <div className="flex items-center gap-1.5 font-extrabold text-indigo-950 dark:text-indigo-200 mb-1">
                  <ListOrdered className="w-3.5 h-3.5" />
                  Python C3 MRO for {activeObj.className}
                </div>
                <div className="font-mono text-[11px] font-bold text-indigo-800 dark:text-indigo-200 break-words">
                  [{activeObj.mro.map((id) => byId.get(id)?.name ?? id).join(' → ')} → object]
                </div>
                <p className="text-[11px] text-indigo-700 dark:text-indigo-300 mt-1">
                  Each ancestor appears at most once; Python searches left-to-right.
                </p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Running Narration & Trace Log */}
      <div className="rounded-2xl border border-slate-200/90 dark:border-slate-700/80 bg-white/95 dark:bg-slate-900/90 p-3.5 shadow-sm">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <span className="p-1 rounded-lg bg-amber-100 dark:bg-amber-900/60 text-amber-600 dark:text-amber-300">
              <ScrollText className="w-4 h-4" />
            </span>
            <h3 className="text-sm font-extrabold text-slate-900 dark:text-slate-100">
              Synchronized Execution Trace Log
            </h3>
          </div>
          <span className="text-[11px] font-mono font-bold text-slate-500 dark:text-slate-400">
            {visibleLogs.length} / {traces.length}
          </span>
        </div>

        <div className="max-h-48 overflow-y-auto space-y-1.5 pr-1">
          {visibleLogs.map((entry, idx) => {
            const isCurrent = idx === currentStepIndex;
            return (
              <button
                key={entry.id}
                type="button"
                onClick={() => jumpToStep(idx)}
                className={`w-full text-left rounded-xl px-2.5 py-2 text-xs border transition-all ${
                  isCurrent
                    ? 'animate-step-pop border-amber-400 bg-gradient-to-r from-amber-50 to-orange-50 dark:from-amber-950/50 dark:to-orange-950/30 text-slate-900 dark:text-slate-100 font-bold shadow-sm'
                    : 'border-slate-200 dark:border-slate-700/80 bg-slate-50/60 dark:bg-slate-800/40 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <span className="font-mono text-[10px] font-bold text-indigo-500 mr-1.5">
                  #{idx + 1}
                </span>
                {entry.stepDescription}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
