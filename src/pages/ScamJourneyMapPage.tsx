import React, { useState } from 'react';
import { WorkspaceLayout } from '../components/WorkspaceLayout';
import { useAppState } from '../context/AppStateContext';
import { PARTIAL_EVIDENCE_JOURNEY, DEFAULT_ANALYSIS } from '../data/seedData';

export const ScamJourneyMapPage: React.FC = () => {
  const { analyses, activeAnalysis, selectAnalysis, navigate } = useAppState();
  const [scenarioKey, setScenarioKey] = useState<string>(activeAnalysis?.id ?? 'default-scan');
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});

  const isPartial = scenarioKey === 'partial';
  const currentRecord =
    analyses.find((a) => a.id === scenarioKey) ?? activeAnalysis ?? DEFAULT_ANALYSIS;

  const displayMessage = isPartial
    ? PARTIAL_EVIDENCE_JOURNEY.message
    : `"${currentRecord.fullMessage}"`;
  const journey = isPartial ? PARTIAL_EVIDENCE_JOURNEY.journey : currentRecord.journey;

  const toggleDetail = (key: string) => {
    setExpanded((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleScenarioChange = (val: string) => {
    setScenarioKey(val);
    setExpanded({});
    if (val !== 'partial') {
      selectAnalysis(val, 'journey');
    }
  };

  return (
    <WorkspaceLayout
      activeNav="journey"
      title="Scam Journey Map"
      subtitle="Five-stage manipulation & intervention flow"
      headerAction={
        <select
          value={scenarioKey}
          onChange={(e) => handleScenarioChange(e.target.value)}
          aria-label="Select sample message journey"
          className="rounded bg-surface-container-lowest border border-outline-variant text-on-surface font-label text-label-md px-3 py-2 focus:border-primary-container max-w-xs"
        >
          {analyses.map((a, idx) => (
            <option key={a.id} value={a.id}>
              {idx === 0
                ? `Sample 1: ${a.scamCategory} (${a.code})`
                : `${a.scamCategory} (${a.code})`}
            </option>
          ))}
          <option value="partial">Sample 2: Ambiguous Forward (Partial Evidence)</option>
        </select>
      }
    >
      {/* Source Message Bar */}
      <section className="bg-surface-container border border-outline-variant rounded-lg p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-col gap-1 min-w-0">
          <span className="font-label text-label-sm text-primary">ANALYZED MESSAGE</span>
          <p className="font-mono text-mono-md text-on-surface break-words">{displayMessage}</p>
        </div>
        <button
          type="button"
          onClick={() => navigate('results')}
          className="shrink-0 inline-flex items-center gap-2 px-4 py-2 rounded bg-surface-container-high border border-outline-variant text-on-surface font-label text-label-md hover:border-primary whitespace-nowrap"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            assessment
          </span>
          <span>Full Results</span>
        </button>
      </section>

      {/* 5-Stage Horizontal Scam Journey Flow */}
      <section
        aria-label="Five-stage Scam Journey visualization"
        className="grid grid-cols-1 xl:grid-cols-5 gap-4 items-stretch"
      >
        {/* Stage 1: Impersonation */}
        <article className="bg-surface-container border border-outline-variant rounded-lg p-4 flex flex-col justify-between gap-4">
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <span className="w-10 h-10 rounded bg-surface-container-high border border-outline-variant flex items-center justify-center text-primary shrink-0">
                <span className="material-symbols-outlined" aria-hidden="true">
                  badge
                </span>
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-tertiary-container text-on-tertiary-container font-label text-label-sm whitespace-nowrap">
                <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
                  warning
                </span>
                <span>{journey.stage1Impersonation.riskLabel}</span>
              </span>
            </div>
            <div>
              <p className="font-mono text-mono-sm text-primary">STAGE 1 →</p>
              <h2 className="font-headline text-title-md text-on-surface">Impersonation</h2>
              <p className="font-body text-body-sm text-on-surface-variant mt-1">
                {journey.stage1Impersonation.summary}
              </p>
            </div>
            <div className="bg-surface-container-lowest border border-outline-variant rounded p-3">
              <p className="font-label text-label-sm text-outline">Extracted Evidence</p>
              <p className="font-mono text-mono-sm text-on-surface mt-1 break-words">
                {journey.stage1Impersonation.evidence}
              </p>
            </div>
          </div>
          <div>
            <button
              type="button"
              onClick={() => toggleDetail('d1')}
              aria-expanded={Boolean(expanded.d1)}
              className="w-full flex items-center justify-between px-3 py-2 rounded bg-surface-container-low border border-outline-variant font-label text-label-md text-primary hover:border-primary"
            >
              <span>Expand Details</span>
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                {expanded.d1 ? 'expand_less' : 'expand_more'}
              </span>
            </button>
            {expanded.d1 && (
              <div className="mt-2 p-3 rounded bg-surface-container-low font-body text-body-sm text-on-surface-variant">
                {journey.stage1Impersonation.details}
              </div>
            )}
          </div>
        </article>

        {/* Stage 2: Psychological Pressure */}
        <article className="bg-surface-container border border-outline-variant rounded-lg p-4 flex flex-col justify-between gap-4">
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <span className="w-10 h-10 rounded bg-surface-container-high border border-outline-variant flex items-center justify-center text-warning shrink-0">
                <span className="material-symbols-outlined" aria-hidden="true">
                  timer
                </span>
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-tertiary-container text-on-tertiary-container font-label text-label-sm whitespace-nowrap">
                <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
                  warning
                </span>
                <span>{journey.stage2Pressure.riskLabel}</span>
              </span>
            </div>
            <div>
              <p className="font-mono text-mono-sm text-warning">STAGE 2 →</p>
              <h2 className="font-headline text-title-md text-on-surface">
                Psychological Pressure
              </h2>
              <p className="font-body text-body-sm text-on-surface-variant mt-1">
                {journey.stage2Pressure.summary}
              </p>
            </div>
            <div className="bg-surface-container-lowest border border-outline-variant rounded p-3">
              <p className="font-label text-label-sm text-outline">Extracted Evidence</p>
              <p className="font-mono text-mono-sm text-on-surface mt-1 break-words">
                {journey.stage2Pressure.evidence}
              </p>
            </div>
          </div>
          <div>
            <button
              type="button"
              onClick={() => toggleDetail('d2')}
              aria-expanded={Boolean(expanded.d2)}
              className="w-full flex items-center justify-between px-3 py-2 rounded bg-surface-container-low border border-outline-variant font-label text-label-md text-primary hover:border-primary"
            >
              <span>Expand Details</span>
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                {expanded.d2 ? 'expand_less' : 'expand_more'}
              </span>
            </button>
            {expanded.d2 && (
              <div className="mt-2 p-3 rounded bg-surface-container-low font-body text-body-sm text-on-surface-variant">
                {journey.stage2Pressure.details}
              </div>
            )}
          </div>
        </article>

        {/* Stage 3: Requested Action */}
        <article className="bg-surface-container border border-outline-variant rounded-lg p-4 flex flex-col justify-between gap-4">
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <span className="w-10 h-10 rounded bg-surface-container-high border border-outline-variant flex items-center justify-center text-danger shrink-0">
                <span className="material-symbols-outlined" aria-hidden="true">
                  link
                </span>
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-error-container text-on-error-container font-label text-label-sm whitespace-nowrap">
                <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
                  error
                </span>
                <span>{journey.stage3Action.riskLabel}</span>
              </span>
            </div>
            <div>
              <p className="font-mono text-mono-sm text-danger">STAGE 3 →</p>
              <h2 className="font-headline text-title-md text-on-surface">Requested Action</h2>
              <p className="font-body text-body-sm text-on-surface-variant mt-1">
                {journey.stage3Action.summary}
              </p>
            </div>
            <div className="bg-surface-container-lowest border border-outline-variant rounded p-3">
              <p className="font-label text-label-sm text-outline">Extracted Evidence</p>
              <p className="font-mono text-mono-sm text-danger mt-1 break-words">
                {journey.stage3Action.evidence}
              </p>
            </div>
          </div>
          <div>
            <button
              type="button"
              onClick={() => toggleDetail('d3')}
              aria-expanded={Boolean(expanded.d3)}
              className="w-full flex items-center justify-between px-3 py-2 rounded bg-surface-container-low border border-outline-variant font-label text-label-md text-primary hover:border-primary"
            >
              <span>Expand Details</span>
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                {expanded.d3 ? 'expand_less' : 'expand_more'}
              </span>
            </button>
            {expanded.d3 && (
              <div className="mt-2 p-3 rounded bg-surface-container-low font-body text-body-sm text-on-surface-variant">
                {journey.stage3Action.details}
              </div>
            )}
          </div>
        </article>

        {/* Stage 4: Potential Harm */}
        <article className="bg-surface-container border border-outline-variant rounded-lg p-4 flex flex-col justify-between gap-4">
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <span className="w-10 h-10 rounded bg-surface-container-high border border-outline-variant flex items-center justify-center text-danger shrink-0">
                <span className="material-symbols-outlined" aria-hidden="true">
                  account_balance_wallet
                </span>
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-error-container text-on-error-container font-label text-label-sm whitespace-nowrap">
                <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
                  gpp_maybe
                </span>
                <span>{journey.stage4Harm.riskLabel}</span>
              </span>
            </div>
            <div>
              <p className="font-mono text-mono-sm text-danger">STAGE 4 →</p>
              <h2 className="font-headline text-title-md text-on-surface">Potential Harm</h2>
              <p className="font-body text-body-sm text-on-surface-variant mt-1">
                {journey.stage4Harm.summary}
              </p>
            </div>
            <div className="bg-surface-container-lowest border border-outline-variant rounded p-3">
              <p className="font-label text-label-sm text-outline">Risk Pathway</p>
              <p className="font-mono text-mono-sm text-on-surface mt-1 break-words">
                {journey.stage4Harm.evidence}
              </p>
            </div>
          </div>
          <div>
            <button
              type="button"
              onClick={() => toggleDetail('d4')}
              aria-expanded={Boolean(expanded.d4)}
              className="w-full flex items-center justify-between px-3 py-2 rounded bg-surface-container-low border border-outline-variant font-label text-label-md text-primary hover:border-primary"
            >
              <span>Expand Details</span>
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                {expanded.d4 ? 'expand_less' : 'expand_more'}
              </span>
            </button>
            {expanded.d4 && (
              <div className="mt-2 p-3 rounded bg-surface-container-low font-body text-body-sm text-on-surface-variant">
                {journey.stage4Harm.details}
              </div>
            )}
          </div>
        </article>

        {/* Stage 5: Safe Intervention */}
        <article className="bg-surface-container border border-secondary rounded-lg p-5 flex flex-col justify-between gap-4">
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <span className="w-10 h-10 rounded bg-secondary-container text-on-secondary-container flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined" aria-hidden="true">
                  verified_user
                </span>
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-secondary-container text-on-secondary-container font-label text-label-sm whitespace-nowrap">
                <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
                  check_circle
                </span>
                <span>{journey.stage5Intervention.riskLabel}</span>
              </span>
            </div>
            <div>
              <p className="font-mono text-mono-sm text-secondary">STAGE 5 ✓</p>
              <h2 className="font-headline text-title-md text-secondary">Safe Intervention</h2>
              <p className="font-body text-body-sm text-on-surface-variant mt-1">
                {journey.stage5Intervention.summary}
              </p>
            </div>
            <div className="bg-surface-container-lowest border border-secondary rounded p-3">
              <p className="font-label text-label-sm text-secondary">Recommended Next Step</p>
              <p className="font-mono text-mono-sm text-on-surface mt-1 break-words">
                {journey.stage5Intervention.evidence}
              </p>
            </div>
          </div>
          <div>
            <button
              type="button"
              onClick={() => navigate('safe-action')}
              className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded bg-secondary-container text-on-secondary-container font-label text-label-md hover:opacity-90"
            >
              <span>Open SafeAction Center</span>
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                arrow_forward
              </span>
            </button>
          </div>
        </article>
      </section>
    </WorkspaceLayout>
  );
};
