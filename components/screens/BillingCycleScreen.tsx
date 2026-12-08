'use client';

import React, { useMemo, useState } from 'react';
import { useDairy } from '../DairyContext';
import { BILLING_CYCLES, formatINR } from '@/lib/dairyData';

type BillFilter = 'all' | 'pending' | 'paid';

export function BillingCycleScreen() {
  const {
    center,
    bills,
    selectedCycleId,
    setSelectedCycleId,
    generateCycleBills,
    navigate,
    showToast,
    t,
  } = useDairy();

  const [cycleDropdownOpen, setCycleDropdownOpen] = useState(false);
  const [filter, setFilter] = useState<BillFilter>('all');

  const currentCycle =
    BILLING_CYCLES.find((c) => c.id === selectedCycleId) || BILLING_CYCLES[0];

  const cycleBills = useMemo(
    () => bills.filter((b) => b.cycleId === selectedCycleId),
    [bills, selectedCycleId]
  );

  const summary = useMemo(() => {
    const totalMilk = cycleBills.reduce((acc, b) => acc + b.milkAmount, 0);
    const totalDeductions = cycleBills.reduce((acc, b) => acc + b.deductions, 0);
    const netPayable = cycleBills.reduce((acc, b) => acc + b.netPayable, 0);
    const paidCount = cycleBills.filter((b) => b.status === 'paid').length;
    const pendingCount = cycleBills.filter((b) => b.status === 'pending').length;
    return {
      totalMilk,
      totalDeductions,
      netPayable,
      paidCount,
      pendingCount,
      totalCount: cycleBills.length,
    };
  }, [cycleBills]);

  const filteredBills = useMemo(() => {
    if (filter === 'pending') return cycleBills.filter((b) => b.status === 'pending');
    if (filter === 'paid') return cycleBills.filter((b) => b.status === 'paid');
    return cycleBills;
  }, [cycleBills, filter]);

  return (
    <div className="flex-1 flex flex-col">
      {/* Top App Bar */}
      <header className="sticky top-0 z-20 bg-surface border-b border-outline px-gutter-lg py-gutter-md flex items-center justify-between gap-gutter-sm">
        <h1 className="font-headline text-headline-md text-on-surface">{t('billingPayouts')}</h1>
        <button
          type="button"
          onClick={() => generateCycleBills(selectedCycleId)}
          className="min-h-12 px-4 rounded-full bg-primary text-on-primary font-label text-label-sm inline-flex items-center gap-1 hover:opacity-95 transition-opacity whitespace-nowrap"
        >
          <span>+ Generate Bills</span>
        </button>
      </header>

      {/* Main Scrollable Content */}
      <main className="flex-1 px-gutter-lg py-gutter-lg pb-8 flex flex-col gap-gutter-lg">
        {/* Billing Cycle Selector Bar */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setCycleDropdownOpen((o) => !o)}
            className="w-full min-h-12 bg-surface border border-outline rounded-md px-gutter-lg py-gutter-md flex items-center justify-between gap-gutter-sm text-left hover:bg-surface-variant transition-colors"
          >
            <div className="flex items-center gap-gutter-sm min-w-0">
              <span
                className="material-symbols-outlined text-primary text-title-lg shrink-0"
                aria-hidden="true"
              >
                calendar_today
              </span>
              <span className="font-label text-label-lg text-on-surface tabular-nums truncate">
                {currentCycle.label}
              </span>
            </div>
            <span
              className="material-symbols-outlined text-on-surface-variant text-headline-md shrink-0"
              aria-hidden="true"
            >
              {cycleDropdownOpen ? 'expand_less' : 'expand_more'}
            </span>
          </button>

          {cycleDropdownOpen && (
            <div className="absolute left-0 right-0 mt-1 bg-surface border border-outline rounded-md shadow-lg z-30 divide-y divide-outline">
              {BILLING_CYCLES.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => {
                    setSelectedCycleId(c.id);
                    setCycleDropdownOpen(false);
                  }}
                  className={`w-full px-gutter-lg py-3 text-left font-label text-label-sm tabular-nums flex items-center justify-between hover:bg-surface-variant ${
                    c.id === selectedCycleId ? 'text-primary bg-primary-container/40' : 'text-on-surface'
                  }`}
                >
                  <span>{c.label}</span>
                  {c.id === selectedCycleId && (
                    <span className="material-symbols-outlined text-title-md text-primary">check</span>
                  )}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Cycle Summary Card (2x2 Metric Grid) */}
        <article className="bg-surface border border-outline rounded-md p-gutter-lg grid grid-cols-2 md:grid-cols-4 gap-gutter-lg">
          <div className="flex flex-col gap-0.5">
            <span className="font-label text-label-sm text-on-surface-variant">Total Milk</span>
            <span className="font-headline text-headline-md text-on-surface tabular-nums">
              {formatINR(summary.totalMilk)}
            </span>
          </div>
          <div className="flex flex-col gap-0.5">
            <span className="font-label text-label-sm text-on-surface-variant">Deductions</span>
            <span className="font-headline text-headline-md text-error tabular-nums">
              -{formatINR(summary.totalDeductions)}
            </span>
          </div>
          <div className="flex flex-col gap-0.5 pt-gutter-md md:pt-0 border-t md:border-t-0 border-outline">
            <span className="font-label text-label-sm text-on-surface-variant">Net Payable</span>
            <span className="font-headline text-headline-md text-primary tabular-nums">
              {formatINR(summary.netPayable)}
            </span>
          </div>
          <div className="flex flex-col gap-0.5 pt-gutter-md md:pt-0 border-t md:border-t-0 border-outline">
            <span className="font-label text-label-sm text-on-surface-variant">Settled</span>
            <span className="font-headline text-title-lg text-on-surface tabular-nums">
              {summary.paidCount} / {summary.totalCount} Farmers
            </span>
          </div>
        </article>

        {/* Filter Chips Row */}
        <section aria-label="Filter farmer bills" className="flex items-center gap-gutter-sm overflow-x-auto no-scrollbar">
          <button
            type="button"
            onClick={() => setFilter('all')}
            className={`min-h-12 px-4 rounded-full font-label text-label-lg tabular-nums shrink-0 transition-colors ${
              filter === 'all'
                ? 'bg-primary text-on-primary'
                : 'bg-surface border border-outline text-on-surface hover:bg-surface-variant'
            }`}
          >
            All ({summary.totalCount})
          </button>
          <button
            type="button"
            onClick={() => setFilter('pending')}
            className={`min-h-12 px-4 rounded-full font-label text-label-lg tabular-nums shrink-0 transition-colors ${
              filter === 'pending'
                ? 'bg-primary text-on-primary'
                : 'bg-surface border border-outline text-on-surface hover:bg-surface-variant'
            }`}
          >
            Pending ({summary.pendingCount})
          </button>
          <button
            type="button"
            onClick={() => setFilter('paid')}
            className={`min-h-12 px-4 rounded-full font-label text-label-lg tabular-nums shrink-0 transition-colors ${
              filter === 'paid'
                ? 'bg-primary text-on-primary'
                : 'bg-surface border border-outline text-on-surface hover:bg-surface-variant'
            }`}
          >
            Paid ({summary.paidCount})
          </button>
        </section>

        {/* Farmer Bills List */}
        <section
          aria-label="Farmer Bills"
          className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-md"
        >
          {filteredBills.length === 0 ? (
            <div className="lg:col-span-2 bg-surface border border-outline rounded-md p-gutter-xl text-center flex flex-col items-center gap-2">
              <p className="font-title text-title-md text-on-surface">
                No bills found for this cycle filter
              </p>
              <button
                type="button"
                onClick={() => generateCycleBills(selectedCycleId)}
                className="mt-1 min-h-11 px-4 rounded-md bg-primary text-on-primary font-label text-label-sm"
              >
                + Generate Cycle Bills
              </button>
            </div>
          ) : (
            filteredBills.map((bill) => {
              const isPaid = bill.status === 'paid';
              return (
                <article
                  key={bill.id}
                  className="bg-surface border border-outline rounded-md p-gutter-lg flex flex-col gap-gutter-sm"
                >
                  <header className="flex items-center justify-between gap-gutter-sm">
                    <h2 className="font-title text-title-md text-on-surface tabular-nums">
                      #{bill.farmerCode} {bill.farmerName}
                    </h2>
                    <span
                      role="status"
                      className={`px-2.5 py-1 rounded-full font-label text-label-sm ${
                        isPaid
                          ? 'bg-primary-container text-on-primary-container'
                          : 'bg-warning-container text-on-warning-container'
                      }`}
                    >
                      {isPaid ? 'Paid' : 'Pending'}
                    </span>
                  </header>

                  <p className="font-body text-body-md text-on-surface-variant tabular-nums">
                    {bill.totalLitres.toFixed(1)} L Total • Milk {formatINR(bill.milkAmount)} • Cut -
                    {formatINR(bill.deductions)}
                  </p>

                  <footer className="flex items-center justify-between gap-gutter-sm pt-gutter-sm border-t border-outline">
                    <span className="font-title text-title-md text-on-surface tabular-nums whitespace-nowrap shrink-0">
                      Net: {formatINR(bill.netPayable)}
                    </span>
                    <div className="flex items-center gap-gutter-sm shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          const msg = `${center.centerName} Bill (${bill.cycleLabel}): #${bill.farmerCode} ${bill.farmerName} | ${bill.totalLitres.toFixed(1)} L | Milk ${formatINR(bill.milkAmount)} | Cut -${formatINR(bill.deductions)} | Net Payable: ${formatINR(bill.netPayable)} (${isPaid ? 'PAID' : 'PENDING'})`;
                          if (typeof navigator !== 'undefined' && navigator.clipboard) {
                            navigator.clipboard.writeText(msg).catch(() => {});
                          }
                          showToast(`WhatsApp PDF summary copied for #${bill.farmerCode}`);
                        }}
                        aria-label={`Send WhatsApp PDF to ${bill.farmerName}`}
                        className="min-h-12 px-2.5 rounded-md bg-surface border border-outline text-primary font-label text-label-sm inline-flex items-center gap-1 whitespace-nowrap hover:bg-surface-variant"
                      >
                        <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                          share
                        </span>
                        <span>WhatsApp PDF</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => navigate('bill-detail', { billId: bill.id })}
                        className={`min-h-12 px-3 rounded-md font-label text-label-sm inline-flex items-center whitespace-nowrap transition-colors ${
                          isPaid
                            ? 'bg-surface border border-outline-strong text-on-surface-variant hover:bg-surface-variant'
                            : 'bg-surface border border-primary text-primary hover:bg-primary-container'
                        }`}
                      >
                        {isPaid ? 'Receipt' : 'Pay Now'}
                      </button>
                    </div>
                  </footer>
                </article>
              );
            })
          )}
        </section>
      </main>
    </div>
  );
}
