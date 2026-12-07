import React from 'react';
import { WorkspaceLayout } from '../components/WorkspaceLayout';

export const PatternIntelligencePage: React.FC = () => {
  return (
    <WorkspaceLayout
      activeNav="patterns"
      title="Scam Pattern Intelligence"
      subtitle="Educational breakdown of common scam categories and manipulation tactics"
    >
      <div className="bg-surface-container-low border border-warning rounded-md p-4 flex items-center gap-3">
        <span className="material-symbols-outlined text-warning shrink-0" aria-hidden="true">
          science
        </span>
        <p className="font-body text-body-sm text-on-surface-variant">
          <strong>Demonstration Dataset:</strong> Figures below represent illustrative prototype
          patterns for education and are not live verified threat intelligence feeds.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Category Distribution */}
        <section className="lg:col-span-6 bg-surface-container border border-outline-variant rounded-lg p-6 flex flex-col gap-4">
          <h2 className="font-headline text-headline-sm text-on-surface">
            Common Scam Categories (Sample)
          </h2>
          <div className="flex flex-col gap-4">
            <div>
              <div className="flex justify-between font-label text-label-md mb-1">
                <span>Banking &amp; KYC Impersonation</span>
                <span className="font-mono tabular-nums text-primary">38%</span>
              </div>
              <div className="h-2.5 bg-surface-container-lowest border border-outline-variant/40 rounded-full overflow-hidden">
                <div className="h-full bg-primary-container rounded-full" style={{ width: '38%' }} />
              </div>
            </div>
            <div>
              <div className="flex justify-between font-label text-label-md mb-1">
                <span>Fake Job &amp; Task Offers</span>
                <span className="font-mono tabular-nums text-warning">27%</span>
              </div>
              <div className="h-2.5 bg-surface-container-lowest border border-outline-variant/40 rounded-full overflow-hidden">
                <div
                  className="h-full bg-tertiary-container rounded-full"
                  style={{ width: '27%' }}
                />
              </div>
            </div>
            <div>
              <div className="flex justify-between font-label text-label-md mb-1">
                <span>Courier &amp; Customs Phishing</span>
                <span className="font-mono tabular-nums text-secondary">21%</span>
              </div>
              <div className="h-2.5 bg-surface-container-lowest border border-outline-variant/40 rounded-full overflow-hidden">
                <div className="h-full bg-secondary rounded-full" style={{ width: '21%' }} />
              </div>
            </div>
            <div>
              <div className="flex justify-between font-label text-label-md mb-1">
                <span>UPI Refund &amp; QR Scams</span>
                <span className="font-mono tabular-nums text-danger">14%</span>
              </div>
              <div className="h-2.5 bg-surface-container-lowest border border-outline-variant/40 rounded-full overflow-hidden">
                <div className="h-full bg-danger rounded-full" style={{ width: '14%' }} />
              </div>
            </div>
          </div>
        </section>

        {/* Manipulation Techniques */}
        <section className="lg:col-span-6 bg-surface-container border border-outline-variant rounded-lg p-6 flex flex-col gap-4">
          <h2 className="font-headline text-headline-sm text-on-surface">
            Frequent Manipulation Tactics
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="bg-surface-container-low border border-outline-variant rounded p-4">
              <p className="font-title text-title-md text-warning">Artificial Urgency</p>
              <p className="font-body text-body-sm text-on-surface-variant mt-1">
                &quot;Within 2 hours&quot; or &quot;Today only&quot; deadlines designed to stop
                verification.
              </p>
            </div>
            <div className="bg-surface-container-low border border-outline-variant rounded p-4">
              <p className="font-title text-title-md text-primary">Authority Spoofing</p>
              <p className="font-body text-body-sm text-on-surface-variant mt-1">
                Misusing bank, postal, or government department acronyms.
              </p>
            </div>
            <div className="bg-surface-container-low border border-outline-variant rounded p-4">
              <p className="font-title text-title-md text-secondary">Reward Bait</p>
              <p className="font-body text-body-sm text-on-surface-variant mt-1">
                High daily pay for minimal effort or unexpected cashback claims.
              </p>
            </div>
            <div className="bg-surface-container-low border border-outline-variant rounded p-4">
              <p className="font-title text-title-md text-danger">Fear of Penalty</p>
              <p className="font-body text-body-sm text-on-surface-variant mt-1">
                Threatening account suspension, SIM deactivation, or legal notice.
              </p>
            </div>
          </div>
        </section>
      </div>

      {/* Regional Language Awareness */}
      <section className="bg-surface-container border border-outline-variant rounded-lg p-6 flex flex-col gap-4">
        <h2 className="font-headline text-headline-sm text-on-surface">
          Regional Language Scam Awareness (Tamil &amp; Tanglish)
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-surface-container-low border border-outline-variant rounded p-4 flex flex-col gap-2">
            <span className="font-mono text-mono-sm text-primary">TANGLISH EXAMPLE</span>
            <p className="font-mono text-mono-md text-on-surface">
              &quot;Unga electricity bill update pannala na tonight power cut aagum.&quot;
            </p>
            <p className="font-body text-body-sm text-on-surface-variant">
              Uses familiar conversational Tamil verbs mixed with English utility terms to lower
              suspicion.
            </p>
          </div>
          <div className="bg-surface-container-low border border-outline-variant rounded p-4 flex flex-col gap-2">
            <span className="font-mono text-mono-sm text-primary">TAMIL SCRIPT EXAMPLE</span>
            <p className="font-mono text-mono-md text-on-surface">
              &quot;உங்கள் பார்சல் முகவரி தவறாக உள்ளது, உடனே லிங்கை கிளிக் செய்யவும்.&quot;
            </p>
            <p className="font-body text-body-sm text-on-surface-variant">
              Impersonates postal delivery alerts to harvest card details for a small
              &quot;redelivery fee&quot;.
            </p>
          </div>
        </div>
      </section>
    </WorkspaceLayout>
  );
};
