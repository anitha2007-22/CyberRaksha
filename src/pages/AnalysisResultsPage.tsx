import React, { useState } from 'react';
import { WorkspaceLayout } from '../components/WorkspaceLayout';
import { useAppState } from '../context/AppStateContext';
import { HighlightedPhrase, RiskLevel } from '../types';

function renderHighlightedMessage(message: string, phrases: HighlightedPhrase[]): React.ReactNode {
  if (!phrases || phrases.length === 0) {
    return message;
  }

  // Locate non-overlapping matches in order of appearance
  const matches: { start: number; end: number; phrase: HighlightedPhrase }[] = [];
  for (const phrase of phrases) {
    if (!phrase.text) continue;
    const idx = message.indexOf(phrase.text);
    if (idx !== -1) {
      const overlaps = matches.some(
        (m) => !(idx + phrase.text.length <= m.start || idx >= m.end)
      );
      if (!overlaps) {
        matches.push({ start: idx, end: idx + phrase.text.length, phrase });
      }
    }
  }

  matches.sort((a, b) => a.start - b.start);
  if (matches.length === 0) return message;

  const nodes: React.ReactNode[] = [];
  let cursor = 0;

  matches.forEach((m, i) => {
    if (m.start > cursor) {
      nodes.push(<span key={`txt-${i}`}>{message.slice(cursor, m.start)}</span>);
    }
    const isUrl = /^https?:\/\//i.test(m.phrase.text);
    const markClass =
      m.phrase.category === 'urgency'
        ? 'bg-tertiary-container text-on-tertiary-container px-1.5 py-0.5 rounded-sm'
        : `bg-error-container text-on-error-container px-1.5 py-0.5 rounded-sm ${isUrl ? 'underline' : ''}`;
    nodes.push(
      <mark key={`mark-${i}`} className={markClass} title={m.phrase.reason}>
        {m.phrase.text}
      </mark>
    );
    cursor = m.end;
  });

  if (cursor < message.length) {
    nodes.push(<span key="txt-tail">{message.slice(cursor)}</span>);
  }

  return nodes;
}

function scoreColorClasses(level: RiskLevel) {
  if (level === 'Critical' || level === 'High') {
    return {
      text: 'text-danger',
      bar: 'bg-danger',
      pill: 'bg-error-container text-on-error-container',
      icon: 'gpp_maybe',
    };
  }
  if (level === 'Medium') {
    return {
      text: 'text-warning',
      bar: 'bg-warning',
      pill: 'bg-tertiary-container text-on-tertiary-container',
      icon: 'warning',
    };
  }
  return {
    text: 'text-secondary',
    bar: 'bg-secondary',
    pill: 'bg-secondary-container text-on-secondary-container',
    icon: 'check_circle',
  };
}

