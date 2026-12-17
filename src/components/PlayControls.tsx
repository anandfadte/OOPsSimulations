import React, { useEffect, useState } from 'react';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  RotateCcw,
  PlusCircle,
  Zap,
  Sliders,
  ArrowLeftRight,
  Sparkles,
} from 'lucide-react';
import { useSimulationStore } from '../store/simulationStore';

export const PlayControls: React.FC = () => {
  const {
    selectedType,
    classes,
    instantiatedObjects,
    activeObjectId,
    selectedMethodName,
    traces,
    currentStepIndex,
    isPlaying,
    speed,
    inspectMode,
    showInheritanceChain,
    showMro,
    parentModified,
    swappedParents,
    togglePlay,
    stepForward,
    stepBackward,
    reset,
    setSpeed,
    createObject,
    executeMethod,
    setInspectMode,
    toggleInheritanceChain,
    toggleMro,
    toggleParentModification,
    toggleSwapParents,
  } = useSimulationStore();

  const activeObj =
    instantiatedObjects.find((o) => o.id === activeObjectId) ??
    instantiatedObjects[0];

  const [newObjClassId, setNewObjClassId] = useState<string>(
    activeObj?.classId ?? classes[classes.length - 1]?.id ?? ''
  );

  useEffect(() => {
    setNewObjClassId(
      activeObj?.classId ?? classes[classes.length - 1]?.id ?? ''
    );
  }, [selectedType, classes, activeObj?.classId]);

  useEffect(() => {
    if (!isPlaying) return;
    const intervalMs = Math.max(450, Math.round(1450 / speed));
    const timer = window.setInterval(() => {
      stepForward();
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [isPlaying, speed, stepForward]);

  const progressPct =
    traces.length > 0
      ? Math.round(((currentStepIndex + 1) / traces.length) * 100)
      : 0;

  return (
    <div className="rounded-2xl border border-slate-200/90 dark:border-slate-700/80 bg-white/95 dark:bg-slate-900/90 p-3.5 shadow-sm space-y-3.5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="p-1 rounded-lg bg-indigo-100 dark:bg-indigo-900/60 text-indigo-600 dark:text-indigo-300">
            <Sliders className="w-4 h-4" />
          </span>
          <h2 className="text-sm font-extrabold text-slate-900 dark:text-slate-100">
            3. Simulation Controls
          </h2>
        </div>
        <span className="px-2 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 text-xs font-mono font-bold">
          Step {traces.length ? currentStepIndex + 1 : 0}/{traces.length}
        </span>
      </div>

      {/* Animated Step Progress Bar */}
      <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
        <div
          className="h-full rounded-full bg-gradient-to-r from-indigo-500 via-cyan-500 to-emerald-500 transition-all duration-300"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      {/* Transport buttons */}
      <div className="grid grid-cols-4 gap-1.5">
        <button
          type="button"
          onClick={stepBackward}
          disabled={currentStepIndex === 0}
          className="flex items-center justify-center gap-1 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold hover:bg-slate-100 dark:hover:bg-slate-800 active:scale-95 transition disabled:opacity-40"
          title="Step Backward"
        >
          <SkipBack className="w-3.5 h-3.5" />
          Back
        </button>
        <button
          type="button"
          onClick={togglePlay}
          className={`flex items-center justify-center gap-1 py-2 rounded-xl text-white text-xs font-extrabold shadow-md active:scale-95 transition ${
            isPlaying
              ? 'bg-gradient-to-r from-amber-500 to-orange-600 shadow-amber-500/25'
              : 'bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-500 hover:to-blue-500 shadow-indigo-500/25'
          }`}
        >
          {isPlaying ? (
            <>
              <Pause className="w-3.5 h-3.5" /> Pause
            </>
          ) : (
            <>
              <Play className="w-3.5 h-3.5" /> Play
            </>
          )}
        </button>
        <button
          type="button"
          onClick={stepForward}
          disabled={currentStepIndex >= traces.length - 1}
          className="flex items-center justify-center gap-1 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold hover:bg-slate-100 dark:hover:bg-slate-800 active:scale-95 transition disabled:opacity-40"
          title="Step Forward"
        >
          Step
          <SkipForward className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={reset}
          className="flex items-center justify-center gap-1 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold hover:bg-slate-100 dark:hover:bg-slate-800 active:scale-95 transition"
          title="Reset simulation"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset
        </button>
      </div>

      {/* Speed Slider */}
      <div>
        <div className="flex items-center justify-between text-xs mb-1">
          <label
            htmlFor="speed-slider"
            className="font-bold text-slate-600 dark:text-slate-300"
          >
            Animation Speed
          </label>
          <span className="font-mono font-extrabold text-indigo-600 dark:text-indigo-400">
            {speed.toFixed(1)}x
          </span>
        </div>
        <input
          id="speed-slider"
          type="range"
          min={0.5}
          max={2.5}
          step={0.25}
          value={speed}
          onChange={(e) => setSpeed(Number(e.target.value))}
          className="w-full accent-indigo-600 cursor-pointer"
        />
      </div>

      {/* Create Object & Execute Method */}
      <div className="pt-2.5 border-t border-slate-200 dark:border-slate-800 space-y-2.5">
        <div>
          <label
            htmlFor="create-object-select"
            className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1"
          >
            Create Object from Class
          </label>
          <div className="flex gap-1.5">
            <select
              id="create-object-select"
              value={newObjClassId}
              onChange={(e) => setNewObjClassId(e.target.value)}
              className="flex-1 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-xs font-mono font-semibold text-slate-900 dark:text-slate-100"
            >
              {classes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}()
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => createObject(newObjClassId)}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-500 hover:to-cyan-500 text-white text-xs font-extrabold shadow-sm active:scale-95 transition shrink-0"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              Create
            </button>
          </div>
        </div>

        {activeObj && (
          <div>
            <label
              htmlFor="execute-method-select"
              className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1"
            >
              Execute Method on{' '}
              <code className="font-mono text-indigo-600 dark:text-indigo-400">
                {activeObj.variableName}
              </code>
            </label>
            <div className="flex gap-1.5">
              <select
                id="execute-method-select"
                value={selectedMethodName}
                onChange={(e) => executeMethod(e.target.value, false)}
                className="flex-1 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-xs font-mono font-semibold text-slate-900 dark:text-slate-100"
              >
                {activeObj.methods.map((m) => (
                  <option key={m.name} value={m.name}>
                    {m.name}() {m.inherited ? `(from ${m.definedIn})` : '(local)'}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => executeMethod(selectedMethodName, true)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 text-white text-xs font-extrabold shadow-sm active:scale-95 transition shrink-0"
              >
                <Zap className="w-3.5 h-3.5" />
                Run
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Special Live Experiments per Inheritance Type */}
      {selectedType === 'hierarchical' && (
        <div className="pt-2 border-t border-slate-200 dark:border-slate-800">
          <button
            type="button"
            onClick={toggleParentModification}
            className={`w-full flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-extrabold border transition active:scale-[0.98] ${
              parentModified
                ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white border-transparent shadow-md'
                : 'bg-emerald-50 text-emerald-800 border-emerald-300 hover:bg-emerald-100 dark:bg-emerald-950/50 dark:text-emerald-200 dark:border-emerald-700'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            {parentModified
              ? 'Parent Modified (Reset Animal.eat)'
              : 'Modify Parent Animal.eat() → Update All Children'}
          </button>
        </div>
      )}

      {selectedType === 'multiple' && (
        <div className="pt-2 border-t border-slate-200 dark:border-slate-800">
          <button
            type="button"
            onClick={toggleSwapParents}
            className="w-full flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-extrabold border border-indigo-300 bg-indigo-50 text-indigo-800 hover:bg-indigo-100 dark:bg-indigo-950/50 dark:text-indigo-200 dark:border-indigo-700 active:scale-[0.98] transition"
          >
            <ArrowLeftRight className="w-3.5 h-3.5" />
            {swappedParents
              ? 'Order: Child(Mother, Father) — Swap Back'
              : 'Swap Parents: Child(Father, Mother) ↔ (Mother, Father)'}
          </button>
        </div>
      )}

      {/* Inspect Filter & Diagram Toggles */}
      <div className="pt-2.5 border-t border-slate-200 dark:border-slate-800 space-y-2">
        <div className="flex gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800">
          {(['all', 'properties', 'methods'] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setInspectMode(mode)}
              className={`flex-1 py-1 rounded-lg text-[11px] font-bold capitalize transition ${
                inspectMode === mode
                  ? 'bg-slate-900 text-white dark:bg-indigo-600 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
              }`}
            >
              {mode === 'all' ? 'Inspect All' : `Inspect ${mode}`}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-3 text-xs font-medium">
          <label className="flex items-center gap-1.5 cursor-pointer text-slate-700 dark:text-slate-300">
            <input
              type="checkbox"
              checked={showInheritanceChain}
              onChange={toggleInheritanceChain}
              className="rounded accent-indigo-600"
            />
            Show Inheritance Chain
          </label>
          <label className="flex items-center gap-1.5 cursor-pointer text-slate-700 dark:text-slate-300">
            <input
              type="checkbox"
              checked={showMro}
              onChange={toggleMro}
              className="rounded accent-indigo-600"
            />
            Show Python MRO
          </label>
        </div>
      </div>
    </div>
  );
};
