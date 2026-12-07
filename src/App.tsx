import { useState } from 'react';
import {
  Atom, LayoutDashboard, Brain, NotebookPen, SlidersHorizontal, LineChart,
  Menu, X, RotateCcw, Github,
} from 'lucide-react';
import { StoreProvider, useStore } from './data/store';
import Dashboard from './modules/dashboard/Dashboard';
import DigitalTwin from './modules/twin/DigitalTwin';
import LifestyleJournal from './modules/journal/LifestyleJournal';
import ImpactSimulator from './modules/simulator/ImpactSimulator';
import Progress from './modules/progress/Progress';
import type { SystemId } from './data/types';

type Tab = 'dashboard' | 'twin' | 'journal' | 'simulator' | 'progress';

const NAV: { id: Tab; label: string; icon: typeof LayoutDashboard; hint: string }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, hint: 'Daily overview' },
  { id: 'twin', label: 'Digital Twin', icon: Brain, hint: 'Interactive body model' },
  { id: 'journal', label: 'Lifestyle Journal', icon: NotebookPen, hint: 'Record your day' },
  { id: 'simulator', label: 'Impact Simulator', icon: SlidersHorizontal, hint: 'What-if scenarios' },
  { id: 'progress', label: 'My Progress', icon: LineChart, hint: 'Trends & history' },
];

function Shell() {
  const [tab, setTab] = useState<Tab>('dashboard');
  const [focusSystem, setFocusSystem] = useState<SystemId | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const { resetDemo, isDemo, entries } = useStore();

  const go = (t: Tab) => {
    setTab(t);
    setMenuOpen(false);
  };

  const selectSystemAndGo = (id: SystemId) => {
    setFocusSystem(id);
    go('twin');
  };

  const navItems = (
    <nav className="flex flex-1 flex-col gap-1">
      {NAV.map((item) => {
        const active = tab === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => go(item.id)}
            className={`group flex items-center gap-3 rounded-xl px-4 py-3 text-left transition-all duration-200 ${
              active
                ? 'border border-cyan-400/30 bg-cyan-400/10 shadow-glow-sm'
                : 'border border-transparent hover:bg-navy-800/60'
            }`}
          >
            <item.icon className={`h-5 w-5 shrink-0 transition-colors ${active ? 'text-cyan-300' : 'text-slate-400 group-hover:text-cyan-300'}`} />
            <span>
              <span className={`block text-sm font-medium ${active ? 'text-white' : 'text-slate-300'}`}>{item.label}</span>
              <span className="block text-[11px] text-slate-500">{item.hint}</span>
            </span>
          </button>
        );
      })}
    </nav>
  );

  const brand = (
    <div className="flex items-center gap-3 px-2 py-6">
      <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-cyan-400/30 bg-cyan-400/10 shadow-glow-sm">
        <Atom className="h-6 w-6 text-cyan-300" />
      </div>
      <div>
        <p className="font-display text-lg font-bold leading-tight text-white">BODYVERSE 360</p>
        <p className="text-[10px] uppercase tracking-widest text-cyan-400/80">Your Digital Twin</p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen lg:flex">
      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-screen w-72 shrink-0 flex-col border-r border-cyan-400/10 bg-navy-900/60 px-4 backdrop-blur-xl lg:flex">
        {brand}
        {navItems}
        <div className="space-y-3 border-t border-navy-700 py-4">
          {isDemo && (
            <div className="flex items-center justify-between rounded-xl border border-amber-400/20 bg-amber-400/5 px-3 py-2">
              <span className="text-xs text-amber-300">Demo mode (sample data)</span>
              <button type="button" onClick={resetDemo} className="text-amber-300 hover:text-amber-200" title="Reset demo data">
                <RotateCcw className="h-4 w-4" />
              </button>
            </div>
          )}
          <p className="px-1 text-[10px] leading-relaxed text-slate-600">
            BETATHON 2026 · Fitness Track · Educational estimates only — not a medical device.
          </p>
        </div>
      </aside>

      {/* Mobile top bar */}
      <div className="sticky top-0 z-40 flex items-center justify-between border-b border-cyan-400/10 bg-navy-900/85 px-4 py-3 backdrop-blur-xl lg:hidden">
        <div className="flex items-center gap-2">
          <Atom className="h-6 w-6 text-cyan-300" />
          <p className="font-display font-bold text-white">BODYVERSE 360</p>
        </div>
        <button type="button" onClick={() => setMenuOpen(true)} className="btn-ghost px-3" aria-label="Open menu">
          <Menu className="h-5 w-5" />
        </button>
      </div>

      {/* Mobile drawer */}
      {menuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-navy-950/80 backdrop-blur-sm" onClick={() => setMenuOpen(false)} />
          <div className="absolute right-0 top-0 flex h-full w-72 flex-col border-l border-cyan-400/20 bg-navy-900 px-4 py-4 shadow-card">
            <div className="flex items-center justify-between">
              <p className="font-display font-bold text-white">Menu</p>
              <button type="button" onClick={() => setMenuOpen(false)} className="btn-ghost px-3" aria-label="Close menu">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-6 flex flex-1 flex-col">
              {navItems}
            </div>
            {isDemo && (
              <button type="button" onClick={resetDemo} className="btn-ghost mb-2 w-full text-amber-300">
                <RotateCcw className="h-4 w-4" /> Reset demo data
              </button>
            )}
            <p className="pb-2 text-[10px] text-slate-600">Educational estimates only — not a medical device.</p>
          </div>
        </div>
      )}

      {/* Main content */}
      <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-10 lg:py-8">
        <div className="mx-auto max-w-6xl">
          {tab === 'dashboard' && <Dashboard onSelectSystem={selectSystemAndGo} onNavigate={go} />}
          {tab === 'twin' && <DigitalTwin focusSystem={focusSystem} />}
          {tab === 'journal' && <LifestyleJournal />}
          {tab === 'simulator' && <ImpactSimulator />}
          {tab === 'progress' && <Progress />}
        </div>
        <footer className="mx-auto mt-10 max-w-6xl border-t border-navy-700 pt-6 text-center">
          <p className="text-xs text-slate-500">
            BODYVERSE 360 — Your Life. Your Body. Your Digital Twin. Built for BETATHON 2026.
            {entries.length > 0 && ` ${entries.length} days recorded on this device.`}
          </p>
          <p className="mt-1 inline-flex items-center justify-center gap-1 text-[11px] text-slate-600">
            <Github className="h-3 w-3" /> Runs fully in your browser — no account, no external APIs.
          </p>
        </footer>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <Shell />
    </StoreProvider>
  );
}
