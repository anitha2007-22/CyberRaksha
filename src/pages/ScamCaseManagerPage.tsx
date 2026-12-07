import React, { useState } from 'react';
import { WorkspaceLayout } from '../components/WorkspaceLayout';
import { useAppState } from '../context/AppStateContext';
import { CaseStatus, ScamCase } from '../types';

function statusBadgeClasses(status: CaseStatus): string {
  if (status === 'Open') return 'bg-error-container text-on-error-container';
  if (status === 'Reviewing') return 'bg-tertiary-container text-on-tertiary-container';
  return 'bg-secondary-container text-on-secondary-container';
}

export const ScamCaseManagerPage: React.FC = () => {
  const { cases, createCase, updateCaseSummary, updateCaseStatus, addCaseTimelineNote } =
    useAppState();

  const [selectedCaseId, setSelectedCaseId] = useState<string>(cases[0]?.id ?? '');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | CaseStatus>('All');

  // New Case Drawer
  const [showNewForm, setShowNewForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDate, setNewDate] = useState('2026-12-06');
  const [newStatus, setNewStatus] = useState<CaseStatus>('Open');
  const [newNotes, setNewNotes] = useState('');

  // Timeline note addition
  const [noteDetail, setNoteDetail] = useState('');
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [summaryError, setSummaryError] = useState<string | null>(null);
  const [showSummaryBox, setShowSummaryBox] = useState(false);

  const filteredCases = cases.filter((c) => {
    const matchesStatus = statusFilter === 'All' || c.status === statusFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchesQuery =
      !q ||
      c.title.toLowerCase().includes(q) ||
      c.code.toLowerCase().includes(q) ||
      c.notes.toLowerCase().includes(q);
    return matchesStatus && matchesQuery;
  });

  const activeCase: ScamCase | undefined =
    cases.find((c) => c.id === selectedCaseId) ?? filteredCases[0] ?? cases[0];

  const handleSaveNewCase = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const created = createCase({
      title: newTitle,
      incidentDate: newDate,
      status: newStatus,
      notes: newNotes,
    });
    setSelectedCaseId(created.id);
    setNewTitle('');
    setNewNotes('');
    setShowNewForm(false);
    setShowSummaryBox(false);
  };

  const handleGenerateSummary = async () => {
    if (!activeCase) return;
    setSummaryError(null);
    setSummaryLoading(true);
    try {
      const res = await fetch('/api/case-summary', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: activeCase.title,
          date: activeCase.displayDate,
          status: activeCase.status,
          notes: activeCase.notes,
          timeline: activeCase.timeline,
        }),
      });
      const data = (await res.json()) as { summary?: string; error?: string };
      if (!res.ok) {
        throw new Error(data.error || 'Unable to generate summary.');
      }
      if (data.summary) {
        updateCaseSummary(activeCase.id, data.summary);
      }
      setShowSummaryBox(true);
    } catch (err) {
      if (activeCase.generatedSummary) {
        setShowSummaryBox(true);
      } else {
        setSummaryError(
          err instanceof Error ? err.message : 'Unable to generate incident summary.'
        );
      }
    } finally {
      setSummaryLoading(false);
    }
  };

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCase || !noteDetail.trim()) return;
    addCaseTimelineNote(activeCase.id, 'User Follow-Up Note', noteDetail.trim());
    setNoteDetail('');
  };

  return (
    <WorkspaceLayout
      activeNav="cases"
      title="ScamCase Manager"
      subtitle="Organize incident timelines, evidence notes, and structured summaries"
      headerAction={
        <button
          type="button"
          onClick={() => setShowNewForm((prev) => !prev)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded bg-primary-container text-on-primary-container font-label text-label-lg hover:bg-primary hover:text-on-primary transition-colors whitespace-nowrap"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            add
          </span>
          <span>Create New Case</span>
        </button>
      }
    >
      {/* New Case Form (Collapsible) */}
      {showNewForm && (
        <form
          onSubmit={handleSaveNewCase}
          className="bg-surface-container border border-primary rounded-lg p-6 flex flex-col gap-4"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-headline text-headline-sm text-on-surface">New Incident Case</h2>
            <button
              type="button"
              onClick={() => setShowNewForm(false)}
              aria-label="Close new case form"
              className="text-on-surface-variant hover:text-primary"
            >
              <span className="material-symbols-outlined" aria-hidden="true">
                close
              </span>
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-on-surface">Case Title</span>
              <input
                type="text"
                required
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="e.g. Fake Courier Customs Fee"
                className="rounded bg-surface-container-lowest border border-outline-variant px-3 py-2 text-body-md text-on-surface"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-on-surface">Incident Date</span>
              <input
                type="date"
                value={newDate}
                onChange={(e) => setNewDate(e.target.value)}
                className="rounded bg-surface-container-lowest border border-outline-variant px-3 py-2 text-body-md text-on-surface"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-on-surface">Case Status</span>
              <select
                value={newStatus}
                onChange={(e) => setNewStatus(e.target.value as CaseStatus)}
                className="rounded bg-surface-container-lowest border border-outline-variant px-3 py-2 text-body-md text-on-surface"
              >
                <option value="Open">Open</option>
                <option value="Reviewing">Reviewing</option>
                <option value="Resolved">Resolved</option>
              </select>
            </label>
          </div>
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-on-surface">
              Description &amp; Notes
            </span>
            <textarea
              rows={3}
              value={newNotes}
              onChange={(e) => setNewNotes(e.target.value)}
              placeholder="Describe what happened, sender number, and any actions taken..."
              className="rounded bg-surface-container-lowest border border-outline-variant p-3 text-body-md text-on-surface"
            />
          </label>
          <div className="flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => setShowNewForm(false)}
              className="px-4 py-2 rounded bg-surface-container-high border border-outline-variant font-label text-label-md text-on-surface"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded bg-primary-container text-on-primary-container font-label text-label-md hover:bg-primary hover:text-on-primary transition-colors"
            >
              Save Case
            </button>
          </div>
        </form>
      )}

      {/* Search & Filter Bar */}
      <section className="flex flex-wrap items-center justify-between gap-4">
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
            placeholder="Search cases by title, ID, or category..."
            className="w-full pl-10 pr-4 py-2 rounded bg-surface-container border border-outline-variant text-on-surface font-body text-body-md placeholder:text-outline focus:border-primary-container"
          />
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {(['All', 'Open', 'Reviewing', 'Resolved'] as const).map((st) => {
            const isActive = statusFilter === st;
            const label = st === 'All' ? `All (${cases.length})` : st;
            return (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={
                  isActive
                    ? 'px-3 py-2 rounded bg-primary-container text-on-primary-container font-label text-label-md whitespace-nowrap'
                    : 'px-3 py-2 rounded bg-surface-container border border-outline-variant text-on-surface-variant font-label text-label-md hover:text-on-surface whitespace-nowrap'
                }
              >
                {label}
              </button>
            );
          })}
        </div>
      </section>

      {/* Cases Grid: List + Active Case Timeline & Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 flex flex-col gap-3">
          {filteredCases.length === 0 ? (
            <div className="bg-surface-container border border-outline-variant rounded-md p-6 text-center">
              <p className="font-body text-body-md text-on-surface-variant">
                No cases match your search or filter.
              </p>
            </div>
          ) : (
            filteredCases.map((c) => {
              const selected = activeCase?.id === c.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => {
                    setSelectedCaseId(c.id);
                    setShowSummaryBox(Boolean(c.generatedSummary));
                    setSummaryError(null);
                  }}
                  className={
                    selected
                      ? 'bg-surface-container-high border border-primary rounded-md p-5 flex flex-col gap-2 text-left'
                      : 'bg-surface-container border border-outline-variant rounded-md p-5 flex flex-col gap-2 hover:border-primary transition-colors text-left'
                  }
                >
                  <div className="flex items-center justify-between w-full">
                    <span
                      className={`font-mono text-mono-sm ${selected ? 'text-primary' : 'text-outline'}`}
                    >
                      {c.code}
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full font-label text-label-sm ${statusBadgeClasses(
                        c.status
                      )}`}
                    >
                      {c.status}
                    </span>
                  </div>
                  <h2 className="font-title text-title-lg text-on-surface">{c.title}</h2>
                  <p className="font-body text-body-sm text-on-surface-variant">
                    Incident Date: {c.displayDate} • {c.timeline.length} evidence items
                  </p>
                </button>
              );
            })
          )}
        </div>

        {/* Active Case Workspace */}
        {activeCase && (
          <section className="lg:col-span-7 bg-surface-container border border-outline-variant rounded-lg p-6 flex flex-col gap-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-outline-variant pb-4">
              <div>
                <h2 className="font-headline text-headline-sm text-on-surface">
                  {activeCase.code.replace('CASE ', 'Case ')}: {activeCase.title}
                </h2>
                <div className="flex flex-wrap items-center gap-3 mt-1">
                  <p className="font-body text-body-sm text-on-surface-variant">
                    Status: {activeCase.status} • {activeCase.riskSummary}
                  </p>
                  <select
                    aria-label="Update case status"
                    value={activeCase.status}
                    onChange={(e) => updateCaseStatus(activeCase.id, e.target.value as CaseStatus)}
                    className="rounded bg-surface-container-lowest border border-outline-variant px-2 py-0.5 font-label text-label-sm text-on-surface"
                  >
                    <option value="Open">Open</option>
                    <option value="Reviewing">Reviewing</option>
                    <option value="Resolved">Resolved</option>
                  </select>
                </div>
              </div>
              <button
                type="button"
                disabled={summaryLoading}
                onClick={handleGenerateSummary}
                className="inline-flex items-center gap-2 px-4 py-2 rounded bg-secondary-container text-on-secondary-container font-label text-label-md hover:opacity-90 disabled:opacity-60 whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  summarize
                </span>
                <span>
                  {summaryLoading ? 'Generating...' : 'Generate Incident Summary'}
                </span>
              </button>
            </div>

            {/* Chronological Evidence Timeline */}
            <div className="flex flex-col gap-3">
              <h3 className="font-title text-title-md text-on-surface">
                Chronological Evidence Timeline
              </h3>
              <div className="border-l-2 border-outline-variant pl-4 flex flex-col gap-4">
                {activeCase.timeline.map((item, idx) => (
                  <div key={idx}>
                    <p
                      className={`font-mono text-mono-sm ${
                        item.tone === 'secondary' ? 'text-secondary' : 'text-primary'
                      }`}
                    >
                      {item.timestamp} — {item.event}
                    </p>
                    <p className="font-body text-body-sm text-on-surface-variant mt-0.5">
                      {item.detail}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Add Timeline Evidence Note */}
            <form onSubmit={handleAddNote} className="flex gap-2 pt-1">
              <input
                type="text"
                value={noteDetail}
                onChange={(e) => setNoteDetail(e.target.value)}
                placeholder="Add follow-up note or bank reference ID..."
                className="flex-1 rounded bg-surface-container-lowest border border-outline-variant px-3 py-2 font-body text-body-sm text-on-surface placeholder:text-outline"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded bg-surface-container-high border border-outline-variant font-label text-label-md text-on-surface hover:border-primary whitespace-nowrap"
              >
                Add Note
              </button>
            </form>

            {summaryError && (
              <p className="font-body text-body-sm text-error" role="alert">
                {summaryError}
              </p>
            )}

            {/* Generated Structured Summary */}
            {(showSummaryBox || activeCase.generatedSummary) && activeCase.generatedSummary && (
              <div className="bg-surface-container-lowest border border-secondary rounded-md p-4 flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <span className="font-label text-label-md text-secondary">
                    Structured Incident Summary (Ready for Review)
                  </span>
                  <span className="font-mono text-mono-sm text-outline">{activeCase.code}</span>
                </div>
                <p className="font-mono text-mono-sm text-on-surface leading-relaxed">
                  {activeCase.generatedSummary}
                </p>
              </div>
            )}
          </section>
        )}
      </div>
    </WorkspaceLayout>
  );
};
