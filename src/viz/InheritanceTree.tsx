import React from 'react';
import { ChevronDown, ChevronRight, GitBranch } from 'lucide-react';
import { resolveClassMethods, resolveClassProperties } from '../engine/core/objectFactory';
import { useSimulationStore } from '../store/simulationStore';

export const InheritanceTree: React.FC = () => {
  const {
    classes,
    selectedClassId,
    expandedNodeIds,
    traces,
    currentStepIndex,
    selectClass,
    toggleNodeExpanded,
  } = useSimulationStore();

  const currentTrace = traces[currentStepIndex];
  const sorted = [...classes].sort((a, b) => a.level - b.level);

  return (
    <div className="rounded-2xl border border-slate-200/90 dark:border-slate-700/80 bg-white/95 dark:bg-slate-900/90 p-4 shadow-sm">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="p-1 rounded-lg bg-teal-100 dark:bg-teal-900/60 text-teal-600 dark:text-teal-300">
            <GitBranch className="w-4 h-4" />
          </span>
          <h3 className="text-sm font-extrabold text-slate-900 dark:text-slate-100">
            Expandable Parent–Child Hierarchy
          </h3>
        </div>
        <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
          Click class to inspect
        </span>
      </div>

      <div className="space-y-2">
        {sorted.map((cls) => {
          const isExpanded = expandedNodeIds.includes(cls.id);
          const isSelected = selectedClassId === cls.id;
          const isActive = currentTrace?.currentClassId === cls.id;
          const props = resolveClassProperties(classes, cls.id);
          const methods = resolveClassMethods(classes, cls.id);

          return (
            <div
              key={cls.id}
              style={{ marginLeft: `${cls.level * 14}px` }}
              className={`rounded-xl border transition-all duration-200 ${
                isActive
                  ? 'border-amber-400 bg-gradient-to-r from-amber-50/90 to-orange-50/60 dark:from-amber-950/40 dark:to-orange-950/30 shadow-sm'
                  : isSelected
                  ? 'border-indigo-400 bg-indigo-50/60 dark:bg-indigo-950/30'
                  : 'border-slate-200 dark:border-slate-700/80 bg-slate-50/60 dark:bg-slate-800/40'
              }`}
            >
              <div className="flex items-center justify-between px-2.5 py-2">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => toggleNodeExpanded(cls.id)}
                    className="p-0.5 rounded-md hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-500"
                    aria-label={`Toggle ${cls.name} details`}
                  >
                    {isExpanded ? (
                      <ChevronDown className="w-3.5 h-3.5" />
                    ) : (
                      <ChevronRight className="w-3.5 h-3.5" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => selectClass(cls.id)}
                    className="text-left font-mono text-xs font-extrabold text-slate-900 dark:text-slate-100 hover:text-indigo-600 dark:hover:text-indigo-300"
                  >
                    {cls.name}
                    {cls.parentIds.length > 0 && (
                      <span className="font-semibold text-slate-500 dark:text-slate-400">
                        ({cls.parentIds.join(', ')})
                      </span>
                    )}
                  </button>
                </div>
                <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-slate-200/80 dark:bg-slate-700 text-slate-700 dark:text-slate-300">
                  Level {cls.level}
                </span>
              </div>

              {isExpanded && (
                <div className="px-3 pb-2.5 pt-0.5 text-[11px] flex flex-wrap gap-1.5">
                  {props.map((p) => (
                    <span
                      key={p.name}
                      className={`px-2 py-0.5 rounded-full font-mono font-semibold ${
                        p.inherited
                          ? 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/50 dark:text-indigo-200'
                          : 'bg-slate-200 text-slate-800 dark:bg-slate-700 dark:text-slate-200'
                      }`}
                    >
                      {p.name}
                      {p.inherited ? ` ← ${p.definedIn}` : ''}
                    </span>
                  ))}
                  {methods.map((m) => (
                    <span
                      key={m.name}
                      className={`px-2 py-0.5 rounded-full font-mono font-semibold ${
                        m.inherited
                          ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-200'
                          : m.overridden
                          ? 'bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-200'
                          : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-200'
                      }`}
                    >
                      {m.name}()
                      {m.inherited
                        ? ` ← ${m.definedIn}`
                        : m.overridden
                        ? ' [override]'
                        : ' [local]'}
                    </span>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
