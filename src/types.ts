export type AppRoute =
  | 'landing'
  | 'auth'
  | 'dashboard'
  | 'scanner'
  | 'results'
  | 'journey'
  | 'safe-action'
  | 'cases'
  | 'patterns'
  | 'learning'
  | 'history'
  | 'settings';

export type RiskLevel = 'Low' | 'Medium' | 'High' | 'Critical';

export interface HighlightedPhrase {
  text: string;
  category: 'impersonation' | 'urgency';
  reason: string;
}

export interface RiskIndicator {
  title: string;
  points: number;
  severity: 'danger' | 'warning' | 'secondary';
  explanation: string;
}

export interface JourneyStageData {
  riskLabel: string;
  summary: string;
  evidence: string;
  details: string;
}

export interface ScamJourneyFlow {
  stage1Impersonation: JourneyStageData;
  stage2Pressure: JourneyStageData;
  stage3Action: JourneyStageData;
  stage4Harm: JourneyStageData;
  stage5Intervention: JourneyStageData;
}

export interface AnalysisRecord {
  id: string;
  code: string;
  timestamp: string;
  snippet: string;
  fullMessage: string;
  riskScore: number;
  riskLevel: RiskLevel;
  detectedLanguage: string;
  shortLanguage: string;
  scamCategory: string;
  confidence: number;
  confidenceLabel: string;
  summary: string;
  uncertaintyNote: string;
  highlightedPhrases: HighlightedPhrase[];
  indicators: RiskIndicator[];
  manipulationTactics: string;
  requestedAction: string;
  potentialHarm: string;
  safeActions: string[];
  journey: ScamJourneyFlow;
}

export interface CaseTimelineItem {
  timestamp: string;
  event: string;
  detail: string;
  tone?: 'primary' | 'secondary' | 'warning';
}

export type CaseStatus = 'Open' | 'Reviewing' | 'Resolved';

export interface ScamCase {
  id: string;
  code: string;
  title: string;
  incidentDate: string;
  displayDate: string;
  status: CaseStatus;
  riskSummary: string;
  notes: string;
  timeline: CaseTimelineItem[];
  generatedSummary?: string;
}

export interface SafeActionItem {
  id: string;
  title: string;
  description: string;
  checked: boolean;
}

export interface LearningModule {
  id: string;
  icon: string;
  title: string;
  description: string;
  status: 'Completed' | 'In Progress' | 'Not Started';
  keyTakeaway: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: { label: string; text: string; isCorrect: boolean }[];
  correctFeedback: string;
  wrongFeedback: string;
}

export interface UserSettings {
  fullName: string;
  email: string;
  defaultLanguage: string;
  autoRedactPhones: boolean;
  saveHistoryLocally: boolean;
}
