import React, { useState } from 'react';
import { WorkspaceLayout } from '../components/WorkspaceLayout';
import { useAppState } from '../context/AppStateContext';
import { RiskLevel } from '../types';

function riskBadgeStyle(level: RiskLevel): string {
  if (level === 'Critical' || level === 'High') {
    return 'bg-error-container text-on-error-container';
  }
  if (level === 'Medium') {
    return 'bg-tertiary-container text-on-tertiary-container';
  }
  return 'bg-secondary-container text-on-secondary-container';
}

export const AnalysisHistoryPage: React.FC = () => {
  const { analyses, selectAnalysis, deleteAnalysis, openScanner } = useAppState();
  const [searchQuery, setSearchQuery] = useState('');
  const [riskFilter, setRiskFilter] = useState<'All' | RiskLevel>('All');

  const filtered = analyses.filter((item) => {
    const matchesRisk = riskFilter === 'All' || item.riskLevel === riskFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchesQuery =
      !q ||
      item.scamCategory.toLowerCase().includes(q) ||
      item.fullMessage.toLowerCase().includes(q) ||
      item.detectedLanguage.toLowerCase().includes(q);
    return matchesRisk && matchesQuery;
  });

  return (
    <WorkspaceLayout
      activeNav="history"
      title="Analysis History"
      subtitle="Review, search, or remove previously scanned messages"
      headerAction={
        <button
          type="button"
          onClick={() => openScanner('text')}
          className="inline-flex items-center gap-2 px-4 py-2 rounded bg-primary-container text-on-primary-container font-label text-label-lg hover:bg-primary hover:text-on-primary transition-colors whitespace-nowrap"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            add
          </span>
          <span>New Scan</span>
        </button>
      }
    >
      <section className="flex flex-wrap items-center gap-4">
        <div className="relative flex-1 min-w-64">
          <span
            className="material-symbols-outlined absolute left-3 top-2.5 text-outline"
            aria-hidden="true"
          >
            search
          </span>
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter by keyword or category..."
            className="w-full pl-10 pr-4 py-2 rounded bg-surface-container border border-outline-variant text-on-surface font-body text-body-md placeholder:text-outline focus:border-primary-container"
          />
        </div>
        <select
          aria-label="Filter by risk level"
          value={riskFilter}
          onChange={(e) => setRiskFilter(e.target.value as 'All' | RiskLevel)}
          className="rounded bg-surface-container border border-outline-variant text-on-surface font-label text-label-md px-3 py-2"
        >
          <option value="All">All Risk Levels</option>
          <option value="Critical">Critical</option>
          <option value="High">High</option>
          <option value="Medium">Medium</option>
          <option value="Low">Low</option>
        </select>
      </section>

      <section className="bg-surface-container border border-outline-variant rounded-lg p-6">
        {filtered.length === 0 ? (
          <div className="p-8 text-center flex flex-col items-center gap-3">
            <p className="font-body text-body-md text-on-surface-variant">
              {analyses.length === 0
                ? 'No stored analysis history. Run a scan to create your first record.'
                : 'No analyses match the selected keyword or risk filter.'}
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
                  <th className="py-3 pr-4">Date &amp; Time</th>
                  <th className="py-3 px-4">Message Category</th>
                  <th className="py-3 px-4">Risk Level</th>
                  <th className="py-3 pl-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant font-body text-body-md">
                {filtered.map((item) => (
                  <tr key={item.id}>
                    <td className="py-4 pr-4 font-mono text-mono-sm text-on-surface-variant tabular-nums whitespace-nowrap">
                      {item.timestamp}
                    </td>
                    <td className="py-4 px-4 text-on-surface">
                      {item.scamCategory} ({item.shortLanguage})
                    </td>
                    <td className="py-4 px-4">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-label text-label-sm whitespace-nowrap ${riskBadgeStyle(
                          item.riskLevel
                        )}`}
                      >
                        {item.riskLevel} ({item.riskScore})
                      </span>
                    </td>
                    <td className="py-4 pl-4 text-right space-x-3 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => selectAnalysis(item.id, 'results')}
                        className="font-label text-label-md text-primary hover:underline"
                      >
                        View Analysis
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteAnalysis(item.id)}
                        className="font-label text-label-md text-error hover:underline"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </WorkspaceLayout>
  );
};
