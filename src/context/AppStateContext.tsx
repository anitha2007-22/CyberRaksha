import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  DEFAULT_USER_SETTINGS,
  INITIAL_ANALYSES,
  DEFAULT_ANALYSIS,
  INITIAL_CASES,
  INITIAL_CHECKLIST,
  INITIAL_LEARNING_MODULES,
} from '../data/seedData';
import {
  AnalysisRecord,
  AppRoute,
  CaseStatus,
  LearningModule,
  SafeActionItem,
  ScamCase,
  UserSettings,
} from '../types';

interface AppStateContextValue {
  route: AppRoute;
  navigate: (route: AppRoute) => void;
  scannerInitialMode: 'text' | 'screenshot';
  openScanner: (mode?: 'text' | 'screenshot') => void;
  analyses: AnalysisRecord[];
  activeAnalysis: AnalysisRecord;
  selectAnalysis: (id: string, targetRoute?: AppRoute) => void;
  addAnalysis: (record: AnalysisRecord) => void;
  deleteAnalysis: (id: string) => void;
  clearAllAnalyses: () => void;
  cases: ScamCase[];
  createCase: (payload: {
    title: string;
    incidentDate: string;
    status: CaseStatus;
    notes: string;
    riskSummary?: string;
  }) => ScamCase;
  saveAnalysisAsCase: (analysis: AnalysisRecord) => ScamCase;
  updateCaseSummary: (caseId: string, summary: string) => void;
  updateCaseStatus: (caseId: string, status: CaseStatus) => void;
  addCaseTimelineNote: (caseId: string, event: string, detail: string) => void;
  checklist: SafeActionItem[];
  toggleChecklistItem: (id: string) => void;
  learningModules: LearningModule[];
  cycleModuleStatus: (id: string) => void;
  settings: UserSettings;
  updateSettings: (patch: Partial<UserSettings>) => void;
  totalBaselineCount: number;
  clearedBaseline: boolean;
}

const AppStateContext = createContext<AppStateContextValue | null>(null);

const STORAGE_KEY = 'cyberraksha_workspace_v1';

interface PersistedState {
  analyses: AnalysisRecord[];
  activeAnalysisId: string;
  cases: ScamCase[];
  checklist: SafeActionItem[];
  learningModules: LearningModule[];
  settings: UserSettings;
  clearedBaseline: boolean;
}

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      const hasDemoData = (parsed.analyses ?? []).some((a) => a.id === 'cr-892' || a.id === 'cr-891');
      const analyses = hasDemoData ? [] : (parsed.analyses ?? INITIAL_ANALYSES);
      const cases = hasDemoData ? [] : (parsed.cases ?? INITIAL_CASES);
      return {
        analyses,
        activeAnalysisId: analyses[0]?.id ?? '',
        cases,
        checklist: parsed.checklist ?? INITIAL_CHECKLIST,
        learningModules: parsed.learningModules ?? INITIAL_LEARNING_MODULES,
        settings: { ...DEFAULT_USER_SETTINGS, ...(parsed.settings ?? {}) },
        clearedBaseline: true,
      };
    }
  } catch {
    // Fallback to initial seed data
  }
  return {
    analyses: INITIAL_ANALYSES,
    activeAnalysisId: '',
    cases: INITIAL_CASES,
    checklist: INITIAL_CHECKLIST,
    learningModules: INITIAL_LEARNING_MODULES,
    settings: DEFAULT_USER_SETTINGS,
    clearedBaseline: true,
  };
}

function parseHashRoute(): AppRoute {
  const hash = window.location.hash.replace('#/', '').replace('#', '').trim();
  const valid: AppRoute[] = [
    'landing',
    'auth',
    'dashboard',
    'scanner',
    'results',
    'journey',
    'safe-action',
    'cases',
    'patterns',
    'learning',
    'history',
    'settings',
  ];
  return valid.includes(hash as AppRoute) ? (hash as AppRoute) : 'auth';
}

