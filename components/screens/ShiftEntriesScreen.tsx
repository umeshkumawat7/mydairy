'use client';

import React, { useMemo, useState } from 'react';
import { useDairy } from '../DairyContext';
import { formatINR, getShortDate } from '@/lib/dairyData';

type FilterChip = 'all' | 'cow' | 'buffalo' | 'unsynced';

export function ShiftEntriesScreen() {
  const {
    center,
    milkEntries,
    selectedShift,
    setSelectedShift,
    selectedDate,
    goBack,
    navigate,
    openPrintSlip,
    syncNow,
    showToast,
  } = useDairy();

  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState<FilterChip>('all');

  const shiftEntries = useMemo(
    () =>
      milkEntries.filter(
        (e) => e.date === selectedDate && e.shift === selectedShift
      ),
    [milkEntries, selectedDate, selectedShift]
  );

  const counts = useMemo(() => {
    return {
      all: shiftEntries.length,
      cow: shiftEntries.filter((e) => e.milkType === 'Cow').length,
      buffalo: shiftEntries.filter((e) => e.milkType === 'Buffalo').length,
      unsynced: shiftEntries.filter((e) => !e.synced).length,
    };
  }, [shiftEntries]);

  const filteredEntries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return shiftEntries.filter((e) => {
      if (filter === 'cow' && e.milkType !== 'Cow') return false;
      if (filter === 'buffalo' && e.milkType !== 'Buffalo') return false;
      if (filter === 'unsynced' && e.synced) return false;
      if (q) {
        return (
          e.farmerCode.toLowerCase().includes(q) ||
          e.farmerName.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [shiftEntries, filter, searchQuery]);

  const totals = useMemo(() => {
    const litres = filteredEntries.reduce((acc, e) => acc + e.quantity, 0);
    const amount = filteredEntries.reduce((acc, e) => acc + e.amount, 0);
    return { count: filteredEntries.length, litres, amount };
  }, [filteredEntries]);

  return (
    <div className="flex-1 flex flex-col">
      {/* Top App Bar (No Bottom Nav) */}
      <header className="sticky top-0 z-20 bg-surface border-b border-outline px-gutter-lg py-gutter-md flex items-center justify-between gap-gutter-sm">
        <div className="flex items-center gap-gutter-sm">
          <button
            type="button"
            onClick={() => goBack('home')}
            aria-label="Back to Home Dashboard"
            className="w-12 h-12 -ml-2 rounded-md inline-flex items-center justify-center text-on-surface hover:bg-surface-variant transition-colors"
          >
            <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
              arrow_back
            </span>
          </button>
          <h1 className="font-headline text-headline-md text-on-surface">Shift Entries</h1>
        </div>
        <button
          type="button"
          onClick={() =>
            setSelectedShift(selectedShift === 'Morning' ? 'Evening' : 'Morning')
          }
          className="min-h-10 px-3 rounded-full bg-surface-variant text-on-surface font-label text-label-sm tabular-nums inline-flex items-center gap-1 whitespace-nowrap hover:bg-outline/60 transition-colors"
        >
          <span>
            {selectedShift} • {getShortDate(selectedDate)}
          </span>
          <span className="material-symbols-outlined text-title-md text-on-surface-variant" aria-hidden="true">
            expand_more
          </span>
        </button>
      </header>

      {/* Main Scrollable Content */}
      <main className="flex-1 px-gutter-lg py-gutter-lg pb-6 flex flex-col gap-gutter-md">
        {/* Search & Filter Section */}
        <section aria-label="Search and filter shift entries" className="flex flex-col gap-gutter-md">
          <label className="relative flex items-center">
            <span
              className="material-symbols-outlined text-on-surface-variant text-title-lg absolute left-3.5 pointer-events-none"
              aria-hidden="true"
            >
              search
            </span>
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by Farmer Code or Name..."
              className="w-full min-h-12 pl-11 pr-gutter-md rounded-md bg-surface border border-outline text-on-surface placeholder:text-on-surface-variant font-body text-body-md focus:border-primary focus:ring-2 focus:ring-primary-container focus:outline-none"
            />
          </label>

          <div className="flex items-center gap-gutter-sm overflow-x-auto pb-1 no-scrollbar">
            <button
              type="button"
              onClick={() => setFilter('all')}
              className={`min-h-12 px-4 rounded-full font-label text-label-sm tabular-nums whitespace-nowrap shrink-0 transition-colors ${
                filter === 'all'
                  ? 'bg-primary text-on-primary'
                  : 'bg-surface border border-outline text-on-surface hover:bg-surface-variant'
              }`}
            >
              All ({counts.all})
            </button>
            <button
              type="button"
              onClick={() => setFilter('cow')}
              className={`min-h-12 px-4 rounded-full font-label text-label-sm tabular-nums whitespace-nowrap shrink-0 transition-colors ${
                filter === 'cow'
                  ? 'bg-primary text-on-primary'
                  : 'bg-surface border border-outline text-on-surface hover:bg-surface-variant'
              }`}
            >
              Cow ({counts.cow})
            </button>
            <button
              type="button"
              onClick={() => setFilter('buffalo')}
              className={`min-h-12 px-4 rounded-full font-label text-label-sm tabular-nums whitespace-nowrap shrink-0 transition-colors ${
                filter === 'buffalo'
                  ? 'bg-primary text-on-primary'
                  : 'bg-surface border border-outline text-on-surface hover:bg-surface-variant'
              }`}
            >
              Buffalo ({counts.buffalo})
            </button>
            <button
              type="button"
              onClick={() => setFilter('unsynced')}
              className={`min-h-12 px-4 rounded-full font-label text-label-sm tabular-nums whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 transition-colors ${
                filter === 'unsynced'
                  ? 'bg-primary text-on-primary'
                  : 'bg-surface border border-outline text-on-surface hover:bg-surface-variant'
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  filter === 'unsynced' ? 'bg-surface' : 'bg-warning'
                }`}
                aria-hidden="true"
              />
              <span>Unsynced ({counts.unsynced})</span>
            </button>
          </div>
        </section>

        {/* Shift Entries List */}
        <section
          aria-label="Today's shift entries"
          className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-md"
        >
          {filteredEntries.length === 0 ? (
            <div className="lg:col-span-2 bg-surface border border-outline rounded-md p-gutter-xl text-center flex flex-col items-center gap-2">
              <span className="font-title text-title-md text-on-surface">
                No matching shift entries
              </span>
              <span className="font-body text-body-md text-on-surface-variant">
                Try clearing your filter or add a new milk collection entry.
              </span>
            </div>
          ) : (
            filteredEntries.map((entry) => (
              <article
                key={entry.id}
                className="bg-surface border border-outline rounded-md p-gutter-lg flex flex-col gap-gutter-sm"
              >
                <header className="flex items-center justify-between gap-gutter-sm">
                  <div className="flex items-center gap-1.5 min-w-0 flex-wrap">
                    <h2 className="font-title text-title-md text-on-surface tabular-nums">
                      #{entry.farmerCode} {entry.farmerName}
                    </h2>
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
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="font-body text-label-sm text-on-surface-variant tabular-nums">
                      {entry.time}
                    </span>
                    {entry.synced ? (
                      <span
                        className="material-symbols-outlined icon-filled text-primary text-title-md"
                        aria-label="Synced"
                      >
                        cloud_done
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => syncNow()}
                        className="px-2 py-0.5 rounded-full bg-warning-container text-on-warning-container font-label text-label-sm hover:opacity-90"
                      >
                        Pending Sync
                      </button>
                    )}
                  </div>
                </header>

                <p className="font-body text-label-sm text-on-surface-variant tabular-nums">
                  Qty: {entry.quantity.toFixed(1)} L • Fat: {entry.fat.toFixed(1)} • SNF:{' '}
                  {entry.snf.toFixed(1)} • @{formatINR(entry.rate, true)}
                </p>

                <footer className="flex items-center justify-between gap-gutter-sm pt-gutter-sm border-t border-outline">
                  <span className="font-headline text-title-lg text-primary tabular-nums">
                    {formatINR(entry.amount, true)}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        openPrintSlip({
                          title: 'Milk Collection Slip',
                          subtitle: `${entry.shift} • ${entry.date} • ${entry.time}`,
                          farmerLabel: `#${entry.farmerCode} ${entry.farmerName} (${entry.milkType})`,
                          rows: [
                            { label: 'Quantity', value: `${entry.quantity.toFixed(2)} L` },
                            { label: 'FAT / SNF', value: `${entry.fat.toFixed(1)} / ${entry.snf.toFixed(1)}` },
                            { label: 'Rate / L', value: formatINR(entry.rate, true) },
                          ],
                          totalLabel: 'TOTAL',
                          totalValue: formatINR(entry.amount, true),
                          footerNote: `${center.centerName} • ${center.operatorName}`,
                        })
                      }
                      aria-label={`Print slip for ${entry.farmerName}`}
                      className="w-11 h-11 rounded-md bg-surface border border-outline text-on-surface inline-flex items-center justify-center hover:bg-surface-variant"
                    >
                      <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                        print
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        const text = `${center.centerName} Slip: #${entry.farmerCode} ${entry.farmerName} (${entry.date} ${entry.shift}) - ${entry.quantity.toFixed(1)}L ${entry.milkType}, Fat ${entry.fat}, SNF ${entry.snf} @ ${formatINR(entry.rate, true)} = ${formatINR(entry.amount, true)}`;
                        if (typeof navigator !== 'undefined' && navigator.clipboard) {
                          navigator.clipboard.writeText(text).catch(() => {});
                        }
                        showToast(`WhatsApp slip copied for #${entry.farmerCode} ${entry.farmerName}`);
                      }}
                      aria-label={`Share ${entry.farmerName} slip on WhatsApp`}
                      className="w-11 h-11 rounded-md bg-surface border border-outline text-primary inline-flex items-center justify-center hover:bg-surface-variant"
                    >
                      <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                        share
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => navigate('collect', { editMilkEntryId: entry.id })}
                      aria-label={`Edit entry for ${entry.farmerName}`}
                      className="w-11 h-11 rounded-md bg-surface border border-outline text-on-surface-variant inline-flex items-center justify-center hover:bg-surface-variant"
                    >
                      <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                        edit
                      </span>
                    </button>
                  </div>
                </footer>
              </article>
            ))
          )}
        </section>
      </main>

      {/* Sticky Bottom Summary Bar */}
      <footer className="sticky bottom-0 z-20 bg-primary-container border-t border-primary px-gutter-lg py-gutter-md grid grid-cols-3 items-center gap-gutter-sm tabular-nums">
        <span className="font-label text-label-lg text-on-primary-container">
          {totals.count} Entries
        </span>
        <span className="font-label text-label-lg text-on-primary-container text-center">
          {totals.litres.toFixed(1)} L Milk
        </span>
        <span className="font-headline text-title-lg text-primary text-right">
          {formatINR(totals.amount, true)}
        </span>
      </footer>
    </div>
  );
}
