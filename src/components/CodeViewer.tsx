import React from 'react';
import { Code2, Play } from 'lucide-react';
import { useSimulationStore } from '../store/simulationStore';

const PYTHON_KEYWORDS = new Set([
  'class',
  'def',
  'return',
  'print',
  'for',
  'in',
  'True',
  'False',
  'None',
  'super',
  'self',
]);

function renderPythonTokens(line: string): React.ReactNode {
  const commentIdx = line.indexOf('#');
  const codePart = commentIdx >= 0 ? line.slice(0, commentIdx) : line;
  const commentPart = commentIdx >= 0 ? line.slice(commentIdx) : '';

  const tokens = codePart.split(/(\s+|"[^"]*"|'[^']*'|[():.,=+\[\]])/g);

  return (
    <>
      {tokens.map((tok, i) => {
        if (!tok) return null;
        if (
          (tok.startsWith('"') && tok.endsWith('"')) ||
          (tok.startsWith("'") && tok.endsWith("'"))
        ) {
          return (
            <span key={i} className="text-emerald-300">
              {tok}
            </span>
          );
        }
        if (PYTHON_KEYWORDS.has(tok)) {
          return (
            <span key={i} className="text-fuchsia-400 font-semibold">
              {tok}
            </span>
          );
        }
        if (/^\d+$/.test(tok)) {
          return (
            <span key={i} className="text-amber-300">
              {tok}
            </span>
          );
        }
        return (
          <span key={i} className="text-slate-100">
            {tok}
          </span>
        );
      })}
      {commentPart && (
        <span className="text-slate-500 italic">{commentPart}</span>
      )}
    </>
  );
}

export const CodeViewer: React.FC = () => {
  const {
    classes,
    pythonCode,
    traces,
    currentStepIndex,
    instantiatedObjects,
    activeObjectId,
    executeMethod,
  } = useSimulationStore();

  const currentTrace = traces[currentStepIndex];
  const activeObj =
    instantiatedObjects.find((o) => o.id === activeObjectId) ??
    instantiatedObjects[0];
  const activeClass = classes.find((c) => c.id === currentTrace?.currentClassId);
  const lines = pythonCode.split('\n');

  const highlightedSet = new Set(currentTrace?.highlightedLines ?? []);

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-950 shadow-lg shadow-indigo-500/10 overflow-hidden">
      {/* Sleek IDE Window Header */}
      <div className="flex items-center justify-between px-3.5 py-2.5 border-b border-slate-800 bg-slate-900">
        <div className="flex items-center gap-2.5">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
          </div>
          <div className="flex items-center gap-1.5">
            <Code2 className="w-4 h-4 text-cyan-400" />
            <h3 className="text-xs sm:text-sm font-extrabold text-slate-100">
              Python Code (Live Sync)
            </h3>
          </div>
        </div>
        <span className="text-[11px] font-mono text-cyan-300/90">
          main.py
        </span>
      </div>

      <div className="overflow-x-auto max-h-[355px] overflow-y-auto py-2.5 font-mono text-xs leading-5">
        {lines.map((lineText, idx) => {
          const lineNum = idx + 1;
          const isLineHighlighted = highlightedSet.has(lineNum);
          const isInCurrentClass =
            activeClass?.codeLineRange &&
            lineNum >= activeClass.codeLineRange[0] &&
            lineNum <= activeClass.codeLineRange[1];

          const inheritanceOwner = classes.find(
            (c) => c.inheritanceLine === lineNum
          );

          const defMatch = lineText.match(/^\s*def\s+([a-zA-Z_][a-zA-Z0-9_]*)\s*\(/);
          const methodName = defMatch?.[1];
          const canRunMethod =
            methodName &&
            methodName !== '__init__' &&
            activeObj?.methods.some((m) => m.name === methodName);

          const methodMeta = classes
            .flatMap((c) => c.methods)
            .find(
              (m) =>
                m.codeLineRange &&
                lineNum === m.codeLineRange[0] &&
                m.name === methodName
            );

          return (
            <div
              key={lineNum}
              className={`flex items-center gap-2 px-3 py-0.5 transition-all duration-200 ${
                isLineHighlighted
                  ? 'bg-amber-500/20 border-l-4 border-amber-400'
                  : isInCurrentClass
                  ? 'bg-indigo-500/10 border-l-4 border-indigo-400/60'
                  : 'border-l-4 border-transparent hover:bg-slate-900/80'
              }`}
            >
              <span
                className={`w-6 text-right select-none shrink-0 ${
                  isLineHighlighted
                    ? 'text-amber-300 font-bold'
                    : 'text-slate-600'
                }`}
              >
                {lineNum}
              </span>

              <pre className="flex-1 whitespace-pre">
                {renderPythonTokens(lineText)}
              </pre>

              <div className="flex items-center gap-1 shrink-0">
                {inheritanceOwner && (
                  <span className="px-1.5 py-0.5 rounded-md text-[10px] font-sans font-extrabold bg-indigo-500/30 text-indigo-200 border border-indigo-400/40">
                    inherits ({inheritanceOwner.parentIds.join(', ')})
                  </span>
                )}
                {methodMeta?.overridden && (
                  <span className="px-1.5 py-0.5 rounded-md text-[10px] font-sans font-extrabold bg-amber-500/25 text-amber-200 border border-amber-400/40">
                    override
                  </span>
                )}
                {canRunMethod && methodName && (
                  <button
                    type="button"
                    onClick={() => executeMethod(methodName, true)}
                    className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-md bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white text-[10px] font-sans font-extrabold shadow-sm active:scale-95 transition"
                    title={`Execute ${activeObj?.variableName}.${methodName}()`}
                  >
                    <Play className="w-2.5 h-2.5" />
                    Run
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
