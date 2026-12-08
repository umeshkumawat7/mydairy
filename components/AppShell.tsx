'use client';

import React from 'react';
import { useDairy } from './DairyContext';
import type { ScreenId } from '@/lib/types';

const PRIMARY_SCREENS_WITH_BOTTOM_NAV: ScreenId[] = [
  'home',
  'farmers',
  'collect',
  'billing',
  'more',
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const {
    activeScreen,
    navigate,
    center,
    user,
    isSyncing,
    connectGoogleCloud,
    syncNow,
    printSlip,
    closePrintSlip,
    toast,
    t,
  } = useDairy();

  const isLoginScreen = activeScreen === 'login';
  const showMobileBottomNav = PRIMARY_SCREENS_WITH_BOTTOM_NAV.includes(activeScreen);

  const sidebarItems: { id: ScreenId; label: string; icon: string }[] = [
    { id: 'home', label: t('home'), icon: 'home' },
    { id: 'collect', label: t('milkCollection'), icon: 'water_drop' },
    { id: 'shift-entries', label: 'Shift Entries', icon: 'fact_check' },
    { id: 'farmers', label: t('farmers'), icon: 'groups' },
    { id: 'khata-entry', label: 'Khata Entry', icon: 'currency_rupee' },
    { id: 'billing', label: t('billingPayouts'), icon: 'receipt_long' },
    { id: 'rate-charts', label: 'Rate Charts', icon: 'table_chart' },
    { id: 'more', label: t('moreSettings'), icon: 'settings' },
  ];

  const isNavActive = (id: ScreenId) => {
    if (id === activeScreen) return true;
    if (id === 'farmers' && (activeScreen === 'farmer-profile' || activeScreen === 'add-farmer')) return true;
    if (id === 'billing' && activeScreen === 'bill-detail') return true;
    if (id === 'rate-charts' && activeScreen === 'upload-rate-chart') return true;
    return false;
  };

  if (isLoginScreen) {
    return (
      <div className="min-h-screen bg-background text-on-surface relative">
        {children}
        {toast && (
          <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-full bg-on-surface text-surface font-label text-label-sm shadow-lg whitespace-nowrap">
            {toast}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-on-surface flex">
      {/* Desktop Persistent Navigation Sidebar (lg+) */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 xl:w-72 shrink-0 bg-surface border-r border-outline sticky top-0 h-screen">
        {/* Brand Header */}
        <div className="px-gutter-lg py-5 border-b border-outline flex items-center gap-gutter-md">
          <div className="w-10 h-10 rounded-md bg-primary text-on-primary flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined icon-filled text-headline-md" aria-hidden="true">
              water_drop
            </span>
          </div>
          <div className="min-w-0">
            <div className="font-headline text-title-lg text-on-surface truncate">DairyFlow</div>
            <div className="font-body text-label-sm text-on-surface-variant truncate">
              {center.centerName}
            </div>
          </div>
        </div>

        {/* Navigation Links */}
        <nav aria-label="Desktop Navigation" className="flex-1 overflow-y-auto p-gutter-md flex flex-col gap-1">
          {sidebarItems.map((item) => {
            const active = isNavActive(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigate(item.id, { editMilkEntryId: null, editFarmerId: null })}
                className={`min-h-11 px-3.5 rounded-md flex items-center gap-gutter-md font-label text-label-lg transition-colors text-left ${
                  active
                    ? 'bg-primary-container text-on-primary-container'
                    : 'text-on-surface-variant hover:bg-surface-variant hover:text-on-surface'
                }`}
              >
                <span
                  className={`material-symbols-outlined text-headline-md ${
                    active ? 'icon-filled text-primary' : ''
                  }`}
                  aria-hidden="true"
                >
                  {item.icon}
                </span>
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Cloud Sync Footer */}
        <div className="p-gutter-md border-t border-outline flex flex-col gap-gutter-sm">
          <div className="px-3 py-2.5 rounded-md bg-surface-variant flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="font-label text-label-sm text-on-surface truncate">
                {user ? user.displayName || user.email : center.operatorName}
              </div>
              <div className="font-body text-label-sm text-on-surface-variant truncate">
                {user ? 'Cloud Backup Active' : 'Offline-Ready Local'}
              </div>
            </div>
            <span
              className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                user ? 'bg-primary' : 'bg-warning'
              }`}
              aria-hidden="true"
            />
          </div>
          <button
            type="button"
            onClick={() => (user ? syncNow() : connectGoogleCloud())}
            disabled={isSyncing}
            className="min-h-10 px-3 rounded-md bg-primary text-on-primary font-label text-label-sm flex items-center justify-center gap-1.5 hover:opacity-95 transition-opacity disabled:opacity-60"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              {user ? 'sync' : 'cloud_upload'}
            </span>
            <span>
              {isSyncing ? 'Syncing...' : user ? 'Sync to Cloud Now' : 'Connect Google Backup'}
            </span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col min-h-screen relative">
        <div className="flex-1 flex flex-col w-full max-w-md md:max-w-2xl lg:max-w-5xl mx-auto bg-background">
          {children}
        </div>

        {/* Mobile / Tablet Persistent Bottom Navigation Bar */}
        {showMobileBottomNav && (
          <nav
            aria-label="Primary Navigation"
            className="lg:hidden sticky bottom-0 z-30 w-full max-w-md md:max-w-2xl mx-auto bg-surface border-t border-outline px-2 py-1.5 grid grid-cols-5 items-center"
          >
            <button
              type="button"
              onClick={() => navigate('home')}
              aria-current={activeScreen === 'home' ? 'page' : undefined}
              className={`min-h-12 flex flex-col items-center justify-center gap-0.5 transition-colors ${
                activeScreen === 'home'
                  ? 'text-primary'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              <span
                className={`material-symbols-outlined text-headline-md ${
                  activeScreen === 'home' ? 'icon-filled' : ''
                }`}
                aria-hidden="true"
              >
                home
              </span>
              <span className="font-label text-label-sm">{t('home')}</span>
            </button>

            <button
              type="button"
              onClick={() => navigate('farmers')}
              aria-current={activeScreen === 'farmers' ? 'page' : undefined}
              className={`min-h-12 flex flex-col items-center justify-center gap-0.5 transition-colors ${
                activeScreen === 'farmers'
                  ? 'text-primary'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              <span
                className={`material-symbols-outlined text-headline-md ${
                  activeScreen === 'farmers' ? 'icon-filled' : ''
                }`}
                aria-hidden="true"
              >
                groups
              </span>
              <span className="font-label text-label-sm">{t('farmers')}</span>
            </button>

            <button
              type="button"
              onClick={() => navigate('collect', { editMilkEntryId: null })}
              aria-current={activeScreen === 'collect' ? 'page' : undefined}
              className="flex flex-col items-center justify-center -mt-4"
            >
              <span className="inline-flex items-center justify-center w-14 h-12 rounded-full bg-primary text-on-primary border-4 border-background shadow-sm">
                <span
                  className={`material-symbols-outlined text-headline-md ${
                    activeScreen === 'collect' ? 'icon-filled' : ''
                  }`}
                  aria-hidden="true"
                >
                  water_drop
                </span>
              </span>
              <span className="font-label text-label-sm text-primary mt-0.5">{t('collect')}</span>
            </button>

            <button
              type="button"
              onClick={() => navigate('billing')}
              aria-current={activeScreen === 'billing' ? 'page' : undefined}
              className={`min-h-12 flex flex-col items-center justify-center gap-0.5 transition-colors ${
                activeScreen === 'billing'
                  ? 'text-primary'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              <span
                className={`material-symbols-outlined text-headline-md ${
                  activeScreen === 'billing' ? 'icon-filled' : ''
                }`}
                aria-hidden="true"
              >
                receipt_long
              </span>
              <span className="font-label text-label-sm">{t('billing')}</span>
            </button>

            <button
              type="button"
              onClick={() => navigate('more')}
              aria-current={activeScreen === 'more' ? 'page' : undefined}
              className={`min-h-12 flex flex-col items-center justify-center gap-0.5 transition-colors ${
                activeScreen === 'more'
                  ? 'text-primary'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              <span
                className={`material-symbols-outlined text-headline-md ${
                  activeScreen === 'more' ? 'icon-filled' : ''
                }`}
                aria-hidden="true"
              >
                more_horiz
              </span>
              <span className="font-label text-label-sm">{t('more')}</span>
            </button>
          </nav>
        )}
      </div>

      {/* 58mm Thermal Printer Receipt Preview Modal */}
      {printSlip && (
        <div
          className="fixed inset-0 z-50 bg-on-surface/50 backdrop-blur-[2px] flex items-center justify-center p-gutter-lg"
          role="dialog"
          aria-modal="true"
          aria-label="Thermal Printer Slip Preview"
          onClick={closePrintSlip}
        >
          <div
            className="w-full max-w-xs bg-surface border border-outline rounded-lg p-gutter-lg flex flex-col gap-gutter-md shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-primary">
                <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                  print
                </span>
                <span className="font-label text-label-lg text-on-surface">
                  58mm Thermal Slip
                </span>
              </div>
              <button
                type="button"
                onClick={closePrintSlip}
                aria-label="Close print preview"
                className="w-9 h-9 rounded-md inline-flex items-center justify-center text-on-surface-variant hover:bg-surface-variant"
              >
                <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                  close
                </span>
              </button>
            </div>

            {/* Paper Receipt Body */}
            <div className="bg-background border border-dashed border-outline-strong rounded-sm p-gutter-md font-mono text-mono-md flex flex-col gap-2 tabular-nums">
              <div className="text-center border-b border-dashed border-outline-strong pb-2">
                <div className="font-bold text-on-surface text-body-md">{center.centerName}</div>
                <div className="text-label-sm text-on-surface-variant">{printSlip.subtitle}</div>
              </div>
              <div className="font-bold text-on-surface text-label-sm">{printSlip.farmerLabel}</div>
              <div className="flex flex-col gap-1 border-y border-dashed border-outline-strong py-2">
                {printSlip.rows.map((r, i) => (
                  <div key={i} className="flex items-center justify-between gap-2 text-label-sm">
                    <span className="text-on-surface-variant">{r.label}</span>
                    <span className="text-on-surface font-semibold">{r.value}</span>
                  </div>
                ))}
              </div>
              <div className="flex items-center justify-between text-title-md font-bold text-primary pt-1">
                <span>{printSlip.totalLabel}</span>
                <span>{printSlip.totalValue}</span>
              </div>
              {printSlip.footerNote && (
                <div className="text-center text-label-sm text-on-surface-variant pt-1">
                  {printSlip.footerNote}
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-gutter-sm">
              <button
                type="button"
                onClick={closePrintSlip}
                className="min-h-11 rounded-md bg-surface border border-outline-strong text-on-surface font-label text-label-sm hover:bg-surface-variant"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  if (typeof window !== 'undefined') window.print();
                  closePrintSlip();
                }}
                className="min-h-11 rounded-md bg-primary text-on-primary font-label text-label-sm flex items-center justify-center gap-1.5 hover:opacity-95"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  print
                </span>
                <span>Print Now</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Global Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-24 lg:bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-full bg-on-surface text-surface font-label text-label-sm shadow-lg flex items-center gap-2 whitespace-nowrap max-w-[90vw]"
        >
          <span className="material-symbols-outlined icon-filled text-primary-container text-title-md" aria-hidden="true">
            check_circle
          </span>
          <span className="truncate">{toast}</span>
        </div>
      )}
    </div>
  );
}