export const AnalysisResultsPage: React.FC = () => {
  const { activeAnalysis, navigate, saveAnalysisAsCase } = useAppState();
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const colors = scoreColorClasses(activeAnalysis.riskLevel);

  const handleSaveCase = () => {
    const saved = saveAnalysisAsCase(activeAnalysis);
    setSavedNotice(`Saved to ${saved.code}`);
  };

  const handleExportJson = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(activeAnalysis, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `cyberraksha-report-${activeAnalysis.code}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    setSavedNotice(`Exported JSON report for ${activeAnalysis.code}`);
  };

  const handleExportMarkdown = () => {
    const md = `# CyberRaksha Threat Analysis Report (${activeAnalysis.code})
- **Timestamp:** ${activeAnalysis.timestamp}
- **Risk Level:** ${activeAnalysis.riskLevel} (${activeAnalysis.riskScore}/100)
- **Scam Category:** ${activeAnalysis.scamCategory}
- **Detected Language:** ${activeAnalysis.detectedLanguage}
- **Model Confidence:** ${activeAnalysis.confidence}% (${activeAnalysis.confidenceLabel})

## Analyzed Message
> "${activeAnalysis.fullMessage}"

## Summary
${activeAnalysis.summary}

*Uncertainty Note:* ${activeAnalysis.uncertaintyNote}

## Risk Indicators
${activeAnalysis.indicators.map((ind) => `- **${ind.title}** (+${ind.points} pts - ${ind.severity}): ${ind.explanation}`).join('\n')}

## Tactics & Harm
- **Manipulation Tactics:** ${activeAnalysis.manipulationTactics}
- **Requested Action:** ${activeAnalysis.requestedAction}
- **Potential Harm:** ${activeAnalysis.potentialHarm}

## Recommended Safe Actions
${activeAnalysis.safeActions.map((act) => `- ${act}`).join('\n')}
`;

    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const downloadAnchor = document.createElement('a');
    downloadAnchor.href = url;
    downloadAnchor.download = `cyberraksha-report-${activeAnalysis.code}.md`;
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    URL.revokeObjectURL(url);
    setSavedNotice(`Exported Markdown report for ${activeAnalysis.code}`);
  };

  const handleShareResults = async () => {
    const summaryText = `[CyberRaksha Threat Report - ${activeAnalysis.code}]
Risk Level: ${activeAnalysis.riskLevel} (${activeAnalysis.riskScore}/100)
Category: ${activeAnalysis.scamCategory}
Summary: ${activeAnalysis.summary}
Recommended Action: ${activeAnalysis.safeActions[0] ?? 'Verify independently'}
`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: `CyberRaksha Threat Report (${activeAnalysis.code})`,
          text: summaryText,
        });
        setSavedNotice('Shared report successfully!');
        return;
      } catch (err) {
        if ((err as Error)?.name === 'AbortError') return;
      }
    }

    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(summaryText);
        setSavedNotice('Copied findings to clipboard!');
        return;
      }
    } catch {
      // fallback
    }

    try {
      const textarea = document.createElement('textarea');
      textarea.value = summaryText;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.focus();
      textarea.select();
      const successful = document.execCommand('copy');
      document.body.removeChild(textarea);
      if (successful) {
        setSavedNotice('Copied findings to clipboard!');
        return;
      }
    } catch {
      // fallback
    }

    window.prompt('Copy threat report text:', summaryText);
    setSavedNotice('Report displayed for copying.');
  };

  const handleCopyOriginalMessage = async () => {
    const msg = activeAnalysis.fullMessage;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(msg);
        setSavedNotice('Copied original message to clipboard!');
        return;
      }
    } catch {
      // fallback
    }

    try {
      const textarea = document.createElement('textarea');
      textarea.value = msg;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.focus();
      textarea.select();
      const successful = document.execCommand('copy');
      document.body.removeChild(textarea);
      if (successful) {
        setSavedNotice('Copied original message to clipboard!');
        return;
      }
    } catch {
      // fallback
    }

    window.prompt('Copy original message:', msg);
    setSavedNotice('Message displayed for copying.');
  };

  return (
    <WorkspaceLayout
      activeNav="scanner"
      title="Explainable Analysis Results"
      subtitle={`Analysis ${activeAnalysis.code} • ${activeAnalysis.timestamp}`}
      headerAction={
        <div className="flex items-center gap-2 flex-wrap justify-end">
          <button
            type="button"
            onClick={handleShareResults}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded bg-surface-container-high border border-outline-variant text-on-surface font-label text-label-md hover:border-primary transition-colors whitespace-nowrap"
            title="Copy summary to clipboard"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              share
            </span>
            <span>Share Results</span>
          </button>
          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded bg-surface-container-high border border-outline-variant text-on-surface font-label text-label-md hover:border-primary transition-colors whitespace-nowrap"
            title="Export JSON Report"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              download
            </span>
            <span>JSON</span>
          </button>
          <button
            type="button"
            onClick={handleExportMarkdown}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded bg-surface-container-high border border-outline-variant text-on-surface font-label text-label-md hover:border-primary transition-colors whitespace-nowrap"
            title="Export Markdown Report"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              description
            </span>
            <span>Export Report</span>
          </button>
          <button
            type="button"
            onClick={() => navigate('journey')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded bg-primary-container text-on-primary-container font-label text-label-md hover:bg-primary hover:text-on-primary transition-colors whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              route
            </span>
            <span>Journey Map</span>
          </button>
        </div>
      }
    >
      {/* Top Score & Metadata Summary */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-4 bg-surface-container border border-outline-variant rounded-lg p-6 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between">
            <span className="font-label text-label-md text-on-surface-variant">Risk Score</span>
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-label text-label-sm ${colors.pill}`}
            >
              <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
                {colors.icon}
              </span>
              <span>{activeAnalysis.riskLevel} Risk</span>
            </span>
          </div>

          <div className="flex items-baseline gap-2">
            <span className={`font-display text-display-lg tabular-nums ${colors.text}`}>
              {activeAnalysis.riskScore}
            </span>
            <span className="font-headline text-headline-sm text-on-surface-variant tabular-nums">
              / 100
            </span>
          </div>

          <div className="flex flex-col gap-2">
            <div className="h-2.5 w-full rounded-full bg-surface-container-lowest border border-outline-variant/40 overflow-hidden">
              <div
                className={`h-full rounded-full ${colors.bar}`}
                style={{ width: `${activeAnalysis.riskScore}%` }}
              />
            </div>
            <div className="flex justify-between font-mono text-mono-sm text-outline">
              <span>Low (0-39)</span>
              <span>Med (40-69)</span>
              <span>High (70-89)</span>
              <span>Crit (90+)</span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-8 bg-surface-container border border-outline-variant rounded-lg p-6 flex flex-col justify-between gap-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 border-b border-outline-variant pb-4">
            <div>
              <p className="font-label text-label-sm text-outline">Detected Language</p>
              <p className="font-title text-title-lg text-on-surface mt-0.5">
                {activeAnalysis.detectedLanguage}
              </p>
            </div>
            <div>
              <p className="font-label text-label-sm text-outline">Scam Category</p>
              <p className="font-title text-title-lg text-on-surface mt-0.5">
                {activeAnalysis.scamCategory}
              </p>
            </div>
            <div>
              <p className="font-label text-label-sm text-outline">Model Confidence</p>
              <p className="font-title text-title-lg text-primary mt-0.5 tabular-nums">
                {activeAnalysis.confidence}% ({activeAnalysis.confidenceLabel})
              </p>
            </div>
          </div>

          <div>
            <h2 className="font-title text-title-md text-on-surface">Analysis Summary</h2>
            <p className="font-body text-body-md text-on-surface-variant mt-1">
              {activeAnalysis.summary}
            </p>
          </div>

          <div className="bg-surface-container-low border border-outline-variant rounded p-3 flex items-start gap-2.5">
            <span
              className="material-symbols-outlined text-warning text-title-md shrink-0"
              aria-hidden="true"
            >
              info
            </span>
            <p className="font-body text-body-sm text-on-surface-variant">
              <strong>Uncertainty note:</strong> {activeAnalysis.uncertaintyNote}
            </p>
          </div>
        </div>
      </section>

      {/* Highlighted Suspicious Phrases */}
      <section className="bg-surface-container border border-outline-variant rounded-lg p-6 flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 flex-wrap">
            <h2 className="font-headline text-headline-sm text-on-surface">
              Highlighted Suspicious Phrases
            </h2>
            <button
              type="button"
              onClick={handleCopyOriginalMessage}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-surface-container-high border border-outline-variant font-label text-label-sm text-primary hover:border-primary transition-colors whitespace-nowrap"
              title="Copy original message content"
            >
              <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                content_copy
              </span>
              <span>Copy Message</span>
            </button>
          </div>
          <div className="flex flex-wrap items-center gap-3 font-label text-label-sm">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-error-container text-on-error-container">
              Impersonation / Unverified URL
            </span>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-tertiary-container text-on-tertiary-container">
              Urgency / Fear Pressure
            </span>
          </div>
        </div>
        <div className="bg-surface-container-lowest border border-outline-variant rounded-md p-5 font-mono text-mono-md leading-relaxed text-on-surface">
          &quot;{renderHighlightedMessage(activeAnalysis.fullMessage, activeAnalysis.highlightedPhrases)}&quot;
        </div>
      </section>

      {/* Evidence Breakdown Grid */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-surface-container border border-outline-variant rounded-lg p-6 flex flex-col gap-4">
          <h2 className="font-headline text-headline-sm text-on-surface">
            Evidence-Based Risk Indicators
          </h2>
          <div className="flex flex-col gap-3">
            {activeAnalysis.indicators.map((ind, idx) => (
              <div
                key={idx}
                className="bg-surface-container-low border border-outline-variant rounded p-4 flex flex-col gap-1"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-title text-title-md text-on-surface">{ind.title}</span>
                  <span
                    className={`font-mono text-mono-sm tabular-nums shrink-0 ${
                      ind.severity === 'danger'
                        ? 'text-danger'
                        : ind.severity === 'warning'
                          ? 'text-warning'
                          : 'text-secondary'
                    }`}
                  >
                    +{ind.points} pts
                  </span>
                </div>
                <p className="font-body text-body-sm text-on-surface-variant">{ind.explanation}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-surface-container border border-outline-variant rounded-lg p-6 flex flex-col justify-between gap-5">
          <div className="flex flex-col gap-4">
            <h2 className="font-headline text-headline-sm text-on-surface">
              Tactics, Harm &amp; Safe Actions
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="bg-surface-container-low border border-outline-variant rounded p-4">
                <p className="font-label text-label-sm text-warning">Manipulation Tactics</p>
                <p className="font-body text-body-md text-on-surface mt-1">
                  {activeAnalysis.manipulationTactics}
                </p>
              </div>
              <div className="bg-surface-container-low border border-outline-variant rounded p-4">
                <p className="font-label text-label-sm text-danger">Requested Action</p>
                <p className="font-body text-body-md text-on-surface mt-1">
                  {activeAnalysis.requestedAction}
                </p>
              </div>
            </div>

            <div className="bg-surface-container-low border border-outline-variant rounded p-4">
              <p className="font-label text-label-sm text-danger">Potential Harm</p>
              <p className="font-body text-body-md text-on-surface-variant mt-1">
                {activeAnalysis.potentialHarm}
              </p>
            </div>

            <div className="bg-surface-container-low border border-secondary rounded p-4">
              <p className="font-label text-label-sm text-secondary">Safe Recommended Actions</p>
              <ul className="font-body text-body-sm text-on-surface mt-1.5 flex flex-col gap-1">
                {activeAnalysis.safeActions.map((act, idx) => (
                  <li key={idx}>• {act}</li>
                ))}
              </ul>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            {savedNotice ? (
              <span className="font-label text-label-sm text-secondary">
                {savedNotice}
              </span>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleExportJson}
                  className="inline-flex items-center gap-1 px-3 py-2 rounded bg-surface-container-high border border-outline-variant text-on-surface font-label text-label-sm hover:border-primary"
                >
                  Export JSON
                </button>
                <button
                  type="button"
                  onClick={handleExportMarkdown}
                  className="inline-flex items-center gap-1 px-3 py-2 rounded bg-surface-container-high border border-outline-variant text-on-surface font-label text-label-sm hover:border-primary"
                >
                  Export Report (.md)
                </button>
              </div>
            )}
            <div className="flex items-center gap-2 ml-auto">
              <button
                type="button"
                onClick={handleSaveCase}
                className="inline-flex items-center gap-2 px-4 py-2 rounded bg-surface-container-high border border-outline-variant text-on-surface font-label text-label-md hover:border-primary"
              >
                Save to Scam Cases
              </button>
              <button
                type="button"
                onClick={() => navigate('safe-action')}
                className="inline-flex items-center gap-2 px-4 py-2 rounded bg-secondary-container text-on-secondary-container font-label text-label-md hover:opacity-90"
              >
                Open Checklist
              </button>
            </div>
          </div>
        </div>
      </section>
    </WorkspaceLayout>
  );
};
