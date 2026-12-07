import React from 'react';
import { useAppState } from '../context/AppStateContext';

export const LandingPage: React.FC = () => {
  const { navigate, selectAnalysis, analyses } = useAppState();

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface font-body antialiased">
      {/* Top Navigation */}
      <header className="sticky top-0 z-30 bg-surface/90 backdrop-blur-md border-b border-outline-variant">
        <div className="max-w-7xl mx-auto px-gutter-lg py-gutter-md flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => navigate('landing')}
            className="flex items-center gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container rounded text-left"
          >
            <div className="w-9 h-9 rounded bg-primary-container text-on-primary-container flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-headline-sm" aria-hidden="true">
                shield_lock
              </span>
            </div>
            <div className="flex flex-col">
              <span className="font-headline text-title-lg text-on-surface tracking-tight whitespace-nowrap">
                CyberRaksha
              </span>
              <span className="font-label text-label-sm text-primary whitespace-nowrap">
                Scam Journey Intelligence
              </span>
            </div>
          </button>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => navigate('auth')}
              className="inline-flex items-center px-4 py-2 rounded bg-surface-container-high text-on-surface border border-outline-variant font-label text-label-lg hover:border-primary transition-colors duration-state-change whitespace-nowrap"
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => navigate('scanner')}
              className="inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-5 py-2 sm:py-2.5 rounded bg-primary-container text-on-primary-container font-label text-label-md sm:text-label-lg whitespace-nowrap hover:bg-primary hover:text-on-primary transition-colors duration-state-change"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                radar
              </span>
              <span>Analyze a Message</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden border-b border-outline-variant bg-surface-dim">
          <div className="max-w-7xl mx-auto px-gutter-lg py-section lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-6 flex flex-col gap-6">
              <div className="inline-flex items-center gap-2 self-start px-3 py-1 rounded-full bg-surface-container-high border border-outline-variant">
                <span className="w-2 h-2 rounded-full bg-secondary" aria-hidden="true" />
                <span className="font-label text-label-md text-secondary">
                  Decode the Threat. Understand the Risk. Act Safely.
                </span>
              </div>

              <h1 className="font-display text-display-lg-mobile md:text-display-lg text-on-surface text-balance">
                Don&apos;t Just Detect Scams. Understand Their Journey.
              </h1>

              <p className="font-body text-body-lg text-on-surface-variant max-w-prose text-pretty">
                CyberRaksha is an intelligent, multilingual digital safety platform that breaks down
                suspicious messages and screenshots into clear, evidence-backed stages—showing who
                is impersonated, how pressure is applied, and what safe step to take next.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <button
                  type="button"
                  onClick={() => navigate('scanner')}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded bg-primary-container text-on-primary-container font-label text-label-lg hover:bg-primary hover:text-on-primary transition-colors duration-state-change whitespace-nowrap"
                >
                  <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                    document_scanner
                  </span>
                  <span>Analyze a Message</span>
                </button>
                <button
                  type="button"
                  onClick={() => navigate('auth')}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded bg-surface-container-high text-on-surface border border-outline-variant font-label text-label-lg hover:border-primary transition-colors duration-state-change whitespace-nowrap"
                >
                  <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                    lock
                  </span>
                  <span>Sign In to Workspace</span>
                </button>
              </div>

              <div className="grid grid-cols-3 gap-4 pt-4 border-t border-outline-variant">
                <div>
                  <p className="font-headline text-headline-sm text-primary tabular-nums">5 Stages</p>
                  <p className="font-body text-body-sm text-on-surface-variant">
                    Explainable Scam Journey
                  </p>
                </div>
                <div>
                  <p className="font-headline text-headline-sm text-secondary tabular-nums">
                    Multiple Languages
                  </p>
                  <p className="font-body text-body-sm text-on-surface-variant">
                    EN, Tamil, Hindi, Telugu &amp; more
                  </p>
                </div>
                <div>
                  <p className="font-headline text-headline-sm text-on-surface tabular-nums">
                    Zero Storage
                  </p>
                  <p className="font-body text-body-sm text-on-surface-variant">
                    Privacy-first analysis
                  </p>
                </div>
              </div>
            </div>

            {/* Interactive Product Preview */}
            <div className="lg:col-span-6">
              <div className="bg-surface-container border border-outline-variant rounded-lg p-6 flex flex-col gap-5">
                <div className="flex items-center justify-between gap-4 border-b border-outline-variant pb-4">
                  <div className="flex items-center gap-3">
                    <span
                      className="material-symbols-outlined text-primary-container"
                      aria-hidden="true"
                    >
                      troubleshoot
                    </span>
                    <div>
                      <h2 className="font-title text-title-lg text-on-surface">
                        Live Sample Analysis Preview
                      </h2>
                      <p className="font-mono text-mono-sm text-on-surface-variant">
                        Detected: Tamil-English • Banking KYC
                      </p>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-error-container text-on-error-container font-label text-label-sm whitespace-nowrap">
                    <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
                      gpp_maybe
                    </span>
                    <span>High Risk • 86/100</span>
                  </span>
                </div>

                <div className="bg-surface-container-lowest border border-outline-variant rounded p-4 font-mono text-mono-md text-on-surface-variant leading-relaxed">
                  &quot;Dear Customer, unga{' '}
                  <span className="bg-error-container text-on-error-container px-1 rounded-sm">
                    SBI account KYC expired today
                  </span>
                  . Update immediately within{' '}
                  <span className="bg-tertiary-container text-on-tertiary-container px-1 rounded-sm">
                    2 hours
                  </span>{' '}
                  or account will be blocked:{' '}
                  <span className="text-danger underline">http://sbi-kyc-verify-in.co</span>&quot;
                </div>

                <div className="flex items-center justify-between pt-2">
                  <span className="font-body text-body-sm text-on-surface-variant">
                    Confidence: 89% • Evidence-based explanation
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      const target = analyses[0]?.id ?? 'cr-892';
                      selectAnalysis(target, 'journey');
                    }}
                    className="font-label text-label-md text-primary hover:underline inline-flex items-center gap-1 whitespace-nowrap"
                  >
                    <span>Inspect Scam Journey</span>
                    <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                      arrow_forward
                    </span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-surface-container-lowest border-t border-outline-variant">
        <div className="max-w-7xl mx-auto px-gutter-lg py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="material-symbols-outlined text-primary" aria-hidden="true">
              shield_lock
            </span>
            <span className="font-headline text-title-md text-on-surface">CyberRaksha</span>
            <span className="font-body text-body-sm text-on-surface-variant">
              • Scam Journey Intelligence
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-6 font-label text-label-md text-on-surface-variant">
            <button
              type="button"
              onClick={() => navigate('dashboard')}
              className="hover:text-primary transition-colors"
            >
              Dashboard
            </button>
            <button
              type="button"
              onClick={() => navigate('scanner')}
              className="hover:text-primary transition-colors"
            >
              Scam Scanner
            </button>
            <button
              type="button"
              onClick={() => navigate('safe-action')}
              className="hover:text-primary transition-colors"
            >
              SafeAction Center
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};