export const AppStateProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const initial = loadInitialState();
  const [route, setRoute] = useState<AppRoute>(() => parseHashRoute());
  const [scannerInitialMode, setScannerInitialMode] = useState<'text' | 'screenshot'>('text');
  const [analyses, setAnalyses] = useState<AnalysisRecord[]>(initial.analyses);
  const [activeAnalysisId, setActiveAnalysisId] = useState<string>(initial.activeAnalysisId);
  const [cases, setCases] = useState<ScamCase[]>(initial.cases);
  const [checklist, setChecklist] = useState<SafeActionItem[]>(initial.checklist);
  const [learningModules, setLearningModules] = useState<LearningModule[]>(
    initial.learningModules
  );
  const [settings, setSettings] = useState<UserSettings>(initial.settings);
  const [clearedBaseline, setClearedBaseline] = useState<boolean>(initial.clearedBaseline);
  const [transientAnalysis, setTransientAnalysis] = useState<AnalysisRecord | null>(null);

  useEffect(() => {
    const onHashChange = () => {
      setRoute(parseHashRoute());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    try {
      const payload: PersistedState = {
        analyses,
        activeAnalysisId,
        cases,
        checklist,
        learningModules,
        settings,
        clearedBaseline,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors
    }
  }, [analyses, activeAnalysisId, cases, checklist, learningModules, settings, clearedBaseline]);

  const navigate = (nextRoute: AppRoute) => {
    setRoute(nextRoute);
    window.location.hash = `#/${nextRoute}`;
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const openScanner = (mode: 'text' | 'screenshot' = 'text') => {
    setScannerInitialMode(mode);
    navigate('scanner');
  };

  const selectAnalysis = (id: string, targetRoute: AppRoute = 'results') => {
    setTransientAnalysis(null);
    setActiveAnalysisId(id);
    navigate(targetRoute);
  };

  const addAnalysis = (record: AnalysisRecord) => {
    if (settings.saveHistoryLocally) {
      setAnalyses((prev) => [record, ...prev]);
      setActiveAnalysisId(record.id);
      setTransientAnalysis(null);
    } else {
      setTransientAnalysis(record);
    }
  };

  const deleteAnalysis = (id: string) => {
    setAnalyses((prev) => {
      const next = prev.filter((item) => item.id !== id);
      if (activeAnalysisId === id && next.length > 0) {
        setActiveAnalysisId(next[0].id);
      }
      return next;
    });
  };

  const clearAllAnalyses = () => {
    setAnalyses([]);
    setClearedBaseline(true);
  };

  const createCase = (payload: {
    title: string;
    incidentDate: string;
    status: CaseStatus;
    notes: string;
    riskSummary?: string;
  }): ScamCase => {
    const num = 205 + cases.length;
    const formattedDate = new Date(payload.incidentDate || Date.now()).toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
    const newCase: ScamCase = {
      id: `case-${Date.now()}`,
      code: `CASE #CR-${num}`,
      title: payload.title.trim() || 'Untitled Incident Case',
      incidentDate: payload.incidentDate || new Date().toISOString().slice(0, 10),
      displayDate: formattedDate,
      status: payload.status,
      riskSummary: payload.riskSummary || 'User Documented Incident',
      notes: payload.notes.trim(),
      timeline: [
        {
          timestamp: `${formattedDate}, ${new Date().toTimeString().slice(0, 5)}`,
          event: 'Case Logged',
          detail: payload.notes.trim() || 'Incident logged in ScamCase Manager.',
          tone: 'primary',
        },
      ],
    };
    setCases((prev) => [newCase, ...prev]);
    return newCase;
  };

  const saveAnalysisAsCase = (analysis: AnalysisRecord): ScamCase => {
    const existing = cases.find((c) => c.notes.includes(analysis.code));
    if (existing) return existing;
    const num = 205 + cases.length;
    const today = new Date();
    const displayDate = today.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
    const newCase: ScamCase = {
      id: `case-${Date.now()}`,
      code: `CASE #CR-${num}`,
      title: `${analysis.scamCategory}`,
      incidentDate: today.toISOString().slice(0, 10),
      displayDate,
      status: analysis.riskLevel === 'Low' ? 'Resolved' : 'Open',
      riskSummary: `Risk Score: ${analysis.riskScore}/100 (${analysis.riskLevel})`,
      notes: `Linked from ${analysis.code}: ${analysis.fullMessage}`,
      timeline: [
        {
          timestamp: analysis.timestamp,
          event: 'CyberRaksha Scan',
          detail: `Flagged ${analysis.riskLevel} Risk (${analysis.riskScore}/100). ${analysis.summary}`,
          tone: 'primary',
        },
        {
          timestamp: `${displayDate}, ${today.toTimeString().slice(0, 5)}`,
          event: 'Saved to ScamCase Manager',
          detail: `Preserved evidence for ${analysis.scamCategory} (${analysis.detectedLanguage}).`,
          tone: 'secondary',
        },
      ],
    };
    setCases((prev) => [newCase, ...prev]);
    return newCase;
  };

  const updateCaseSummary = (caseId: string, summary: string) => {
    setCases((prev) =>
      prev.map((c) => (c.id === caseId ? { ...c, generatedSummary: summary } : c))
    );
  };

  const updateCaseStatus = (caseId: string, status: CaseStatus) => {
    setCases((prev) => prev.map((c) => (c.id === caseId ? { ...c, status } : c)));
  };

  const addCaseTimelineNote = (caseId: string, event: string, detail: string) => {
    const now = new Date();
    const ts = `${now.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    })}, ${now.toTimeString().slice(0, 5)}`;
    setCases((prev) =>
      prev.map((c) =>
        c.id === caseId
          ? {
              ...c,
              timeline: [...c.timeline, { timestamp: ts, event, detail, tone: 'secondary' }],
            }
          : c
      )
    );
  };

  const toggleChecklistItem = (id: string) => {
    setChecklist((prev) =>
      prev.map((item) => (item.id === id ? { ...item, checked: !item.checked } : item))
    );
  };

  const cycleModuleStatus = (id: string) => {
    const order: LearningModule['status'][] = ['Not Started', 'In Progress', 'Completed'];
    setLearningModules((prev) =>
      prev.map((mod) => {
        if (mod.id !== id) return mod;
        const nextIdx = (order.indexOf(mod.status) + 1) % order.length;
        return { ...mod, status: order[nextIdx] };
      })
    );
  };

  const updateSettings = (patch: Partial<UserSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  };

  const activeAnalysis =
    transientAnalysis ??
    analyses.find((a) => a.id === activeAnalysisId) ??
    analyses[0] ??
    DEFAULT_ANALYSIS;

  // Match the 142 sample telemetry count initially, adjusting as analyses are added or cleared
  const extraCount = analyses.length - INITIAL_ANALYSES.length;
  const totalBaselineCount = clearedBaseline ? analyses.length : Math.max(analyses.length, 142 + extraCount);

  return (
    <AppStateContext.Provider
      value={{
        route,
        navigate,
        scannerInitialMode,
        openScanner,
        analyses,
        activeAnalysis,
        selectAnalysis,
        addAnalysis,
        deleteAnalysis,
        clearAllAnalyses,
        cases,
        createCase,
        saveAnalysisAsCase,
        updateCaseSummary,
        updateCaseStatus,
        addCaseTimelineNote,
        checklist,
        toggleChecklistItem,
        learningModules,
        cycleModuleStatus,
        settings,
        updateSettings,
        totalBaselineCount,
        clearedBaseline,
      }}
    >
      {children}
    </AppStateContext.Provider>
  );
};

export function useAppState(): AppStateContextValue {
  const ctx = useContext(AppStateContext);
  if (!ctx) {
    throw new Error('useAppState must be used within AppStateProvider');
  }
  return ctx;
}
