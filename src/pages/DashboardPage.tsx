import React from 'react';
import { WorkspaceLayout } from '../components/WorkspaceLayout';
import { useAppState } from '../context/AppStateContext';
import { RiskLevel } from '../types';

function RiskPill({ level, score }: { level: RiskLevel; score: number }) {
  if (level === 'Critical' || level === 'High') {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-error-container text-on-error-container font-label text-label-sm whitespace-nowrap">
        <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
          gpp_maybe
        </span>
        {level} ({score})
      </span>
    );
  }
  if (level === 'Medium') {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-tertiary-container text-on-tertiary-container font-label text-label-sm whitespace-nowrap">
        <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
          warning
        </span>
        Medium ({score})
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-secondary-container text-on-secondary-container font-label text-label-sm whitespace-nowrap">
      <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
        check_circle
      </span>
      Low ({score})
    </span>
  );
}

function ThreatSeverityGauge({
  score,
  level,
  category,
  onInspect,
}: {
  score: number;
  level: RiskLevel;
  category: string;
  onInspect: () => void;
}) {
  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  const progress = Math.max(0, Math.min(100, score));
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  let strokeColor = 'var(--color-secondary, #10b981)';
  if (level === 'High' || level === 'Critical') {
    strokeColor = 'var(--color-danger, #ef4444)';
  } else if (level === 'Medium') {
    strokeColor = 'var(--color-warning, #f59e0b)';
  }

  return (
    <section className="bg-surface-container border border-outline-variant rounded-md p-6 flex flex-col justify-between gap-4">
      <div className="flex items-center justify-between">
        <h2 className="font-headline text-headline-sm text-on-surface">Threat Severity Gauge</h2>
        <span className="font-mono text-mono-xs text-outline">DYNAMIC</span>
      </div>

      <div className="relative flex items-center justify-center my-1">
        <svg className="w-36 h-36 transform -rotate-90" viewBox="0 0 140 140" aria-label={`Risk score gauge: ${score} out of 100`}>
          <circle
            cx="70"
            cy="70"
            r={radius}
            className="stroke-surface-container-highest"
            strokeWidth="12"
            fill="transparent"
          />
          <circle
            cx="70"
            cy="70"
            r={radius}
            stroke={strokeColor}
            strokeWidth="12"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            fill="transparent"
            className="transition-all duration-1000 ease-out"
          />
        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="font-headline text-display-sm text-on-surface tabular-nums">{score}</span>
          <span
            className={`font-label text-label-xs font-bold mt-0.5 px-2 py-0.5 rounded ${
              level === 'Critical' || level === 'High'
                ? 'bg-error-container text-on-error-container'
                : level === 'Medium'
                ? 'bg-tertiary-container text-on-tertiary-container'
                : 'bg-secondary-container text-on-secondary-container'
            }`}
          >
            {level}
          </span>
        </div>
      </div>

      <div className="flex flex-col gap-1 pt-3 border-t border-outline-variant">
        <span className="font-label text-label-xs text-outline">LATEST SCAN CATEGORY</span>
        <div className="flex items-center justify-between gap-2">
          <span className="font-title text-title-sm text-on-surface truncate">{category}</span>
          <button
            type="button"
            onClick={onInspect}
            className="font-label text-label-xs text-primary hover:underline shrink-0"
          >
            Inspect →
          </button>
        </div>
      </div>
    </section>
  );
}

