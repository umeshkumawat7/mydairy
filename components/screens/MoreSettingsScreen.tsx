'use client';

import React, { useState } from 'react';
import { useDairy } from '../DairyContext';

export function MoreSettingsScreen() {
  const {
    center,
    updateCenterProfile,
    auditLogs,
    lastSyncedAt,
    printerConnected,
    user,
    isSyncing,
    connectGoogleCloud,
    disconnectGoogleCloud,
    syncNow,
    navigate,
    openPrintSlip,
    showToast,
    t,
  } = useDairy();

  const [showAllAudit, setShowAllAudit] = useState(false);
  const [editProfileOpen, setEditProfileOpen] = useState(false);
  const [centerName, setCenterName] = useState(center.centerName);
  const [village, setVillage] = useState(center.village);
  const [centerCode, setCenterCode] = useState(center.centerCode);
  const [operatorName, setOperatorName] = useState(center.operatorName);

  const initials = center.centerName
    .split(' ')
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || '')
    .join('');

  const displayedLogs = showAllAudit ? auditLogs : auditLogs.slice(0, 2);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateCenterProfile({
      centerName: centerName.trim() || center.centerName,
      village: village.trim() || center.village,
      centerCode: centerCode.trim() || center.centerCode,
      operatorName: operatorName.trim() || center.operatorName,
    });
    setEditProfileOpen(false);
    showToast('Dairy center profile updated');
  };

  return (
    <div className="flex-1 flex flex-col">
      {/* Top App Bar */}
      <header className="sticky top-0 z-20 bg-surface border-b border-outline px-gutter-lg py-gutter-md flex items-center justify-between">
        <h1 className="font-headline text-headline-md text-on-surface">{t('moreSettings')}</h1>
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-primary-container text-on-primary-container font-label text-label-sm">
          <span className="w-2 h-2 rounded-full bg-primary" aria-hidden="true" />
          {user ? 'Cloud Online' : 'Online'}
        </span>
      </header>

      {/* Main Scrollable Content */}
      <main className="flex-1 px-gutter-lg py-gutter-lg pb-8 flex flex-col gap-gutter-lg">
        {/* Dairy Profile Card */}
        <section
          aria-label="Dairy Center Profile"
          className="bg-surface border border-outline rounded-md p-gutter-lg flex items-center justify-between gap-gutter-md"
        >
          <div className="flex items-center gap-gutter-md min-w-0">
            <span className="w-12 h-12 shrink-0 rounded-full bg-primary text-on-primary font-headline text-title-lg inline-flex items-center justify-center">
              {initials || 'SK'}
            </span>
            <div className="flex flex-col gap-0.5 min-w-0">
              <h2 className="font-title text-title-lg text-on-surface truncate">
                {center.centerName}
              </h2>
              <span className="font-body text-label-sm text-on-surface-variant tabular-nums truncate">
                {center.village} • Code: {center.centerCode}
              </span>
              <span className="font-label text-label-sm text-primary truncate">
                Operator: {center.operatorName}
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              setCenterName(center.centerName);
              setVillage(center.village);
              setCenterCode(center.centerCode);
              setOperatorName(center.operatorName);
              setEditProfileOpen(true);
            }}
            aria-label="Edit dairy profile"
            className="w-12 h-12 shrink-0 rounded-md inline-flex items-center justify-center text-on-surface-variant hover:bg-surface-variant"
          >
            <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
              chevron_right
            </span>
          </button>
        </section>

        {/* Two-column split on desktop for Printer & Sync + Center Management */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-lg items-start">
          {/* Hardware & Sync Setup Card */}
          <section aria-label="Printer and Sync Setup" className="flex flex-col gap-gutter-sm">
            <h2 className="font-title text-title-md text-on-surface">Printer &amp; Sync</h2>
            <div className="bg-surface border border-outline rounded-md divide-y divide-outline">
              {/* Bluetooth Printer */}
              <div className="p-gutter-lg flex items-center justify-between gap-gutter-sm">
                <div className="flex items-center gap-gutter-md min-w-0">
                  <span className="w-10 h-10 shrink-0 rounded-md bg-primary-container text-primary inline-flex items-center justify-center">
                    <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                      print
                    </span>
                  </span>
                  <div className="flex flex-col gap-0.5 min-w-0">
                    <span className="font-title text-title-md text-on-surface">
                      Bluetooth Thermal Printer
                    </span>
                    <span className="font-body text-label-sm text-on-surface-variant">
                      58mm PosPrint • {printerConnected ? 'Connected' : 'Disconnected'}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    openPrintSlip({
                      title: 'Printer Self-Test',
                      subtitle: `${center.centerCode} • 58mm PosPrint`,
                      farmerLabel: 'THERMAL TEST RECEIPT',
                      rows: [
                        { label: 'Paper Width', value: '58mm' },
                        { label: 'Operator', value: center.operatorName },
                        { label: 'Status', value: 'READY OK' },
                      ],
                      totalLabel: 'PRINT CHECK',
                      totalValue: 'PASSED',
                      footerNote: 'DairyFlow Bluetooth Print Verified',
                    })
                  }
                  className="min-h-12 px-3 rounded-md border border-primary text-primary font-label text-label-sm shrink-0 hover:bg-primary-container transition-colors"
                >
                  Test Print
                </button>
              </div>

              {/* Offline Cloud Sync */}
              <div className="p-gutter-lg flex items-center justify-between gap-gutter-sm">
                <div className="flex items-center gap-gutter-md min-w-0">
                  <span className="w-10 h-10 shrink-0 rounded-md bg-primary-container text-primary inline-flex items-center justify-center">
                    <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                      cloud_done
                    </span>
                  </span>
                  <div className="flex flex-col gap-0.5 min-w-0">
                    <span className="font-title text-title-md text-on-surface">
                      Offline Cloud Sync
                    </span>
                    <span className="font-body text-label-sm text-on-surface-variant truncate">
                      {user
                        ? `${user.email} • Synced ${lastSyncedAt}`
                        : `Last synced ${lastSyncedAt}`}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={isSyncing}
                  onClick={() => (user ? syncNow() : connectGoogleCloud())}
                  className="min-h-12 px-3 rounded-md border border-outline-strong text-on-surface font-label text-label-sm shrink-0 hover:bg-surface-variant transition-colors disabled:opacity-60"
                >
                  {isSyncing ? 'Syncing...' : user ? 'Sync Now' : 'Connect'}
                </button>
              </div>

              {/* Auto-Print Toggle */}
              <label className="p-gutter-lg min-h-12 flex items-center justify-between gap-gutter-md cursor-pointer select-none">
                <span className="font-title text-title-md text-on-surface">
                  Auto-Print Milk Slips
                </span>
                <input
                  type="checkbox"
                  checked={center.autoPrint}
                  onChange={(e) => updateCenterProfile({ autoPrint: e.target.checked })}
                  className="sr-only"
                />
                <span
                  className={`w-11 h-6 shrink-0 rounded-full p-0.5 flex items-center transition-colors ${
                    center.autoPrint ? 'bg-primary justify-end' : 'bg-outline-strong justify-start'
                  }`}
                >
                  <span className="w-5 h-5 rounded-full bg-surface" />
                </span>
              </label>
            </div>
          </section>

          {/* Management & Settings Links */}
          <section aria-label="Center Management" className="flex flex-col gap-gutter-sm">
            <h2 className="font-title text-title-md text-on-surface">Center Management</h2>
            <div className="bg-surface border border-outline rounded-md divide-y divide-outline">
              <button
                type="button"
                onClick={() => navigate('rate-charts')}
                className="w-full min-h-12 px-gutter-lg py-gutter-md flex items-center justify-between gap-gutter-sm hover:bg-surface-variant transition-colors text-left"
              >
                <div className="flex items-center gap-gutter-md">
                  <span className="material-symbols-outlined text-primary text-title-lg" aria-hidden="true">
                    table_chart
                  </span>
                  <span className="font-title text-title-md text-on-surface">
                    Rate Charts (Cow &amp; Buffalo)
                  </span>
                </div>
                <span
                  className="material-symbols-outlined text-on-surface-variant text-headline-md"
                  aria-hidden="true"
                >
                  chevron_right
                </span>
              </button>

              <button
                type="button"
                onClick={() => navigate('khata-entry', { khataMode: 'feed' })}
                className="w-full min-h-12 px-gutter-lg py-gutter-md flex items-center justify-between gap-gutter-sm hover:bg-surface-variant transition-colors text-left"
              >
                <div className="flex items-center gap-gutter-md">
                  <span className="material-symbols-outlined text-primary text-title-lg" aria-hidden="true">
                    inventory_2
                  </span>
                  <span className="font-title text-title-md text-on-surface">
                    Pashu Aahar Inventory
                  </span>
                </div>
                <span
                  className="material-symbols-outlined text-on-surface-variant text-headline-md"
                  aria-hidden="true"
                >
                  chevron_right
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  const nextLang = center.language === 'en' ? 'hi' : 'en';
                  updateCenterProfile({ language: nextLang });
                  showToast(
                    nextLang === 'hi' ? 'भाषा हिन्दी में बदली गई' : 'Language switched to English'
                  );
                }}
                className="w-full min-h-12 px-gutter-lg py-gutter-md flex items-center justify-between gap-gutter-sm hover:bg-surface-variant transition-colors text-left"
              >
                <div className="flex items-center gap-gutter-md">
                  <span className="material-symbols-outlined text-primary text-title-lg" aria-hidden="true">
                    translate
                  </span>
                  <span className="font-title text-title-md text-on-surface">App Language</span>
                </div>
                <span className="font-label text-label-sm text-primary">
                  {center.language === 'hi' ? 'हिन्दी (Switch)' : 'English (Switch)'}
                </span>
              </button>

              <button
                type="button"
                onClick={async () => {
                  if (user) await disconnectGoogleCloud();
                  navigate('login');
                }}
                className="w-full min-h-12 px-gutter-lg py-gutter-md flex items-center justify-between gap-gutter-sm hover:bg-error-container transition-colors text-left"
              >
                <div className="flex items-center gap-gutter-md">
                  <span className="material-symbols-outlined text-error text-title-lg" aria-hidden="true">
                    logout
                  </span>
                  <span className="font-title text-title-md text-error">Logout</span>
                </div>
                <span
                  className="material-symbols-outlined text-error text-headline-md"
                  aria-hidden="true"
                >
                  chevron_right
                </span>
              </button>
            </div>
          </section>
        </div>

        {/* Audit Log Preview */}
        <section aria-label="Activity Audit Log" className="flex flex-col gap-gutter-sm">
          <div className="flex items-center justify-between">
            <h2 className="font-title text-title-md text-on-surface">Recent Audit Log</h2>
            <button
              type="button"
              onClick={() => setShowAllAudit((s) => !s)}
              className="font-label text-label-sm text-primary hover:underline"
            >
              {showAllAudit ? 'Show Less' : 'View All'}
            </button>
          </div>
          <div className="bg-surface border border-outline rounded-md divide-y divide-outline">
            {displayedLogs.map((log) => (
              <div
                key={log.id}
                className="px-gutter-lg py-gutter-md flex items-center justify-between gap-gutter-sm"
              >
                <div className="flex flex-col gap-0.5 min-w-0">
                  <span className="font-label text-label-lg text-on-surface truncate">
                    {log.title}
                  </span>
                  <span className="font-body text-label-sm text-on-surface-variant tabular-nums">
                    {log.meta}
                  </span>
                </div>
                <span
                  className={`px-2 py-0.5 rounded-sm font-label text-label-sm shrink-0 ${
                    log.badge === 'Synced'
                      ? 'bg-primary-container text-on-primary-container'
                      : 'bg-surface-variant text-on-surface-variant'
                  }`}
                >
                  {log.badge}
                </span>
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* Edit Dairy Center Profile Modal */}
      {editProfileOpen && (
        <div
          className="fixed inset-0 z-50 bg-on-surface/50 backdrop-blur-[2px] flex items-center justify-center p-gutter-lg"
          role="dialog"
          aria-modal="true"
          aria-label="Edit Dairy Center Profile"
          onClick={() => setEditProfileOpen(false)}
        >
          <form
            onSubmit={handleSaveProfile}
            className="w-full max-w-md bg-surface border border-outline rounded-lg p-gutter-lg flex flex-col gap-gutter-md shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="font-headline text-title-lg text-on-surface">
              Edit Dairy Center Profile
            </h2>
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm text-on-surface-variant">Center Name</span>
              <input
                type="text"
                value={centerName}
                onChange={(e) => setCenterName(e.target.value.slice(0, 120))}
                className="w-full min-h-11 px-3 rounded-md bg-background border border-outline-strong text-body-md text-on-surface focus:border-primary focus:outline-none"
              />
            </label>
            <div className="grid grid-cols-2 gap-gutter-md">
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm text-on-surface-variant">
                  Center Village
                </span>
                <input
                  type="text"
                  value={village}
                  onChange={(e) => setVillage(e.target.value.slice(0, 120))}
                  className="w-full min-h-11 px-3 rounded-md bg-background border border-outline-strong text-body-md text-on-surface focus:border-primary focus:outline-none"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm text-on-surface-variant">Center Code</span>
                <input
                  type="text"
                  value={centerCode}
                  onChange={(e) => setCenterCode(e.target.value.slice(0, 32))}
                  className="w-full min-h-11 px-3 rounded-md bg-background border border-outline-strong text-body-md text-on-surface focus:border-primary focus:outline-none"
                />
              </label>
            </div>
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm text-on-surface-variant">
                Operator Name
              </span>
              <input
                type="text"
                value={operatorName}
                onChange={(e) => setOperatorName(e.target.value.slice(0, 100))}
                className="w-full min-h-11 px-3 rounded-md bg-background border border-outline-strong text-body-md text-on-surface focus:border-primary focus:outline-none"
              />
            </label>
            <div className="grid grid-cols-2 gap-gutter-sm pt-2">
              <button
                type="button"
                onClick={() => setEditProfileOpen(false)}
                className="min-h-11 rounded-md bg-surface border border-outline-strong text-on-surface font-label text-label-sm"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="min-h-11 rounded-md bg-primary text-on-primary font-label text-label-sm"
              >
                Save Changes
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
