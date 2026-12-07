import React, { useEffect, useState } from 'react';
import { SafeImage } from '../components/SafeImage';
import { WorkspaceLayout } from '../components/WorkspaceLayout';
import { useAppState } from '../context/AppStateContext';
import { SAMPLE_OCR_IMAGE_URL } from '../data/seedData';
import { AnalysisRecord, RiskLevel } from '../types';

const SAMPLES = {
  kyc: 'Dear Customer, unga SBI account KYC expired today. Update immediately within 2 hours or account will be blocked permanently: http://sbi-kyc-verify-in.co',
  job: 'Congratulations! Your profile is shortlisted for Amazon Work From Home Data Entry (Rs 4,500/day). Pay Rs 499 refundable registration fee via UPI to confirm slot.',
  tamil:
    'உங்கள் பார்சல் டெலிவரி முகவரி முழுமையடையவில்லை. 12 மணி நேரத்திற்குள் முகவரியை உறுதிப்படுத்தவும்: http://indpost-track-help.in',
};

export const ScamScannerPage: React.FC = () => {
  const { scannerInitialMode, settings, addAnalysis, navigate, analyses } = useAppState();
  const [mode, setMode] = useState<'text' | 'screenshot'>(scannerInitialMode);
  const [language, setLanguage] = useState<string>(
    settings.defaultLanguage
  );
  const [messageInput, setMessageInput] = useState('');
  const [ocrText, setOcrText] = useState('');
  const [ocrEditing, setOcrEditing] = useState(false);
  const [previewSrc, setPreviewSrc] = useState<string>(SAMPLE_OCR_IMAGE_URL);
  const [previewLabel, setPreviewLabel] = useState<string>('Image Preview (Sample SMS)');
  const [ocrLoading, setOcrLoading] = useState(false);

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [progressPct, setProgressPct] = useState(0);
  const [activeStep, setActiveStep] = useState(1);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    setMode(scannerInitialMode);
  }, [scannerInitialMode]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg(null);
    const reader = new FileReader();
    reader.onload = async (ev) => {
      const dataUrl = ev.target?.result;
      if (typeof dataUrl !== 'string') return;
      setPreviewSrc(dataUrl);
      setPreviewLabel(`Uploaded: ${file.name}`);
      setOcrLoading(true);
      try {
        const res = await fetch('/api/ocr', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            imageBase64: dataUrl,
            mimeType: file.type || 'image/png',
            autoRedactPhones: settings.autoRedactPhones,
          }),
        });
        const data = (await res.json()) as { extractedText?: string; error?: string };
        if (!res.ok) {
          throw new Error(data.error || 'Failed to extract text from screenshot.');
        }
        setOcrText(data.extractedText || '');
      } catch (err) {
        setErrorMsg(
          err instanceof Error ? err.message : 'Unable to extract OCR text from image.'
        );
      } finally {
        setOcrLoading(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const runAnalysis = async (sourceText: string) => {
    const trimmed = sourceText.trim();
    if (!trimmed) {
      setErrorMsg('Please paste a suspicious message or extract text before analyzing.');
      return;
    }

    setErrorMsg(null);
    setIsAnalyzing(true);
    setProgressPct(25);
    setActiveStep(1);

    const step2Timer = window.setTimeout(() => {
      setProgressPct(55);
      setActiveStep(2);
    }, 350);
    const step3Timer = window.setTimeout(() => {
      setProgressPct(80);
      setActiveStep(3);
    }, 850);

    try {
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          languageHint: language,
        }),
      });

      const payload = await res.json();
      if (!res.ok) {
        throw new Error(payload.error || 'Analysis service returned an error.');
      }

      window.clearTimeout(step2Timer);
      window.clearTimeout(step3Timer);
      setProgressPct(100);
      setActiveStep(4);

      const now = new Date();
      const formattedTs = `${now.toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      })}, ${now.toTimeString().slice(0, 5)}`;

      const nextNum = 893 + analyses.length;
      const validLevels: RiskLevel[] = ['Low', 'Medium', 'High', 'Critical'];
      const normalizedLevel: RiskLevel = validLevels.includes(payload.riskLevel)
        ? payload.riskLevel
        : payload.riskScore >= 90
          ? 'Critical'
          : payload.riskScore >= 70
            ? 'High'
            : payload.riskScore >= 40
              ? 'Medium'
              : 'Low';

      const record: AnalysisRecord = {
        id: `cr-${Date.now()}`,
        code: `#CR-${nextNum}`,
        timestamp: formattedTs,
        snippet: `"${trimmed.slice(0, 48)}${trimmed.length > 48 ? '...' : ''}"`,
        fullMessage: trimmed,
        riskScore: Math.max(0, Math.min(100, Number(payload.riskScore) || 0)),
        riskLevel: normalizedLevel,
        detectedLanguage: payload.detectedLanguage || 'Auto-detected',
        shortLanguage: (payload.detectedLanguage || 'English').split(' ')[0],
        scamCategory: payload.scamCategory || 'Suspicious Message',
        confidence: Math.max(0, Math.min(100, Number(payload.confidence) || 85)),
        confidenceLabel: payload.confidenceLabel || 'High Certainty',
        summary: payload.summary || '',
        uncertaintyNote:
          payload.uncertaintyNote ||
          'Live domain registration age and sender carrier reputation require external verification.',
        highlightedPhrases: Array.isArray(payload.highlightedPhrases)
          ? payload.highlightedPhrases
          : [],
        indicators: Array.isArray(payload.indicators) ? payload.indicators : [],
        manipulationTactics: payload.manipulationTactics || 'Not established',
        requestedAction: payload.requestedAction || 'Not established',
        potentialHarm: payload.potentialHarm || 'Not established',
        safeActions: Array.isArray(payload.safeActions) ? payload.safeActions : [],
        journey: payload.journey,
      };

      addAnalysis(record);
      window.setTimeout(() => {
        setIsAnalyzing(false);
        navigate('results');
      }, 280);
    } catch (err) {
      window.clearTimeout(step2Timer);
      window.clearTimeout(step3Timer);
      setIsAnalyzing(false);
      setErrorMsg(err instanceof Error ? err.message : 'Failed to analyze message.');
    }
  };

  return (
    <WorkspaceLayout
      activeNav="scanner"
      title="Scam Scanner"
      subtitle="Analyze suspicious text or upload a chat screenshot for OCR extraction"
      maxWidthClass="max-w-6xl"
      headerAction={
        <button
          type="button"
          onClick={() => navigate('results')}
          className="inline-flex items-center gap-2 px-4 py-2 rounded bg-surface-container-high border border-outline-variant text-on-surface font-label text-label-lg hover:border-primary transition-colors whitespace-nowrap"
        >
          <span className="material-symbols-outlined text-title-md text-primary" aria-hidden="true">
            assessment
          </span>
          <span>Sample Results</span>
        </button>
      }
    >
      <div className="flex flex-col gap-6">
        {/* Mode Tabs & Language Selector */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div
            role="tablist"
            aria-label="Scanner input mode"
            className="inline-flex p-1 rounded bg-surface-container-low border border-outline-variant gap-1"
          >
            <button
              role="tab"
              type="button"
              aria-selected={mode === 'text'}
              onClick={() => setMode('text')}
              className={
                mode === 'text'
                  ? 'inline-flex items-center gap-2 px-4 py-2 rounded-sm bg-primary-container text-on-primary-container font-label text-label-lg transition-colors whitespace-nowrap'
                  : 'inline-flex items-center gap-2 px-4 py-2 rounded-sm text-on-surface-variant font-label text-label-lg hover:text-on-surface transition-colors whitespace-nowrap'
              }
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                subject
              </span>
              <span>Text Analysis</span>
            </button>
            <button
              role="tab"
              type="button"
              aria-selected={mode === 'screenshot'}
              onClick={() => setMode('screenshot')}
              className={
                mode === 'screenshot'
                  ? 'inline-flex items-center gap-2 px-4 py-2 rounded-sm bg-primary-container text-on-primary-container font-label text-label-lg transition-colors whitespace-nowrap'
                  : 'inline-flex items-center gap-2 px-4 py-2 rounded-sm text-on-surface-variant font-label text-label-lg hover:text-on-surface transition-colors whitespace-nowrap'
              }
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                screenshot_monitor
              </span>
              <span>Screenshot Analysis</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="lang-select" className="font-label text-label-md text-on-surface-variant">
              Language:
            </label>
            <select
              id="lang-select"
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="rounded bg-surface-container-lowest border border-outline-variant text-on-surface font-label text-label-md px-3 py-2 focus:border-primary-container focus:ring-1 focus:ring-primary-container"
            >
              <option value="auto">Auto Detect (Multilingual)</option>
              <option value="en">English</option>
              <option value="ta">Tamil (தமிழ்)</option>
              <option value="tanglish">Tamil-English (Tanglish)</option>
              <option value="hi">Hindi (हिंदी)</option>
              <option value="te">Telugu (తెలుగు)</option>
              <option value="ml">Malayalam (മലയാളം)</option>
              <option value="kn">Kannada (ಕನ್ನಡ)</option>
              <option value="bn">Bengali (বাংলা)</option>
              <option value="mr">Marathi (मराठी)</option>
            </select>
          </div>
        </div>

        {/* Text Analysis Panel */}
        {mode === 'text' ? (
          <div
            role="tabpanel"
            className="bg-surface-container border border-outline-variant rounded-lg p-6 flex flex-col gap-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <label htmlFor="message-input" className="font-title text-title-lg text-on-surface">
                Suspicious Message Content
              </label>
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-label text-label-sm text-on-surface-variant">Try sample:</span>
                <button
                  type="button"
                  onClick={() => setMessageInput(SAMPLES.kyc)}
                  className="px-2.5 py-1 rounded bg-surface-container-high border border-outline-variant font-label text-label-sm text-primary hover:border-primary"
                >
                  Tanglish Bank KYC
                </button>
                <button
                  type="button"
                  onClick={() => setMessageInput(SAMPLES.job)}
                  className="px-2.5 py-1 rounded bg-surface-container-high border border-outline-variant font-label text-label-sm text-primary hover:border-primary"
                >
                  Fake Job Offer
                </button>
                <button
                  type="button"
                  onClick={() => setMessageInput(SAMPLES.tamil)}
                  className="px-2.5 py-1 rounded bg-surface-container-high border border-outline-variant font-label text-label-sm text-primary hover:border-primary"
                >
                  Tamil Courier
                </button>
              </div>
            </div>

            <textarea
              id="message-input"
              rows={7}
              value={messageInput}
              onChange={(e) => setMessageInput(e.target.value)}
              placeholder="Paste a suspicious message here..."
              className="w-full rounded-md bg-surface-container-lowest border border-outline-variant p-4 font-mono text-mono-md text-on-surface placeholder:text-outline focus:border-primary-container focus:ring-1 focus:ring-primary-container focus:outline-none"
            />

            <div className="flex flex-wrap items-center justify-between gap-4">
              <button
                type="button"
                onClick={() => {
                  setMessageInput('');
                  setErrorMsg(null);
                  setIsAnalyzing(false);
                }}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded bg-surface-container-high text-on-surface border border-outline-variant font-label text-label-lg hover:border-primary transition-colors"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  restart_alt
                </span>
                <span>Clear &amp; Reset</span>
              </button>

              <button
                type="button"
                disabled={isAnalyzing}
                onClick={() => runAnalysis(messageInput)}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded bg-primary-container text-on-primary-container font-label text-label-lg hover:bg-primary hover:text-on-primary transition-colors disabled:opacity-60"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  radar
                </span>
                <span>{isAnalyzing ? 'Analyzing...' : 'Analyze Message'}</span>
              </button>
            </div>
          </div>
        ) : (
          /* Screenshot Analysis Panel */
          <div
            role="tabpanel"
            className="bg-surface-container border border-outline-variant rounded-lg p-6 flex flex-col gap-6"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Upload & Preview */}
              <div className="lg:col-span-5 flex flex-col gap-4">
                <div className="border-2 border-dashed border-outline-variant rounded-md p-5 bg-surface-container-low flex flex-col items-center text-center gap-3">
                  <span
                    className="material-symbols-outlined text-display-md-mobile text-primary-container"
                    aria-hidden="true"
                  >
                    cloud_upload
                  </span>
                  <div>
                    <p className="font-title text-title-md text-on-surface">
                      Drop screenshot here or browse
                    </p>
                    <p className="font-body text-body-sm text-on-surface-variant mt-1">
                      Supports PNG, JPG, WEBP up to 10 MB
                    </p>
                  </div>
                  <label className="cursor-pointer px-4 py-2 rounded bg-surface-container-high border border-outline-variant font-label text-label-md text-on-surface hover:border-primary">
                    <span>Choose File</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="sr-only"
                      onChange={handleImageUpload}
                    />
                  </label>
                </div>

                <div className="bg-surface-container-lowest border border-outline-variant rounded-md p-3 flex flex-col gap-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-label text-label-sm text-on-surface-variant truncate">
                      {previewLabel}
                    </span>
                    <span className="font-mono text-mono-sm text-secondary shrink-0">
                      {ocrLoading ? 'Extracting...' : 'OCR Ready'}
                    </span>
                  </div>
                  <SafeImage
                    src={previewSrc}
                    alt="Uploaded suspicious SMS screenshot preview"
                    className="w-full h-56 object-cover rounded"
                    fallbackTitle="SMS Screenshot Preview"
                    fallbackIcon="screenshot_monitor"
                  />
                </div>
              </div>

              {/* Extracted OCR Text Preview with Edit Option */}
              <div className="lg:col-span-7 flex flex-col gap-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h2 className="font-title text-title-lg text-on-surface">Extracted OCR Text</h2>
                    <p className="font-body text-body-sm text-on-surface-variant">
                      Review or correct any OCR characters before running Scam Journey analysis.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setOcrEditing((prev) => !prev)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-surface-container-high border border-outline-variant font-label text-label-md text-primary hover:border-primary shrink-0"
                  >
                    <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                      {ocrEditing ? 'check' : 'edit'}
                    </span>
                    <span>{ocrEditing ? 'Done Editing' : 'Edit Text'}</span>
                  </button>
                </div>

                <textarea
                  rows={9}
                  readOnly={!ocrEditing}
                  value={ocrLoading ? 'Extracting text from uploaded screenshot...' : ocrText}
                  onChange={(e) => setOcrText(e.target.value)}
                  className="w-full rounded-md bg-surface-container-lowest border border-outline-variant p-4 font-mono text-mono-md text-on-surface focus:border-primary-container focus:ring-1 focus:ring-primary-container focus:outline-none"
                />

                <div className="flex items-center justify-end gap-3">
                  <button
                    type="button"
                    disabled={isAnalyzing || ocrLoading}
                    onClick={() => runAnalysis(ocrText)}
                    className="inline-flex items-center gap-2 px-6 py-2.5 rounded bg-primary-container text-on-primary-container font-label text-label-lg hover:bg-primary hover:text-on-primary transition-colors disabled:opacity-60"
                  >
                    <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                      radar
                    </span>
                    <span>Analyze Extracted Text</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Error Feedback */}
        {errorMsg && (
          <div
            role="alert"
            className="bg-error-container border border-danger rounded-lg p-4 flex items-start gap-3 text-on-error-container"
          >
            <span className="material-symbols-outlined shrink-0" aria-hidden="true">
              error
            </span>
            <p className="font-body text-body-md">{errorMsg}</p>
          </div>
        )}

        {/* Analysis Loading Progress State */}
        {isAnalyzing && (
          <section
            aria-live="polite"
            className="bg-surface-container border border-primary rounded-lg p-6 flex flex-col gap-4"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span
                  className="material-symbols-outlined text-primary-container animate-spin"
                  aria-hidden="true"
                >
                  progress_activity
                </span>
                <h2 className="font-headline text-headline-sm text-on-surface">
                  Analyzing Scam Journey...
                </h2>
              </div>
              <span className="font-mono text-mono-md text-primary tabular-nums">
                {progressPct}%
              </span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-surface-container-lowest border border-outline-variant/40 overflow-hidden">
              <div
                className="h-full bg-primary-container rounded-full transition-all duration-surface-enter"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 font-label text-label-md">
              <div
                className={`flex items-center gap-2 ${
                  activeStep >= 1 ? 'text-secondary' : 'text-on-surface-variant'
                }`}
              >
                <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                  {activeStep >= 1 ? 'check_circle' : 'radio_button_unchecked'}
                </span>{' '}
                1. Language Detected
              </div>
              <div
                className={`flex items-center gap-2 ${
                  activeStep > 2
                    ? 'text-secondary'
                    : activeStep === 2
                      ? 'text-primary'
                      : 'text-on-surface-variant'
                }`}
              >
                <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                  {activeStep > 2 ? 'check_circle' : activeStep === 2 ? 'pending' : 'radio_button_unchecked'}
                </span>{' '}
                2. Extracting Tactics
              </div>
              <div
                className={`flex items-center gap-2 ${
                  activeStep > 3
                    ? 'text-secondary'
                    : activeStep === 3
                      ? 'text-primary'
                      : 'text-on-surface-variant'
                }`}
              >
                <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                  {activeStep > 3 ? 'check_circle' : activeStep === 3 ? 'pending' : 'radio_button_unchecked'}
                </span>{' '}
                3. Mapping 5 Stages
              </div>
              <div
                className={`flex items-center gap-2 ${
                  activeStep >= 4 ? 'text-secondary' : 'text-on-surface-variant'
                }`}
              >
                <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                  {activeStep >= 4 ? 'check_circle' : 'radio_button_unchecked'}
                </span>{' '}
                4. Safe Intervention
              </div>
            </div>
          </section>
        )}
      </div>
    </WorkspaceLayout>
  );
};