export const DashboardPage: React.FC = () => {
  const { navigate, openScanner, analyses, activeAnalysis, selectAnalysis, cases, settings } = useAppState();

  const firstName = settings.fullName.trim() || 'User';

  const lowCount = analyses.filter((a) => a.riskLevel === 'Low').length;
  const medCount = analyses.filter((a) => a.riskLevel === 'Medium').length;
  const highCount = analyses.filter((a) => a.riskLevel === 'High').length;
  const critCount = analyses.filter((a) => a.riskLevel === 'Critical').length;

  const totalAnalyses = analyses.length;
  const highRiskTotal = highCount + critCount;
  const distTotal = Math.max(1, totalAnalyses);
  const pct = (val: number) => Math.round((val / distTotal) * 100);
  const highRiskPct = totalAnalyses === 0 ? '0.0' : ((highRiskTotal / distTotal) * 100).toFixed(1);

  const openCasesCount = cases.filter((c) => c.status === 'Open').length;
  const reviewingCasesCount = cases.filter((c) => c.status === 'Reviewing').length;

  const recentRows = analyses.slice(0, 4);

  return (
    <WorkspaceLayout
      activeNav="dashboard"
      title="Overview"
      subtitle="Safety Workspace • Scam Journey Telemetry"
      headerAction={
        <button
          type="button"
          onClick={() => openScanner('text')}
          className="inline-flex items-center gap-2 px-4 py-2 rounded bg-primary-container text-on-primary-container font-label text-label-lg hover:bg-primary hover:text-on-primary transition-colors whitespace-nowrap"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            radar
          </span>
          <span>Scan a Message</span>
        </button>
      }
    >
      {/* Welcome Banner */}
      <section className="bg-surface-container border border-outline-variant rounded-lg p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="font-headline text-headline-lg text-on-surface">
            Welcome back, {firstName}
          </h2>
          <p className="font-body text-body-md text-on-surface-variant mt-1">
            Review recent threat analyses, inspect Scam Journey patterns, or scan a new suspicious
            message.
          </p>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => navigate('journey')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded bg-surface-container-high border border-outline-variant text-on-surface font-label text-label-lg hover:border-primary transition-colors whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-title-md text-primary" aria-hidden="true">
              route
            </span>
            <span>Latest Scam Journey</span>
          </button>
        </div>
      </section>

      {/* KPI Metrics */}
      <section aria-label="Key safety metrics" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <article className="bg-surface-container border border-outline-variant rounded-md p-5 flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <span className="font-label text-label-md text-on-surface-variant">Total Analyses</span>
            <span className="material-symbols-outlined text-primary" aria-hidden="true">
              analytics
            </span>
          </div>
          <p className="font-headline text-display-md-mobile text-on-surface tabular-nums">
            {totalAnalyses}
          </p>
          <p className="font-body text-body-sm text-secondary">
            {totalAnalyses === 0 ? 'No scans recorded yet' : 'Recorded in workspace'}
          </p>
        </article>

        <article className="bg-surface-container border border-outline-variant rounded-md p-5 flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <span className="font-label text-label-md text-on-surface-variant">
              High-Risk Detected
            </span>
            <span className="material-symbols-outlined text-danger" aria-hidden="true">
              gpp_maybe
            </span>
          </div>
          <p className="font-headline text-display-md-mobile text-on-surface tabular-nums">
            {highRiskTotal}
          </p>
          <p className="font-body text-body-sm text-error">
            {totalAnalyses === 0 ? '0.0%' : `${highRiskPct}%`} flagged High or Critical
          </p>
        </article>

        <article className="bg-surface-container border border-outline-variant rounded-md p-5 flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <span className="font-label text-label-md text-on-surface-variant">Recent Activity</span>
            <span className="material-symbols-outlined text-warning" aria-hidden="true">
              schedule
            </span>
          </div>
          <p className="font-headline text-display-md-mobile text-on-surface tabular-nums">
            {totalAnalyses}
          </p>
          <p className="font-body text-body-sm text-on-surface-variant">
            {totalAnalyses === 0 ? 'Ready for first scan' : 'Messages scanned'}
          </p>
        </article>

        <article className="bg-surface-container border border-outline-variant rounded-md p-5 flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <span className="font-label text-label-md text-on-surface-variant">Open Scam Cases</span>
            <span className="material-symbols-outlined text-secondary" aria-hidden="true">
              folder_open
            </span>
          </div>
          <p className="font-headline text-display-md-mobile text-on-surface tabular-nums">
            {cases.length}
          </p>
          <p className="font-body text-body-sm text-on-surface-variant">
            {reviewingCasesCount} reviewing • {openCasesCount} open
          </p>
        </article>
      </section>

      {/* Quick Actions */}
      <section aria-label="Quick actions" className="flex flex-col gap-4">
        <h2 className="font-headline text-headline-sm text-on-surface">Quick Actions</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <button
            type="button"
            onClick={() => openScanner('text')}
            className="bg-surface-container-low border border-outline-variant rounded-md p-5 flex flex-col gap-3 hover:bg-surface-container-high hover:border-primary transition-colors text-left"
          >
            <div className="flex items-center justify-between w-full">
              <span className="material-symbols-outlined text-primary-container" aria-hidden="true">
                subject
              </span>
              <span className="material-symbols-outlined text-outline" aria-hidden="true">
                arrow_forward
              </span>
            </div>
            <div>
              <h3 className="font-title text-title-lg text-on-surface">Scan a Message</h3>
              <p className="font-body text-body-sm text-on-surface-variant mt-1">
                Analyze suspicious SMS, WhatsApp, or email text.
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => openScanner('screenshot')}
            className="bg-surface-container-low border border-outline-variant rounded-md p-5 flex flex-col gap-3 hover:bg-surface-container-high hover:border-primary transition-colors text-left"
          >
            <div className="flex items-center justify-between w-full">
              <span className="material-symbols-outlined text-primary-container" aria-hidden="true">
                screenshot_monitor
              </span>
              <span className="material-symbols-outlined text-outline" aria-hidden="true">
                arrow_forward
              </span>
            </div>
            <div>
              <h3 className="font-title text-title-lg text-on-surface">Analyze a Screenshot</h3>
              <p className="font-body text-body-sm text-on-surface-variant mt-1">
                Extract OCR text from chat or payment screenshots.
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => navigate('cases')}
            className="bg-surface-container-low border border-outline-variant rounded-md p-5 flex flex-col gap-3 hover:bg-surface-container-high hover:border-primary transition-colors text-left"
          >
            <div className="flex items-center justify-between w-full">
              <span className="material-symbols-outlined text-warning" aria-hidden="true">
                folder_managed
              </span>
              <span className="material-symbols-outlined text-outline" aria-hidden="true">
                arrow_forward
              </span>
            </div>
            <div>
              <h3 className="font-title text-title-lg text-on-surface">View Scam Cases</h3>
              <p className="font-body text-body-sm text-on-surface-variant mt-1">
                Organize evidence timelines and incident summaries.
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => navigate('learning')}
            className="bg-surface-container-low border border-outline-variant rounded-md p-5 flex flex-col gap-3 hover:bg-surface-container-high hover:border-secondary transition-colors text-left"
          >
            <div className="flex items-center justify-between w-full">
              <span className="material-symbols-outlined text-secondary" aria-hidden="true">
                school
              </span>
              <span className="material-symbols-outlined text-outline" aria-hidden="true">
                arrow_forward
              </span>
            </div>
            <div>
              <h3 className="font-title text-title-lg text-on-surface">Learn Digital Safety</h3>
              <p className="font-body text-body-sm text-on-surface-variant mt-1">
                Practice spotting OTP, UPI, and job-offer traps.
              </p>
            </div>
          </button>
        </div>
      </section>

      {/* Gauge + Risk Distribution + Recent Alerts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Threat Severity Gauge Card */}
        <div className="lg:col-span-4">
          <ThreatSeverityGauge
            score={activeAnalysis.riskScore}
            level={activeAnalysis.riskLevel}
            category={activeAnalysis.scamCategory}
            onInspect={() => selectAnalysis(activeAnalysis.id, 'results')}
          />
        </div>

        {/* Risk Distribution Card */}
        <section className="lg:col-span-4 bg-surface-container border border-outline-variant rounded-md p-6 flex flex-col gap-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-headline text-headline-sm text-on-surface">Risk Distribution</h2>
              <p className="font-body text-body-sm text-on-surface-variant">
                Breakdown of {totalAnalyses} analyses
              </p>
            </div>
            <span className="font-mono text-mono-xs text-outline">WORKSPACE</span>
          </div>

          <div className="flex flex-col gap-3.5">
            <div className="flex flex-col gap-1">
              <div className="flex items-center justify-between font-label text-label-md">
                <span className="flex items-center gap-1.5 text-secondary">
                  <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
                    check_circle
                  </span>{' '}
                  Low
                </span>
                <span className="font-mono text-on-surface tabular-nums">
                  {lowCount} ({totalAnalyses === 0 ? 0 : pct(lowCount)}%)
                </span>
              </div>
              <div className="h-2.5 w-full rounded-full bg-surface-container-lowest border border-outline-variant/40 overflow-hidden">
                <div
                  className="h-full bg-secondary rounded-full"
                  style={{ width: `${totalAnalyses === 0 ? 0 : pct(lowCount)}%` }}
                />
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <div className="flex items-center justify-between font-label text-label-md">
                <span className="flex items-center gap-1.5 text-warning">
                  <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
                    warning
                  </span>{' '}
                  Medium
                </span>
                <span className="font-mono text-on-surface tabular-nums">
                  {medCount} ({totalAnalyses === 0 ? 0 : pct(medCount)}%)
                </span>
              </div>
              <div className="h-2.5 w-full rounded-full bg-surface-container-lowest border border-outline-variant/40 overflow-hidden">
                <div
                  className="h-full bg-tertiary-container rounded-full"
                  style={{ width: `${totalAnalyses === 0 ? 0 : pct(medCount)}%` }}
                />
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <div className="flex items-center justify-between font-label text-label-md">
                <span className="flex items-center gap-1.5 text-danger">
                  <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
                    error
                  </span>{' '}
                  High
                </span>
                <span className="font-mono text-on-surface tabular-nums">
                  {highCount} ({totalAnalyses === 0 ? 0 : pct(highCount)}%)
                </span>
              </div>
              <div className="h-2.5 w-full rounded-full bg-surface-container-lowest border border-outline-variant/40 overflow-hidden">
                <div
                  className="h-full bg-danger rounded-full"
                  style={{ width: `${totalAnalyses === 0 ? 0 : pct(highCount)}%` }}
                />
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <div className="flex items-center justify-between font-label text-label-md">
                <span className="flex items-center gap-1.5 text-error">
                  <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
                    gpp_maybe
                  </span>{' '}
                  Critical
                </span>
                <span className="font-mono text-on-surface tabular-nums">
                  {critCount} ({totalAnalyses === 0 ? 0 : pct(critCount)}%)
                </span>
              </div>
              <div className="h-2.5 w-full rounded-full bg-surface-container-lowest border border-outline-variant/40 overflow-hidden">
                <div
                  className="h-full bg-error-container rounded-full"
                  style={{ width: `${totalAnalyses === 0 ? 0 : pct(critCount)}%` }}
                />
              </div>
            </div>
          </div>
        </section>

        {/* Recent Alerts Card */}
        <section className="lg:col-span-4 bg-surface-container border border-outline-variant rounded-lg p-6 flex flex-col gap-4">
          <h2 className="font-headline text-headline-sm text-on-surface">
            Recent Alerts &amp; Safety Tips
          </h2>
          <div className="flex flex-col gap-3">
            <div className="bg-surface-container-low border border-outline-variant rounded p-3.5 flex items-start gap-3">
              <span className="material-symbols-outlined text-warning shrink-0" aria-hidden="true">
                campaign
              </span>
              <div>
                <p className="font-title text-title-md text-on-surface">
                  Regional Tanglish KYC Wave
                </p>
                <p className="font-body text-body-sm text-on-surface-variant mt-0.5">
                  Messages mixing Tamil &amp; English urge immediate PAN/KYC updates via shortened
                  links.
                </p>
              </div>
            </div>
            <div className="bg-surface-container-low border border-outline-variant rounded p-3.5 flex items-start gap-3">
              <span className="material-symbols-outlined text-secondary shrink-0" aria-hidden="true">
                tips_and_updates
              </span>
              <div>
                <p className="font-title text-title-md text-on-surface">
                  Verify via Official Apps Only
                </p>
                <p className="font-body text-body-sm text-on-surface-variant mt-0.5">
                  Never tap links inside SMS alerts. Open your bank&apos;s verified mobile app
                  directly.
                </p>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Recent Analysis History */}
      <section className="bg-surface-container border border-outline-variant rounded-lg p-6 flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h2 className="font-headline text-headline-sm text-on-surface">Recent Analysis History</h2>
          <button
            type="button"
            onClick={() => navigate('history')}
            className="font-label text-label-md text-primary hover:underline"
          >
            View All History
          </button>
        </div>
        {recentRows.length === 0 ? (
          <div className="p-8 text-center bg-surface-container-low rounded border border-outline-variant flex flex-col items-center gap-3">
            <p className="font-body text-body-md text-on-surface-variant">
              No scans recorded yet. Run a message analysis to get started.
            </p>
            <button
              type="button"
              onClick={() => openScanner('text')}
              className="px-4 py-2 rounded bg-primary-container text-on-primary-container font-label text-label-md hover:bg-primary hover:text-on-primary transition-colors"
            >
              Scan a Message
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-outline-variant font-label text-label-md text-on-surface-variant">
                  <th className="py-3 pr-4">Message Snippet</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Language</th>
                  <th className="py-3 px-4">Risk Level</th>
                  <th className="py-3 pl-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant font-body text-body-md">
                {recentRows.map((row) => (
                  <tr key={row.id}>
                    <td className="py-3.5 pr-4 text-on-surface max-w-xs truncate">{row.snippet}</td>
                    <td className="py-3.5 px-4 text-on-surface-variant">{row.scamCategory}</td>
                    <td className="py-3.5 px-4 text-on-surface-variant">{row.shortLanguage}</td>
                    <td className="py-3.5 px-4">
                      <RiskPill level={row.riskLevel} score={row.riskScore} />
                    </td>
                    <td className="py-3.5 pl-4 text-right">
                      <button
                        type="button"
                        onClick={() => selectAnalysis(row.id, 'results')}
                        className="font-label text-label-md text-primary hover:underline"
                      >
                        Inspect
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Quick Scan Floating Action Button */}
      <button
        type="button"
        onClick={() => openScanner('text')}
        className="fixed bottom-6 right-6 z-40 inline-flex items-center gap-2.5 px-5 py-3.5 rounded-full bg-primary-container text-on-primary-container font-label text-label-lg shadow-xl hover:bg-primary hover:text-on-primary transition-all duration-surface-enter focus:outline-none focus:ring-4 focus:ring-primary-container/40"
        aria-label="Quick Scan Message"
      >
        <span className="material-symbols-outlined text-headline-sm animate-pulse" aria-hidden="true">
          radar
        </span>
        <span className="font-headline font-bold">Quick Scan</span>
      </button>
    </WorkspaceLayout>
  );
};
