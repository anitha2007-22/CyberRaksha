/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { AppStateProvider, useAppState } from './context/AppStateContext';
import { AnalysisHistoryPage } from './pages/AnalysisHistoryPage';
import { AnalysisResultsPage } from './pages/AnalysisResultsPage';
import { AuthPage } from './pages/AuthPage';
import { DashboardPage } from './pages/DashboardPage';
import { LandingPage } from './pages/LandingPage';
import { PatternIntelligencePage } from './pages/PatternIntelligencePage';
import { SafeActionCenterPage } from './pages/SafeActionCenterPage';
import { SafetyLearningCenterPage } from './pages/SafetyLearningCenterPage';
import { ScamCaseManagerPage } from './pages/ScamCaseManagerPage';
import { ScamJourneyMapPage } from './pages/ScamJourneyMapPage';
import { ScamScannerPage } from './pages/ScamScannerPage';
import { UserSettingsPage } from './pages/UserSettingsPage';

function AppRouter() {
  const { route } = useAppState();

  switch (route) {
    case 'auth':
      return <AuthPage />;
    case 'dashboard':
      return <DashboardPage />;
    case 'scanner':
      return <ScamScannerPage />;
    case 'results':
      return <AnalysisResultsPage />;
    case 'journey':
      return <ScamJourneyMapPage />;
    case 'safe-action':
      return <SafeActionCenterPage />;
    case 'cases':
      return <ScamCaseManagerPage />;
    case 'patterns':
      return <PatternIntelligencePage />;
    case 'learning':
      return <SafetyLearningCenterPage />;
    case 'history':
      return <AnalysisHistoryPage />;
    case 'settings':
      return <UserSettingsPage />;
    case 'landing':
    default:
      return <LandingPage />;
  }
}

export default function App() {
  return (
    <AppStateProvider>
      <AppRouter />
    </AppStateProvider>
  );
}
