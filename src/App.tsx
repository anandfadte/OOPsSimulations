import React, { useEffect } from 'react';
import { Moon, Sun, GraduationCap, Sparkles } from 'lucide-react';
import { CodeViewer } from './components/CodeViewer';
import { IdeaPanel } from './components/IdeaPanel';
import { InheritanceSelector } from './components/InheritanceSelector';
import { LearningSections } from './components/LearningSections';
import { ObjectInspector } from './components/ObjectInspector';
import { PlayControls } from './components/PlayControls';
import { StepExplainer } from './components/StepExplainer';
import { INHERITANCE_EXAMPLES } from './examples';
import { useSimulationStore } from './store/simulationStore';
import { ClassCanvas } from './viz/ClassCanvas';
import { ExecutionFlow } from './viz/ExecutionFlow';
import { InheritanceTree } from './viz/InheritanceTree';

export const App: React.FC = () => {
  const { selectedType, theme, toggleTheme } = useSimulationStore();
  const currentExample = INHERITANCE_EXAMPLES[selectedType];

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  return (
    <div className="min-h-screen bg-studio-light dark:bg-studio-dark text-slate-900 dark:text-slate-100 transition-colors">
      {/* Bold Top Accent Strip */}
      <div className="h-1.5 w-full bg-gradient-to-r from-indigo-600 via-cyan-500 to-emerald-500 animate-gradient-x" />

      {/* Top Bar */}
      <header className="border-b border-indigo-200/70 dark:border-slate-800 bg-white/85 dark:bg-slate-900/85 backdrop-blur-md sticky top-0 z-20">
        <div className="max-w-[1480px] mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-600 via-blue-600 to-cyan-500 text-white flex items-center justify-center shadow-md shadow-indigo-500/25">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-base sm:text-lg font-extrabold tracking-tight bg-gradient-to-r from-slate-900 via-indigo-900 to-blue-800 dark:from-white dark:via-indigo-200 dark:to-cyan-300 bg-clip-text text-transparent">
                OOP Inheritance Workshop - Dr. Anand Fadte - CTO - Aviantos
              </h1>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Interactive Python class hierarchies, method resolution (C3 MRO), and live execution flow
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800 text-xs shadow-sm">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-slate-600 dark:text-slate-400 font-medium">
                Active:
              </span>
              <span className="font-extrabold text-indigo-700 dark:text-indigo-300">
                {currentExample.title}
              </span>
            </div>
            <button
              type="button"
              onClick={toggleTheme}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold hover:border-indigo-400 dark:hover:border-indigo-500 hover:-translate-y-0.5 active:scale-95 transition-all shadow-sm"
              aria-label="Toggle light or dark theme"
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="w-4 h-4 text-amber-400" />
                  Light
                </>
              ) : (
                <>
                  <Moon className="w-4 h-4 text-indigo-600" />
                  Dark
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main Three-Pane Single-Room Playground */}
      <main className="max-w-[1480px] mx-auto px-4 sm:px-6 py-5">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* LEFT PANE: Selector, Controls, The Idea, Objectives */}
          <aside className="lg:col-span-3 space-y-4">
            <InheritanceSelector />
            <PlayControls />
            <IdeaPanel />
          </aside>

          {/* CENTER PANE: Animated Class Diagram, Step Explainer, Execution Flow, Tree */}
          <section className="lg:col-span-5 space-y-4">
            <div className="rounded-2xl border border-indigo-200/70 dark:border-slate-700/80 bg-white/95 dark:bg-slate-900/90 p-4 shadow-md shadow-indigo-500/5">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <div>
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                    <h2 className="text-base font-extrabold text-slate-900 dark:text-slate-100">
                      {currentExample.title}
                    </h2>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                    {currentExample.summary}
                  </p>
                </div>
              </div>
              <ClassCanvas />
            </div>

            <StepExplainer />
            <ExecutionFlow />
            <InheritanceTree />
          </section>

          {/* RIGHT PANE: Python Code, Object Inspector, MRO, Trace Log */}
          <aside className="lg:col-span-4 space-y-4">
            <CodeViewer />
            <ObjectInspector />
          </aside>
        </div>

        {/* Same-Page Educational Reference & Quiz */}
        <LearningSections />
      </main>
    </div>
  );
};

export default App;
