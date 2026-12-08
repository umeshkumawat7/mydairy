'use client';

import React, { useMemo, useState } from 'react';
import { useDairy } from '../DairyContext';
import { formatINR } from '@/lib/dairyData';
import type { PaymentMode } from '@/lib/types';

const SAMPLE_BILL_ROWS = [
  { dateShift: '01 Dec (M)', litre: '5.5 L', fatSnf: '6.8 / 8.9', amt: '₹288.20' },
  { dateShift: '01 Dec (E)', litre: '5.0 L', fatSnf: '6.6 / 8.8', amt: '₹255.00' },
  { dateShift: '02 Dec (M)', litre: '6.0 L', fatSnf: '6.9 / 9.0', amt: '₹321.00' },
  { dateShift: '02 Dec (E)', litre: '5.2 L', fatSnf: '6.7 / 8.8', amt: '₹269.36' },
  { dateShift: '03 Dec (M)', litre: '5.8 L', fatSnf: '6.8 / 8.9', amt: '₹303.92' },
  { dateShift: '03 Dec (E)', litre: '5.1 L', fatSnf: '6.6 / 8.8', amt: '₹260.10' },
];

export function BillDetailScreen() {
  const {
    center,
    bills,
    milkEntries,
    selectedBillId,
    settleBill,
    goBack,
    openPrintSlip,
    showToast,
  } = useDairy();

  const bill = useMemo(
    () => bills.find((b) => b.id === selectedBillId) || bills[0],
    [bills, selectedBillId]
  );

  const [payingAmount, setPayingAmount] = useState<string>(
    bill ? String(bill.status === 'paid' ? bill.paidAmount : bill.netPayable) : '2600'
  );
  const [paymentMode, setPaymentMode] = useState<PaymentMode>(bill?.paymentMode || 'Cash');
  const [showAllRows, setShowAllRows] = useState(false);
  const [settling, setSettling] = useState(false);

  const farmerEntries = useMemo(() => {
    if (!bill) return [];
    const real = milkEntries
      .filter((m) => m.farmerId === bill.farmerId)
      .map((m) => ({
        dateShift: `${m.shortDate} (${m.shift === 'Morning' ? 'M' : 'E'})`,
        litre: `${m.quantity.toFixed(1)} L`,
        fatSnf: `${m.fat.toFixed(1)} / ${m.snf.toFixed(1)}`,
        amt: formatINR(m.amount, true),
      }));
    return real.length >= 4 ? real : SAMPLE_BILL_ROWS;
  }, [bill, milkEntries]);

  if (!bill) return null;

  const isPaid = bill.status === 'paid';
  const visibleRows = showAllRows ? farmerEntries : farmerEntries.slice(0, 4);
  const remainingCount = Math.max(0, 20 - visibleRows.length);

  const handlePrint = () => {
    openPrintSlip({
      title: `Bill #${bill.farmerCode}`,
      subtitle: `Cycle: ${bill.cycleLabel}`,
      farmerLabel: `#${bill.farmerCode} ${bill.farmerName} • ${bill.village}`,
      rows: [
        { label: 'Total Milk', value: `${bill.totalLitres.toFixed(1)} L` },
        { label: 'Milk Amount', value: formatINR(bill.milkAmount, true) },
        { label: 'Advance & Feed', value: `-${formatINR(bill.deductions, true)}` },
        { label: 'Carry-Forward', value: formatINR(bill.carryForward, true) },
        { label: 'Payment Mode', value: paymentMode },
      ],
      totalLabel: isPaid ? 'PAID AMOUNT' : 'NET PAYABLE',
      totalValue: formatINR(isPaid ? bill.paidAmount : bill.netPayable, true),
      footerNote: `${center.centerName} • ${isPaid ? 'SETTLED' : 'PENDING'}`,
    });
  };

  const handleShare = () => {
    const summary = `${center.centerName} Bill #${bill.farmerCode} (${bill.cycleLabel}) — ${bill.farmerName}: Total Milk ${formatINR(bill.milkAmount, true)}, Deductions -${formatINR(bill.deductions, true)}, Net Payable ${formatINR(bill.netPayable, true)}.`;
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(summary).catch(() => {});
    }
    showToast(`Bill #${bill.farmerCode} PDF summary copied for WhatsApp`);
  };

  const handleMarkPaid = async () => {
    const amt = parseFloat(payingAmount.replace(/,/g, '')) || bill.netPayable;
    if (amt <= 0) {
      showToast('Enter a valid settlement amount');
      return;
    }
    setSettling(true);
    try {
      await settleBill(bill.id, amt, paymentMode);
      goBack('billing');
    } finally {
      setSettling(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col">
      {/* Top App Bar (No Bottom Nav) */}
      <header className="sticky top-0 z-20 bg-surface border-b border-outline px-gutter-lg py-gutter-md flex items-center justify-between gap-gutter-sm">
        <div className="flex items-center gap-gutter-sm">
          <button
            type="button"
            onClick={() => goBack('billing')}
            aria-label="Back to Billing and Payouts"
            className="w-12 h-12 -ml-2 rounded-md inline-flex items-center justify-center text-on-surface hover:bg-surface-variant transition-colors"
          >
            <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
              arrow_back
            </span>
          </button>
          <h1 className="font-headline text-headline-md text-on-surface tabular-nums">
            Bill #{bill.farmerCode}
          </h1>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={handlePrint}
            aria-label="Print bill on Bluetooth printer"
            className="w-12 h-12 rounded-md inline-flex items-center justify-center text-primary hover:bg-primary-container transition-colors"
          >
            <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
              print
            </span>
          </button>
          <button
            type="button"
            onClick={handleShare}
            aria-label="Share bill on WhatsApp"
            className="w-12 h-12 -mr-2 rounded-md inline-flex items-center justify-center text-primary hover:bg-primary-container transition-colors"
          >
            <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
              share
            </span>
          </button>
        </div>
      </header>

      {/* Main Scrollable Content */}
      <main className="flex-1 px-gutter-lg py-gutter-lg pb-6 grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
        {/* Paper-Style Bill Receipt Card */}
        <article className="lg:col-span-7 bg-surface border border-outline rounded-md p-gutter-lg flex flex-col gap-gutter-md">
          {/* Receipt Header */}
          <header className="text-center flex flex-col gap-1 pb-gutter-md border-b border-dashed border-outline-strong">
            <h2 className="font-headline text-title-lg text-on-surface">{center.centerName}</h2>
            <p className="font-body text-label-sm text-on-surface-variant tabular-nums">
              Billing Cycle: {bill.cycleLabel}
            </p>
            <p className="font-title text-title-md text-on-surface tabular-nums pt-1">
              #{bill.farmerCode} {bill.farmerName} • {bill.village}
            </p>
          </header>

          {/* Compact 4-Column Entries Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse tabular-nums">
              <thead>
                <tr className="border-b border-outline">
                  <th className="py-2 font-label text-label-sm text-on-surface-variant">
                    Date/Shift
                  </th>
                  <th className="py-2 font-label text-label-sm text-on-surface-variant text-right">
                    Litre
                  </th>
                  <th className="py-2 font-label text-label-sm text-on-surface-variant text-right">
                    Fat/SNF
                  </th>
                  <th className="py-2 font-label text-label-sm text-on-surface-variant text-right">
                    Amt
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline">
                {visibleRows.map((row, idx) => (
                  <tr key={idx}>
                    <td className="py-2 font-body text-label-sm text-on-surface">
                      {row.dateShift}
                    </td>
                    <td className="py-2 font-body text-label-sm text-on-surface text-right">
                      {row.litre}
                    </td>
                    <td className="py-2 font-body text-label-sm text-on-surface-variant text-right">
                      {row.fatSnf}
                    </td>
                    <td className="py-2 font-label text-label-sm text-on-surface text-right">
                      {row.amt}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <button
              type="button"
              onClick={() => setShowAllRows((s) => !s)}
              className="w-full pt-2 text-center font-body text-label-sm text-on-surface-variant hover:text-primary tabular-nums"
            >
              {showAllRows
                ? 'Show compact preview'
                : `... +${remainingCount} more shift entries (${bill.totalLitres.toFixed(1)} L total)`}
            </button>
          </div>

          {/* Dashed Divider & Calculation Summary */}
          <div className="pt-gutter-md border-t border-dashed border-outline-strong flex flex-col gap-gutter-sm tabular-nums">
            <div className="flex items-center justify-between gap-gutter-sm">
              <span className="font-body text-body-md text-on-surface-variant">
                Total Milk Amount
              </span>
              <span className="font-title text-title-md text-on-surface">
                {formatINR(bill.milkAmount, true)}
              </span>
            </div>
            <div className="flex items-center justify-between gap-gutter-sm">
              <span className="font-body text-body-md text-on-surface-variant">
                Less: Advance &amp; Pashu Aahar
              </span>
              <span className="font-title text-title-md text-error">
                -{formatINR(bill.deductions, true)}
              </span>
            </div>
            <div className="flex items-center justify-between gap-gutter-sm">
              <span className="font-body text-body-md text-on-surface-variant">
                Previous Carry-Forward
              </span>
              <span className="font-title text-title-md text-on-surface">
                {formatINR(bill.carryForward, true)}
              </span>
            </div>
          </div>

          {/* Highlighted Net Payable Row */}
          <div className="bg-primary-container border border-primary rounded-md px-gutter-md py-gutter-md flex items-center justify-between gap-gutter-sm">
            <span className="font-title text-title-md text-on-primary-container">
              {isPaid ? 'Paid in Full' : 'Net Payable'}
            </span>
            <span className="font-display text-display-lg-mobile text-primary tabular-nums">
              {formatINR(bill.netPayable, true)}
            </span>
          </div>
        </article>

        {/* Settlement Input Card */}
        <section
          aria-label="Settlement Payment"
          className="lg:col-span-5 bg-surface border border-outline rounded-md p-gutter-lg flex flex-col gap-gutter-md"
        >
          {isPaid ? (
            <div className="flex flex-col gap-gutter-md">
              <div className="flex items-center gap-2 text-primary">
                <span className="material-symbols-outlined icon-filled text-headline-md">
                  check_circle
                </span>
                <h2 className="font-title text-title-lg text-on-surface">Payment Settled</h2>
              </div>
              <p className="font-body text-body-md text-on-surface-variant tabular-nums">
                Settled {formatINR(bill.paidAmount, true)} via{' '}
                <strong className="text-on-surface">{bill.paymentMode}</strong>. This bill is
                locked against further edits.
              </p>
              <button
                type="button"
                onClick={handlePrint}
                className="min-h-12 px-gutter-md rounded-md bg-primary-container text-on-primary-container font-label text-label-lg flex items-center justify-center gap-2 hover:opacity-95"
              >
                <span className="material-symbols-outlined text-title-lg">print</span>
                <span>Reprint Thermal Receipt</span>
              </button>
            </div>
          ) : (
            <>
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-on-surface-variant">
                  Amount Paying Now (₹)
                </span>
                <input
                  type="text"
                  inputMode="numeric"
                  value={payingAmount}
                  onChange={(e) => setPayingAmount(e.target.value.replace(/[^0-9.]/g, ''))}
                  className="w-full min-h-12 px-gutter-md rounded-md bg-background border border-outline-strong text-on-surface font-headline text-headline-lg tabular-nums focus:border-primary focus:ring-2 focus:ring-primary-container focus:outline-none"
                />
                <span className="font-body text-label-sm text-on-surface-variant">
                  Edit for partial payment
                </span>
              </label>

              {/* Payment Mode Chips Row */}
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-on-surface-variant">
                  Payment Mode
                </span>
                <div className="flex items-center gap-gutter-sm flex-wrap">
                  {(['Cash', 'UPI', 'Bank Transfer'] as PaymentMode[]).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setPaymentMode(mode)}
                      className={`min-h-12 px-4 rounded-full font-label text-label-lg transition-colors ${
                        paymentMode === mode
                          ? 'bg-primary text-on-primary'
                          : 'bg-surface border border-outline text-on-surface hover:bg-surface-variant'
                      }`}
                    >
                      {mode}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}
        </section>
      </main>

      {/* Sticky Bottom Action Bar */}
      <div className="sticky bottom-0 z-20 bg-surface border-t border-outline px-gutter-lg py-gutter-md flex items-center gap-gutter-md">
        <button
          type="button"
          onClick={handleShare}
          className="w-[38%] min-h-12 px-3 rounded-md bg-surface text-on-surface border border-outline-strong font-label text-label-sm inline-flex items-center justify-center gap-1.5 whitespace-nowrap hover:bg-surface-variant transition-colors"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            share
          </span>
          <span>Share PDF</span>
        </button>

        {isPaid ? (
          <button
            type="button"
            onClick={handlePrint}
            className="w-[62%] min-h-12 px-gutter-md rounded-md bg-primary text-on-primary font-label text-label-lg inline-flex items-center justify-center gap-1.5 whitespace-nowrap hover:opacity-95 transition-opacity"
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              print
            </span>
            <span>Print Receipt</span>
          </button>
        ) : (
          <button
            type="button"
            disabled={settling}
            onClick={handleMarkPaid}
            className="w-[62%] min-h-12 px-gutter-md rounded-md bg-primary text-on-primary font-label text-label-lg inline-flex items-center justify-center gap-1.5 whitespace-nowrap hover:opacity-95 transition-opacity disabled:opacity-60"
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              check_circle
            </span>
            <span>{settling ? 'Settling...' : 'Mark as Paid'}</span>
          </button>
        )}
      </div>
    </div>
  );
}
