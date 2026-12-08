'use client';

import React, { useMemo, useState } from 'react';
import { useDairy } from '../DairyContext';
import { AVAILABLE_DATES, formatINR } from '@/lib/dairyData';

export function HomeDashboardScreen() {
  const {
    center,
    farmers,
    milkEntries,
    selectedShift,
    setSelectedShift,
    selectedDate,
    setSelectedDate,
    navigate,
    printerConnected,
    setPrinterConnected,
    syncNow,
    isSyncing,
    showToast,
    t,
  } = useDairy();

  const [dateMenuOpen, setDateMenuOpen] = useState(false);

  const shiftEntries = useMemo(
    () =>
      milkEntries.filter(
        (e) => e.date === selectedDate && e.shift === selectedShift
      ),
    [milkEntries, selectedDate, selectedShift]
  );

  const unsyncedCount = useMemo(
    () => milkEntries.filter((e) => !e.synced).length,
    [milkEntries]
  );

  // Compute live shift metrics
  const stats = useMemo(() => {
    const cowLitres = shiftEntries
      .filter((e) => e.milkType === 'Cow')
      .reduce((acc, e) => acc + e.quantity, 0);
    const buffaloLitres = shiftEntries
      .filter((e) => e.milkType === 'Buffalo')
      .reduce((acc, e) => acc + e.quantity, 0);
    const totalLitres = cowLitres + buffaloLitres;
    const totalAmount = shiftEntries.reduce((acc, e) => acc + e.amount, 0);

    const avgFat =
      shiftEntries.length > 0
        ? shiftEntries.reduce((acc, e) => acc + e.fat, 0) / shiftEntries.length
        : 0;
    const avgSnf =
      shiftEntries.length > 0
        ? shiftEntries.reduce((acc, e) => acc + e.snf, 0) / shiftEntries.length
        : 0;

    const uniqueFarmers = new Set(shiftEntries.map((e) => e.farmerId)).size;
    const activeFarmersTotal = farmers.filter((f) => f.active).length;

    return {
      totalLitres,
      cowLitres,
      buffaloLitres,
      totalAmount,
      avgFat,
      avgSnf,
      uniqueFarmers,
      activeFarmersTotal,
    };
  }, [shiftEntries, farmers]);

  const recentList = shiftEntries.length > 0 ? shiftEntries.slice(0, 6) : milkEntries.slice(0, 4);

  return (
    <div className="flex-1 flex flex-col">
      {/* Top App Bar */}
      <header className="sticky top-0 z-20 bg-surface border-b border-outline px-gutter-lg py-gutter-md flex items-center justify-between gap-gutter-sm">
        <div className="flex flex-col min-w-0">
          <h1 className="font-headline text-title-lg text-on-surface leading-tight truncate">
            {center.centerName}
          </h1>
          <span className="font-body text-label-sm text-on-surface-variant tabular-nums">
            {selectedDate}
          </span>
        </div>
        <div className="flex items-center gap-gutter-sm shrink-0">
          <button
            type="button"
            onClick={() => syncNow()}
            disabled={isSyncing}
            role="status"
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full font-label text-label-sm transition-colors ${
              unsyncedCount > 0
                ? 'bg-warning-container text-on-warning-container'
                : 'bg-primary-container text-on-primary-container'
            }`}
          >
            <span
              className={`w-2 h-2 rounded-full ${
                unsyncedCount > 0 ? 'bg-warning' : 'bg-primary'
              }`}
              aria-hidden="true"
            />
            <span>
              {isSyncing
                ? 'Syncing...'
                : unsyncedCount > 0
                ? `${unsyncedCount} Pending`
                : t('synced')}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              const next = !printerConnected;
              setPrinterConnected(next);
              showToast(
                next
                  ? '58mm PosPrint Thermal Printer Connected'
                  : 'Bluetooth Thermal Printer Disconnected'
              );
            }}
            aria-label={
              printerConnected
                ? 'Bluetooth thermal printer connected'
                : 'Bluetooth thermal printer disconnected'
            }
            className={`inline-flex items-center justify-center w-9 h-9 rounded-full transition-colors ${
              printerConnected
                ? 'bg-primary-container text-primary'
                : 'bg-surface-variant text-on-surface-variant'
            }`}
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              print
            </span>
          </button>
        </div>
      </header>

      {/* Main Scrollable Content */}
      <main className="flex-1 px-gutter-lg py-gutter-lg pb-8 flex flex-col gap-gutter-lg">
        {/* Shift Selector Strip */}
        <section aria-label="Shift selector" className="flex items-center justify-between gap-gutter-md relative">
          <div className="flex-1 max-w-md bg-surface border border-outline rounded-full p-1 grid grid-cols-2 gap-1">
            <button
              type="button"
              onClick={() => setSelectedShift('Morning')}
              className={`min-h-12 rounded-full font-label text-label-lg flex items-center justify-center gap-1.5 transition-colors ${
                selectedShift === 'Morning'
                  ? 'bg-primary text-on-primary'
                  : 'bg-surface text-on-surface-variant hover:bg-surface-variant'
              }`}
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                wb_sunny
              </span>
              <span>{t('morning')}</span>
            </button>
            <button
              type="button"
              onClick={() => setSelectedShift('Evening')}
              className={`min-h-12 rounded-full font-label text-label-lg flex items-center justify-center gap-1.5 transition-colors ${
                selectedShift === 'Evening'
                  ? 'bg-primary text-on-primary'
                  : 'bg-surface text-on-surface-variant hover:bg-surface-variant'
              }`}
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                nights_stay
              </span>
              <span>{t('evening')}</span>
            </button>
          </div>

          <div className="relative">
            <button
              type="button"
              onClick={() => setDateMenuOpen((o) => !o)}
              aria-label="Select shift date"
              className="w-12 h-12 shrink-0 rounded-md bg-surface border border-outline text-on-surface flex items-center justify-center hover:bg-surface-variant transition-colors"
            >
              <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                calendar_today
              </span>
            </button>

            {dateMenuOpen && (
              <div className="absolute right-0 mt-2 w-44 bg-surface border border-outline rounded-md shadow-lg py-1 z-30">
                {AVAILABLE_DATES.map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => {
                      setSelectedDate(d);
                      setDateMenuOpen(false);
                    }}
                    className={`w-full px-3.5 py-2.5 text-left font-label text-label-sm tabular-nums flex items-center justify-between hover:bg-surface-variant ${
                      selectedDate === d ? 'text-primary bg-primary-container/50' : 'text-on-surface'
                    }`}
                  >
                    <span>{d}</span>
                    {selectedDate === d && (
                      <span className="material-symbols-outlined text-title-md text-primary" aria-hidden="true">
                        check
                      </span>
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Top Dashboard Grid: Hero Shift Summary + Quick Actions */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
          {/* Hero Shift Summary Card */}
          <article className="lg:col-span-7 bg-surface border border-outline rounded-md overflow-hidden flex flex-col">
            <div className="h-1.5 w-full bg-primary" aria-hidden="true" />
            <div className="p-gutter-lg flex flex-col gap-gutter-md">
              <div className="grid grid-cols-3 gap-gutter-sm">
                <div className="flex flex-col gap-0.5">
                  <span className="font-label text-label-sm text-on-surface-variant">
                    {t('totalMilk')}
                  </span>
                  <span className="font-headline text-headline-md text-on-surface tabular-nums">
                    {stats.totalLitres.toFixed(1)} L
                  </span>
                </div>
                <div className="flex flex-col gap-0.5">
                  <span className="font-label text-label-sm text-on-surface-variant">
                    {t('avgFatSnf')}
                  </span>
                  <span className="font-headline text-headline-md text-on-surface tabular-nums">
                    {stats.avgFat > 0
                      ? `${stats.avgFat.toFixed(1)} / ${stats.avgSnf.toFixed(1)}`
                      : '— / —'}
                  </span>
                </div>
                <div className="flex flex-col gap-0.5 text-right">
                  <span className="font-label text-label-sm text-on-surface-variant">
                    {t('totalAmount')}
                  </span>
                  <span className="font-headline text-headline-md text-primary tabular-nums">
                    {formatINR(Math.round(stats.totalAmount))}
                  </span>
                </div>
              </div>

              <div className="pt-gutter-md border-t border-outline flex items-center justify-between gap-gutter-xs flex-wrap">
                <span className="px-2.5 py-1 rounded-sm bg-surface-variant text-on-surface font-label text-label-sm tabular-nums">
                  Cow: {stats.cowLitres.toFixed(1)} L
                </span>
                <span className="px-2.5 py-1 rounded-sm bg-surface-variant text-on-surface font-label text-label-sm tabular-nums">
                  Buffalo: {stats.buffaloLitres.toFixed(1)} L
                </span>
                <span className="px-2.5 py-1 rounded-sm bg-primary-container text-on-primary-container font-label text-label-sm tabular-nums">
                  Farmers: {stats.uniqueFarmers}/{stats.activeFarmersTotal}
                </span>
              </div>
            </div>
          </article>

          {/* Quick Actions (2x2 Grid) */}
          <section aria-label="Quick Actions" className="lg:col-span-5 flex flex-col gap-gutter-sm">
            <h2 className="font-title text-title-md text-on-surface">{t('quickActions')}</h2>
            <div className="grid grid-cols-2 items-stretch gap-gutter-md">
              <button
                type="button"
                onClick={() => navigate('collect', { editMilkEntryId: null })}
                className="h-full min-h-24 bg-primary-container border border-primary rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-sm text-left transition-opacity hover:opacity-95"
              >
                <span
                  className="material-symbols-outlined icon-filled text-primary text-headline-lg"
                  aria-hidden="true"
                >
                  add_circle
                </span>
                <span className="font-title text-title-md text-on-primary-container">
                  {t('milkEntry')}
                </span>
              </button>

              <button
                type="button"
                onClick={() => navigate('khata-entry', { khataMode: 'advance' })}
                className="h-full min-h-24 bg-surface border border-outline rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-sm text-left transition-colors hover:bg-surface-variant"
              >
                <span className="material-symbols-outlined text-primary text-headline-lg" aria-hidden="true">
                  currency_rupee
                </span>
                <span className="font-title text-title-md text-on-surface">
                  {t('advanceUdhaar')}
                </span>
              </button>

              <button
                type="button"
                onClick={() => navigate('khata-entry', { khataMode: 'feed' })}
                className="h-full min-h-24 bg-surface border border-outline rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-sm text-left transition-colors hover:bg-surface-variant"
              >
                <span className="material-symbols-outlined text-primary text-headline-lg" aria-hidden="true">
                  inventory_2
                </span>
                <span className="font-title text-title-md text-on-surface">
                  {t('pashuAahar')}
                </span>
              </button>

              <button
                type="button"
                onClick={() => navigate('rate-charts')}
                className="h-full min-h-24 bg-surface border border-outline rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-sm text-left transition-colors hover:bg-surface-variant"
              >
                <span className="material-symbols-outlined text-primary text-headline-lg" aria-hidden="true">
                  table_chart
                </span>
                <span className="font-title text-title-md text-on-surface">
                  {t('rateChart')}
                </span>
              </button>
            </div>
          </section>
        </div>

        {/* Recent Entries Section */}
        <section aria-label="Recent Entries" className="flex flex-col gap-gutter-sm">
          <div className="flex items-center justify-between">
            <h2 className="font-title text-title-md text-on-surface">{t('recentEntries')}</h2>
            <button
              type="button"
              onClick={() => navigate('shift-entries')}
              className="font-label text-label-lg text-primary min-h-12 inline-flex items-center hover:underline"
            >
              {t('viewAll')}
            </button>
          </div>

          <div className="bg-surface border border-outline rounded-md divide-y divide-outline">
            {recentList.length === 0 ? (
              <div className="p-gutter-xl text-center flex flex-col items-center gap-2">
                <span className="font-title text-title-md text-on-surface">
                  No milk entries recorded for this shift yet
                </span>
                <button
                  type="button"
                  onClick={() => navigate('collect', { editMilkEntryId: null })}
                  className="mt-2 min-h-11 px-4 rounded-md bg-primary text-on-primary font-label text-label-sm"
                >
                  + Record First Entry
                </button>
              </div>
            ) : (
              recentList.map((entry) => (
                <button
                  key={entry.id}
                  type="button"
                  onClick={() => navigate('farmer-profile', { farmerId: entry.farmerId })}
                  className="w-full text-left px-gutter-lg py-gutter-md flex items-center justify-between gap-gutter-md hover:bg-surface-variant/60 transition-colors"
                >
                  <div className="flex items-center gap-gutter-md min-w-0">
                    <span className="inline-flex items-center justify-center w-10 h-10 shrink-0 rounded-full bg-surface-variant text-on-surface font-label text-label-sm tabular-nums">
                      #{entry.farmerCode}
                    </span>
                    <div className="flex flex-col min-w-0">
                      <div className="flex items-center gap-gutter-sm flex-wrap">
                        <span className="font-title text-title-md text-on-surface truncate">
                          {entry.farmerName}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-sm font-label text-label-sm ${
                            entry.milkType === 'Buffalo'
                              ? 'bg-primary-container text-on-primary-container'
                              : 'bg-surface-variant text-on-surface-variant'
                          }`}
                        >
                          {entry.milkType}
                        </span>
                      </div>
                      <span className="font-body text-label-sm text-on-surface-variant tabular-nums">
                        {entry.quantity.toFixed(1)} L • Fat {entry.fat.toFixed(1)} • SNF{' '}
                        {entry.snf.toFixed(1)}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="font-title text-title-md text-on-surface tabular-nums">
                      {formatINR(entry.amount, true)}
                    </span>
                    <span
                      className={`material-symbols-outlined icon-filled text-title-md ${
                        entry.synced ? 'text-primary' : 'text-warning'
                      }`}
                      aria-label={entry.synced ? 'Synced' : 'Pending Sync'}
                    >
                      {entry.synced ? 'check_circle' : 'schedule'}
                    </span>
                  </div>
                </button>
              ))
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
