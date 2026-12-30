import { useCallback, useEffect, useState } from 'react';
import { CalendarCheck, Layers, Mic, Map, Settings, Plus } from 'lucide-react';
import type {
  AppSettings,
  Card,
  DailyLog,
  FrictionNote,
  LanguageCode,
  Objective,
  ShadowingTake
} from './types/models';
import {
  calculateStreak,
  createDefaultSettings,
  db,
  getOrCreateTodayLog,
  isFrenchUnlocked
} from './adapters/storageAdapter';
import { ensureSeededDatabase } from './data/seedService';
import { TodayScreen } from './components/TodayScreen';
import { StudyScreen } from './components/StudyScreen';
import { VocalLabScreen } from './components/VocalLabScreen';
import { CurriculumScreen } from './components/CurriculumScreen';
import { SettingsScreen } from './components/SettingsScreen';
import { FrictionModal } from './components/FrictionModal';

type TabId = 'today' | 'study' | 'vocal' | 'curriculum' | 'settings';

export default function App() {
  const [ready, setReady] = useState(false);
  const [activeTab, setActiveTab] = useState<TabId>('today');
  const [studyLang, setStudyLang] = useState<LanguageCode>('it');
  const [curriculumSubTab, setCurriculumSubTab] = useState<'map' | 'phonetics' | 'shield' | 'diagnostics'>('map');
  const [frictionOpen, setFrictionOpen] = useState(false);

  const [settings, setSettings] = useState<AppSettings>(() => createDefaultSettings());
  const [todayLog, setTodayLog] = useState<DailyLog | null>(null);
  const [streak, setStreak] = useState(0);
  const [cards, setCards] = useState<Card[]>([]);
  const [objectives, setObjectives] = useState<Objective[]>([]);
  const [frictionNotes, setFrictionNotes] = useState<FrictionNote[]>([]);
  const [takes, setTakes] = useState<ShadowingTake[]>([]);

  const loadAll = useCallback(async () => {
    const [storedSettings, allCards, allObjectives, allLogs, allFrictions, allTakes] = await Promise.all([
      db.settings.get('singleton'),
      db.cards.toArray(),
      db.objectives.toArray(),
      db.dailyLogs.toArray(),
      db.frictionNotes.toArray(),
      db.shadowingTakes.toArray()
    ]);

    const currentSettings = storedSettings ?? createDefaultSettings();
    const log = await getOrCreateTodayLog(currentSettings.dailyMode);

    setSettings(currentSettings);
    setCards(allCards);
    setObjectives(allObjectives);
    setTodayLog(log);
    setStreak(calculateStreak(allLogs));
    setFrictionNotes(allFrictions);
    setTakes(allTakes);
  }, []);

  useEffect(() => {
    let mounted = true;
    (async () => {
      await ensureSeededDatabase();
      await loadAll();
      if (mounted) setReady(true);
    })();
    return () => {
      mounted = false;
    };
  }, [loadAll]);

  const frenchUnlocked = isFrenchUnlocked(settings, objectives);

  const navItems: { id: TabId; label: string; icon: typeof CalendarCheck }[] = [
    { id: 'today', label: 'Hoy', icon: CalendarCheck },
    { id: 'study', label: 'Estudio', icon: Layers },
    { id: 'vocal', label: 'Voz', icon: Mic },
    { id: 'curriculum', label: 'Mapa', icon: Map },
    { id: 'settings', label: 'Ajustes', icon: Settings }
  ];

  if (!ready || !todayLog) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-200 flex items-center justify-center p-6">
        <div className="text-center space-y-2">
          <div className="w-8 h-8 rounded-full border-2 border-indigo-500 border-t-transparent animate-spin mx-auto" />
          <p className="text-sm font-semibold text-slate-300">Preparando PoliOS offline...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      {/* Cabecera superior compacta (escritorio + móvil) */}
      <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-slate-950/90 backdrop-blur">
        <div className="max-w-3xl mx-auto px-4 h-14 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <img src="./icons/icon-192.png" alt="PoliOS" className="w-8 h-8 rounded-lg" />
            <div className="leading-tight">
              <span className="font-extrabold text-sm sm:text-base text-white tracking-tight">PoliOS</span>
              <span className="hidden sm:inline text-xs text-slate-400 ml-2">Plan Dual y Trilingüe · Offline</span>
            </div>
          </div>

          {/* Navegación escritorio */}
          <nav className="hidden sm:flex items-center gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                    active ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white hover:bg-slate-800'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Contenido principal */}
      <main className="flex-1 max-w-3xl w-full mx-auto px-4 pt-4 pb-28 sm:pb-12">
        {activeTab === 'today' && (
          <TodayScreen
            settings={settings}
            todayLog={todayLog}
            streak={streak}
            cards={cards}
            frenchUnlocked={frenchUnlocked}
            onStartStudy={(lang) => {
              setStudyLang(lang);
              setActiveTab('study');
            }}
            onOpenDiagnostics={() => {
              setCurriculumSubTab('diagnostics');
              setActiveTab('curriculum');
            }}
            onDataChanged={() => void loadAll()}
          />
        )}

        {activeTab === 'study' && (
          <StudyScreen
            initialLang={studyLang}
            settings={settings}
            todayLog={todayLog}
            cards={cards}
            frictionNotes={frictionNotes}
            frenchUnlocked={frenchUnlocked}
            onDataChanged={() => void loadAll()}
          />
        )}

        {activeTab === 'vocal' && (
          <VocalLabScreen
            settings={settings}
            cards={cards}
            takes={takes}
            frenchUnlocked={frenchUnlocked}
            onDataChanged={() => void loadAll()}
          />
        )}

        {activeTab === 'curriculum' && (
          <CurriculumScreen
            settings={settings}
            objectives={objectives}
            frenchUnlocked={frenchUnlocked}
            initialSubTab={curriculumSubTab}
            onDataChanged={() => void loadAll()}
          />
        )}

        {activeTab === 'settings' && (
          <SettingsScreen cards={cards} onDataChanged={() => void loadAll()} />
        )}
      </main>

      {/* Botón flotante universal + Fricción */}
      <button
        type="button"
        onClick={() => setFrictionOpen(true)}
        className="fixed right-4 bottom-20 sm:bottom-6 z-40 flex items-center gap-1.5 px-4 py-3 rounded-full bg-amber-500 hover:bg-amber-400 active:scale-95 text-slate-950 font-extrabold text-sm shadow-xl shadow-amber-500/20"
        aria-label="Añadir nota de fricción"
      >
        <Plus className="w-4 h-4 stroke-[3]" />
        Fricción
      </button>

      {/* Barra inferior fija para una mano en móvil */}
      <nav className="sm:hidden fixed bottom-0 inset-x-0 z-30 border-t border-slate-800 bg-slate-950/95 backdrop-blur safe-bottom">
        <div className="grid grid-cols-5 h-16">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`flex flex-col items-center justify-center gap-1 text-[11px] font-bold transition ${
                  active ? 'text-indigo-400' : 'text-slate-400'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      <FrictionModal
        isOpen={frictionOpen}
        frenchUnlocked={frenchUnlocked}
        onClose={() => setFrictionOpen(false)}
        onSaved={() => void loadAll()}
      />
    </div>
  );
}
