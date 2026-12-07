import React, { useState } from 'react';
import { WorkspaceLayout } from '../components/WorkspaceLayout';
import { useAppState } from '../context/AppStateContext';
import { UserSettings } from '../types';

export const UserSettingsPage: React.FC = () => {
  const { settings, updateSettings, clearAllAnalyses, totalBaselineCount, navigate } =
    useAppState();
  const [confirmClear, setConfirmClear] = useState(false);
  const [clearedMessage, setClearedMessage] = useState(false);

  const handleConfirmDelete = () => {
    clearAllAnalyses();
    setConfirmClear(false);
    setClearedMessage(true);
  };

  return (
    <WorkspaceLayout
      activeNav="settings"
      title="User Settings"
      subtitle="Account profile, language defaults, privacy controls, and data management"
      maxWidthClass="max-w-4xl"
    >
      {/* Account Info */}
      <section className="bg-surface-container border border-outline-variant rounded-lg p-6 flex flex-col gap-4">
        <h2 className="font-headline text-headline-sm text-on-surface">Account Information</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-on-surface">Full Name</span>
            <input
              type="text"
              value={settings.fullName}
              onChange={(e) => updateSettings({ fullName: e.target.value })}
              className="rounded bg-surface-container-lowest border border-outline-variant px-3.5 py-2.5 text-on-surface"
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-on-surface">Email Address</span>
            <input
              type="email"
              value={settings.email}
              onChange={(e) => updateSettings({ email: e.target.value })}
              className="rounded bg-surface-container-lowest border border-outline-variant px-3.5 py-2.5 text-on-surface"
            />
          </label>
        </div>
      </section>

      {/* Language & Privacy */}
      <section className="bg-surface-container border border-outline-variant rounded-lg p-6 flex flex-col gap-5">
        <h2 className="font-headline text-headline-sm text-on-surface">
          Language &amp; Privacy Preferences
        </h2>
        <label className="flex flex-col gap-1.5 max-w-sm">
          <span className="font-label text-label-md text-on-surface">Default Scanner Language</span>
          <select
            value={settings.defaultLanguage}
            onChange={(e) =>
              updateSettings({
                defaultLanguage: e.target.value,
              })
            }
            className="rounded bg-surface-container-lowest border border-outline-variant px-3.5 py-2.5 text-on-surface"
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
        </label>

        <div className="flex flex-col gap-3 pt-2 border-t border-outline-variant">
          <label className="flex items-center justify-between gap-4 cursor-pointer">
            <div>
              <p className="font-title text-title-md text-on-surface">
                Auto-redact phone numbers in OCR previews
              </p>
              <p className="font-body text-body-sm text-on-surface-variant">
                Masks personal contact digits before saving incident notes.
              </p>
            </div>
            <input
              type="checkbox"
              checked={settings.autoRedactPhones}
              onChange={(e) => updateSettings({ autoRedactPhones: e.target.checked })}
              className="rounded bg-surface-container-lowest border-outline text-primary-container focus:ring-primary-container"
            />
          </label>
          <label className="flex items-center justify-between gap-4 cursor-pointer">
            <div>
              <p className="font-title text-title-md text-on-surface">
                Save analysis history locally
              </p>
              <p className="font-body text-body-sm text-on-surface-variant">
                Disable to run one-off scans without keeping history rows.
              </p>
            </div>
            <input
              type="checkbox"
              checked={settings.saveHistoryLocally}
              onChange={(e) => updateSettings({ saveHistoryLocally: e.target.checked })}
              className="rounded bg-surface-container-lowest border-outline text-primary-container focus:ring-primary-container"
            />
          </label>
        </div>
      </section>

      {/* Data Management & Destructive Zone */}
      <section className="bg-surface-container border border-outline-variant rounded-lg p-6 flex flex-col gap-4">
        <h2 className="font-headline text-headline-sm text-on-surface">
          Data Management &amp; Session
        </h2>
        <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded bg-surface-container-low border border-outline-variant">
          <div>
            <p className="font-title text-title-md text-on-surface">Delete Stored Analyses</p>
            <p className="font-body text-body-sm text-on-surface-variant">
              Permanently clear all {totalBaselineCount} stored scan records from this workspace.
            </p>
          </div>
          {!confirmClear ? (
            <button
              type="button"
              onClick={() => {
                setConfirmClear(true);
                setClearedMessage(false);
              }}
              className="px-4 py-2 rounded bg-error-container text-on-error-container border border-danger font-label text-label-md hover:bg-danger hover:text-on-danger transition-colors whitespace-nowrap"
            >
              Delete Stored Analyses
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setConfirmClear(false)}
                className="px-3 py-2 rounded bg-surface-container-high border border-outline-variant font-label text-label-md text-on-surface"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="px-4 py-2 rounded bg-danger text-on-danger font-label text-label-md hover:opacity-90"
              >
                Confirm Delete
              </button>
            </div>
          )}
        </div>

        {clearedMessage && (
          <div className="p-3 rounded bg-secondary-container text-on-secondary-container font-body text-body-sm">
            Stored analyses have been cleared from this local workspace.
          </div>
        )}

        <div className="flex items-center justify-end pt-2">
          <button
            type="button"
            onClick={() => navigate('auth')}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-surface-container-high border border-outline-variant text-on-surface font-label text-label-lg hover:border-primary transition-colors"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              logout
            </span>
            <span>Log Out</span>
          </button>
        </div>
      </section>
    </WorkspaceLayout>
  );
};
