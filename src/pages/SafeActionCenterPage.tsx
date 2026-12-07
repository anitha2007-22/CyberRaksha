import React from 'react';
import { WorkspaceLayout } from '../components/WorkspaceLayout';
import { useAppState } from '../context/AppStateContext';

export const SafeActionCenterPage: React.FC = () => {
  const { checklist, toggleChecklistItem, navigate } = useAppState();
  const doneCount = checklist.filter((item) => item.checked).length;

  return (
    <WorkspaceLayout
      activeNav="safe-action"
      title="SafeAction Center"
      subtitle="Practical verification steps and post-interaction containment guidance"
      headerAction={
        <button
          type="button"
          onClick={() => navigate('cases')}
          className="inline-flex items-center gap-2 px-4 py-2 rounded bg-primary-container text-on-primary-container font-label text-label-lg hover:bg-primary hover:text-on-primary transition-colors whitespace-nowrap"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            add_circle
          </span>
          <span>Document Incident</span>
        </button>
      }
    >
      {/* Honest Scope Notice */}
      <div className="bg-surface-container-low border border-outline-variant rounded-md p-4 flex items-start gap-3">
        <span className="material-symbols-outlined text-primary shrink-0" aria-hidden="true">
          info
        </span>
        <p className="font-body text-body-sm text-on-surface-variant">
          <strong>Important scope notice:</strong> CyberRaksha provides practical safety guidance
          and structured documentation. It cannot recover lost funds or automatically file reports
          with banks or authorities.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Interactive Safe Actions Checklist */}
        <section className="lg:col-span-7 bg-surface-container border border-outline-variant rounded-lg p-6 flex flex-col gap-5">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="font-headline text-headline-sm text-on-surface">
                Safe Action Checklist
              </h2>
              <p className="font-body text-body-sm text-on-surface-variant">
                Complete these steps before responding to any unexpected alert
              </p>
            </div>
            <span className="font-mono text-mono-md text-secondary tabular-nums whitespace-nowrap">
              {doneCount} / {checklist.length} Done
            </span>
          </div>

          <div className="flex flex-col gap-3">
            {checklist.map((item) => (
              <label
                key={item.id}
                className="flex items-start gap-3 p-4 rounded-md bg-surface-container-low border border-outline-variant cursor-pointer hover:border-secondary transition-colors"
              >
                <input
                  type="checkbox"
                  checked={item.checked}
                  onChange={() => toggleChecklistItem(item.id)}
                  className="mt-0.5 rounded bg-surface-container-lowest border-outline text-secondary focus:ring-secondary"
                />
                <div>
                  <p className="font-title text-title-md text-on-surface">{item.title}</p>
                  <p className="font-body text-body-sm text-on-surface-variant mt-0.5">
                    {item.description}
                  </p>
                </div>
              </label>
            ))}
          </div>
        </section>

        {/* Already Interacted? Containment Guidance */}
        <section className="lg:col-span-5 bg-surface-container border border-outline-variant rounded-lg p-6 flex flex-col gap-5">
          <div className="flex items-center gap-2.5">
            <span className="material-symbols-outlined text-danger" aria-hidden="true">
              emergency
            </span>
            <h2 className="font-headline text-headline-sm text-on-surface">Already Interacted?</h2>
          </div>
          <p className="font-body text-body-sm text-on-surface-variant">
            If you already tapped a link, shared an OTP, or sent money, act calmly in this order:
          </p>

          <div className="flex flex-col gap-3">
            <div className="p-4 rounded-md bg-surface-container-low border border-outline-variant">
              <p className="font-title text-title-md text-danger">
                If you shared credentials or OTP
              </p>
              <p className="font-body text-body-sm text-on-surface-variant mt-1">
                Immediately lock your NetBanking/UPI via your bank&apos;s official helpline or app,
                and change reused passwords.
              </p>
            </div>
            <div className="p-4 rounded-md bg-surface-container-low border border-outline-variant">
              <p className="font-title text-title-md text-warning">
                If you installed an unknown app
              </p>
              <p className="font-body text-body-sm text-on-surface-variant mt-1">
                Enable Airplane Mode, uninstall the suspicious app, and review device accessibility
                permissions.
              </p>
            </div>
            <div className="p-4 rounded-md bg-surface-container-low border border-outline-variant">
              <p className="font-title text-title-md text-primary">
                Preserve evidence for official reporting
              </p>
              <p className="font-body text-body-sm text-on-surface-variant mt-1">
                Take screenshots, note transaction IDs, and generate a structured summary in
                ScamCase Manager before contacting your bank or national cybercrime helpline.
              </p>
            </div>
          </div>
        </section>
      </div>
    </WorkspaceLayout>
  );
};
