'use client';

import React, { useMemo, useState } from 'react';
import { useDairy } from '../DairyContext';
import { formatINR } from '@/lib/dairyData';

type ProfileTab = 'passbook' | 'khata' | 'bills';

export function FarmerProfileScreen() {
  const {
    farmers,
    milkEntries,
    khataEntries,
    bills,
    selectedFarmerId,
    getFarmerSummary,
    goBack,
    navigate,
    showToast,
  } = useDairy();

  const [activeTab, setActiveTab] = useState<ProfileTab>('passbook');

  const farmer = useMemo(
    () => farmers.find((f) => f.id === selectedFarmerId) || farmers[0],
    [farmers, selectedFarmerId]
  );

  const summary = useMemo(
    () => (farmer ? getFarmerSummary(farmer.id) : { milkTotal: 0, khataTotal: 0, netBalance: 0 }),
    [farmer, getFarmerSummary]
  );

  const farmerMilkEntries = useMemo(
    () => milkEntries.filter((e) => e.farmerId === farmer?.id),
    [milkEntries, farmer]
  );

  const farmerKhataEntries = useMemo(
    () => khataEntries.filter((k) => k.farmerId === farmer?.id),
    [khataEntries, farmer]
  );

  const farmerBills = useMemo(
    () => bills.filter((b) => b.farmerId === farmer?.id),
    [bills, farmer]
  );

  if (!farmer) return null;

  return (
    <div className="flex-1 flex flex-col">
      {/* Top App Bar (No Bottom Nav) */}
      <header className="sticky top-0 z-20 bg-surface border-b border-outline px-gutter-lg py-gutter-md flex items-center justify-between gap-gutter-sm">
        <div className="flex items-center gap-gutter-sm">
          <button
            type="button"
            onClick={() => goBack('farmers')}
            aria-label="Back to Farmers Directory"
            className="w-12 h-12 -ml-2 rounded-md inline-flex items-center justify-center text-on-surface hover:bg-surface-variant transition-colors"
          >
            <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
              arrow_back
            </span>
          </button>
          <h1 className="font-headline text-headline-md text-on-surface">Farmer Profile</h1>
        </div>
        <button
          type="button"
          onClick={() => navigate('add-farmer', { editFarmerId: farmer.id })}
          aria-label="Edit farmer profile"
          className="w-12 h-12 -mr-2 rounded-md inline-flex items-center justify-center text-on-surface hover:bg-surface-variant transition-colors"
        >
          <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
            edit
          </span>
        </button>
      </header>

      {/* Main Scrollable Content */}
      <main className="flex-1 px-gutter-lg py-gutter-lg pb-8 flex flex-col gap-gutter-lg">
        {/* Top Row on Desktop: Identity + Balance */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-lg">
          {/* Farmer Header Card */}
          <section
            aria-label="Farmer identity"
            className="bg-surface border border-outline rounded-md p-gutter-lg flex items-center justify-between gap-gutter-sm"
          >
            <div className="flex items-center gap-gutter-md min-w-0">
              <span className="inline-flex items-center justify-center w-12 h-12 shrink-0 rounded-full bg-primary-container text-on-primary-container font-label text-label-lg tabular-nums">
                #{farmer.code}
              </span>
              <div className="flex flex-col gap-0.5 min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <h2 className="font-title text-title-lg text-on-surface">{farmer.name}</h2>
                  <span
                    className={`px-2 py-0.5 rounded-sm font-label text-label-sm ${
                      farmer.milkType === 'Cow'
                        ? 'bg-surface-variant text-on-surface-variant'
                        : 'bg-primary-container text-on-primary-container'
                    }`}
                  >
                    {farmer.milkType}
                  </span>
                </div>
                <span className="font-body text-label-sm text-on-surface-variant tabular-nums">
                  {farmer.village} • {farmer.phone}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => showToast(`Calling ${farmer.name} (${farmer.phone})`)}
                aria-label={`Call ${farmer.name}`}
                className="w-10 h-10 rounded-full bg-primary-container text-primary inline-flex items-center justify-center hover:opacity-90"
              >
                <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                  call
                </span>
              </button>
              <button
                type="button"
                onClick={() =>
                  showToast(`WhatsApp passbook link ready for ${farmer.name}`)
                }
                aria-label={`WhatsApp ${farmer.name}`}
                className="w-10 h-10 rounded-full bg-primary-container text-primary inline-flex items-center justify-center hover:opacity-90"
              >
                <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                  chat
                </span>
              </button>
            </div>
          </section>

          {/* Current Cycle Balance Card */}
          <article className="bg-surface border border-outline rounded-md overflow-hidden flex flex-col">
            <div className="h-1.5 w-full bg-primary" aria-hidden="true" />
            <div className="p-gutter-lg flex flex-col gap-gutter-md">
              <span className="font-label text-label-sm text-on-surface-variant tabular-nums">
                Current Cycle (01 Dec – 10 Dec)
              </span>
              <div className="grid grid-cols-3 gap-gutter-sm">
                <div className="flex flex-col gap-0.5">
                  <span className="font-label text-label-sm text-on-surface-variant">Milk Total</span>
                  <span className="font-headline text-title-lg text-on-surface tabular-nums">
                    {formatINR(summary.milkTotal)}
                  </span>
                </div>
                <div className="flex flex-col gap-0.5">
                  <span className="font-label text-label-sm text-on-surface-variant">
                    Advance / Feed
                  </span>
                  <span className="font-headline text-title-lg text-error tabular-nums">
                    {summary.khataTotal > 0 ? `-${formatINR(summary.khataTotal)}` : '₹0'}
                  </span>
                </div>
                <div className="flex flex-col gap-0.5 text-right">
                  <span className="font-label text-label-sm text-on-surface-variant">Net Payable</span>
                  <span
                    className={`font-headline text-title-lg tabular-nums ${
                      summary.netBalance < 0 ? 'text-error' : 'text-primary'
                    }`}
                  >
                    {formatINR(summary.netBalance)}
                  </span>
                </div>
              </div>
            </div>
          </article>
        </div>

        {/* Quick Action Strip */}
        <section aria-label="Khata actions" className="grid grid-cols-2 gap-gutter-md">
          <button
            type="button"
            onClick={() =>
              navigate('khata-entry', { farmerId: farmer.id, khataMode: 'advance' })
            }
            className="min-h-12 px-gutter-md rounded-md bg-surface border border-outline-strong text-on-surface font-label text-label-lg flex items-center justify-center hover:bg-surface-variant transition-colors"
          >
            + Give Advance
          </button>
          <button
            type="button"
            onClick={() =>
              navigate('khata-entry', { farmerId: farmer.id, khataMode: 'feed' })
            }
            className="min-h-12 px-gutter-md rounded-md bg-surface border border-primary text-primary font-label text-label-lg flex items-center justify-center hover:bg-primary-container transition-colors"
          >
            + Pashu Aahar
          </button>
        </section>

        {/* Segmented Tabs Bar */}
        <section
          aria-label="Farmer ledger tabs"
          className="bg-surface border border-outline rounded-md p-1 grid grid-cols-3 gap-1"
        >
          <button
            type="button"
            onClick={() => setActiveTab('passbook')}
            className={`min-h-12 px-2 rounded-sm font-label text-label-sm whitespace-nowrap transition-colors ${
              activeTab === 'passbook'
                ? 'bg-primary text-on-primary'
                : 'text-on-surface-variant hover:bg-surface-variant'
            }`}
          >
            Milk Passbook
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('khata')}
            className={`min-h-12 px-2 rounded-sm font-label text-label-sm whitespace-nowrap transition-colors ${
              activeTab === 'khata'
                ? 'bg-primary text-on-primary'
                : 'text-on-surface-variant hover:bg-surface-variant'
            }`}
          >
            Khata / Cuts
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('bills')}
            className={`min-h-12 px-2 rounded-sm font-label text-label-sm whitespace-nowrap transition-colors ${
              activeTab === 'bills'
                ? 'bg-primary text-on-primary'
                : 'text-on-surface-variant hover:bg-surface-variant'
            }`}
          >
            Past Bills
          </button>
        </section>

        {/* Tab Panel Content */}
        {activeTab === 'passbook' && (
          <section
            aria-label="Milk Passbook Entries"
            className="bg-surface border border-outline rounded-md divide-y divide-outline"
          >
            {farmerMilkEntries.length === 0 ? (
              <div className="p-gutter-xl text-center">
                <p className="font-title text-title-md text-on-surface">No milk entries recorded yet</p>
              </div>
            ) : (
              farmerMilkEntries.map((entry) => (
                <div
                  key={entry.id}
                  className="px-gutter-lg py-gutter-md flex items-center justify-between gap-gutter-sm"
                >
                  <div className="flex flex-col gap-0.5">
                    <div className="flex items-center gap-gutter-sm">
                      <span className="font-title text-title-md text-on-surface tabular-nums">
                        {entry.shortDate}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-sm font-label text-label-sm ${
                          entry.shift === 'Morning'
                            ? 'bg-warning-container text-on-warning-container'
                            : 'bg-surface-variant text-on-surface'
                        }`}
                      >
                        {entry.shift}
                      </span>
                    </div>
                    <span className="font-body text-label-sm text-on-surface-variant tabular-nums">
                      {entry.quantity.toFixed(1)} L • Fat {entry.fat.toFixed(1)} • SNF{' '}
                      {entry.snf.toFixed(1)}
                    </span>
                  </div>
                  <div className="flex flex-col items-end">
                    <span className="font-title text-title-md text-on-surface tabular-nums">
                      {formatINR(entry.amount, true)}
                    </span>
                    <span className="font-label text-label-sm text-on-surface-variant tabular-nums">
                      @{formatINR(entry.rate, true)}
                    </span>
                  </div>
                </div>
              ))
            )}
          </section>
        )}

        {activeTab === 'khata' && (
          <section
            aria-label="Khata and Deduction Entries"
            className="bg-surface border border-outline rounded-md divide-y divide-outline"
          >
            {farmerKhataEntries.length === 0 ? (
              <div className="p-gutter-xl text-center">
                <p className="font-title text-title-md text-on-surface">
                  No advances or Pashu Aahar cuts recorded
                </p>
              </div>
            ) : (
              farmerKhataEntries.map((k) => (
                <div
                  key={k.id}
                  className="px-gutter-lg py-gutter-md flex items-center justify-between gap-gutter-sm"
                >
                  <div className="flex flex-col gap-0.5 min-w-0">
                    <div className="flex items-center gap-gutter-sm flex-wrap">
                      <span className="font-title text-title-md text-on-surface truncate">
                        {k.itemName}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-sm font-label text-label-sm ${
                          k.entryType === 'feed'
                            ? 'bg-primary-container text-on-primary-container'
                            : 'bg-warning-container text-on-warning-container'
                        }`}
                      >
                        {k.entryType === 'feed' ? 'Pashu Aahar' : 'Advance'}
                      </span>
                    </div>
                    <span className="font-body text-label-sm text-on-surface-variant tabular-nums">
                      {k.date}
                      {k.entryType === 'feed' ? ` • Qty ${k.quantity} × ${formatINR(k.ratePerUnit)}` : ''}
                      {k.notes ? ` • ${k.notes}` : ''}
                    </span>
                  </div>
                  <span className="font-title text-title-md text-error tabular-nums shrink-0">
                    -{formatINR(k.amount)}
                  </span>
                </div>
              ))
            )}
          </section>
        )}

        {activeTab === 'bills' && (
          <section
            aria-label="Past Bills"
            className="bg-surface border border-outline rounded-md divide-y divide-outline"
          >
            {farmerBills.length === 0 ? (
              <div className="p-gutter-xl text-center">
                <p className="font-title text-title-md text-on-surface">No bills generated yet</p>
              </div>
            ) : (
              farmerBills.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => navigate('bill-detail', { billId: b.id })}
                  className="w-full text-left px-gutter-lg py-gutter-md flex items-center justify-between gap-gutter-sm hover:bg-surface-variant/60 transition-colors"
                >
                  <div className="flex flex-col gap-0.5">
                    <div className="flex items-center gap-gutter-sm">
                      <span className="font-title text-title-md text-on-surface tabular-nums">
                        {b.cycleLabel}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full font-label text-label-sm ${
                          b.status === 'paid'
                            ? 'bg-primary-container text-on-primary-container'
                            : 'bg-warning-container text-on-warning-container'
                        }`}
                      >
                        {b.status === 'paid' ? 'Paid' : 'Pending'}
                      </span>
                    </div>
                    <span className="font-body text-label-sm text-on-surface-variant tabular-nums">
                      {b.totalLitres.toFixed(1)} L • Milk {formatINR(b.milkAmount)} • Cut -
                      {formatINR(b.deductions)}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="font-title text-title-md text-primary tabular-nums">
                      {formatINR(b.netPayable)}
                    </span>
                    <span className="material-symbols-outlined text-on-surface-variant text-headline-md">
                      chevron_right
                    </span>
                  </div>
                </button>
              ))
            )}
          </section>
        )}
      </main>
    </div>
  );
}
