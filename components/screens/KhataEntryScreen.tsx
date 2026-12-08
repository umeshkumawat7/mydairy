'use client';

import React, { useMemo, useState } from 'react';
import { useDairy } from '../DairyContext';
import { PASHU_AAHAR_ITEMS, formatINR } from '@/lib/dairyData';

export function KhataEntryScreen() {
  const {
    farmers,
    selectedFarmerId,
    selectedDate,
    khataPresetMode,
    getFarmerSummary,
    saveKhataEntry,
    goBack,
    showToast,
  } = useDairy();

  const [entryType, setEntryType] = useState<'advance' | 'feed'>(khataPresetMode);
  const [farmerId, setFarmerId] = useState<string>(selectedFarmerId || farmers[0]?.id || 'f-104');
  const [farmerDropdownOpen, setFarmerDropdownOpen] = useState(false);

  // Feed fields
  const [itemName, setItemName] = useState<string>(PASHU_AAHAR_ITEMS[0].name);
  const [itemDropdownOpen, setItemDropdownOpen] = useState(false);
  const [quantity, setQuantity] = useState<string>('2');
  const [ratePerUnit, setRatePerUnit] = useState<string>('1650');

  // Cash Advance fields
  const [advanceAmount, setAdvanceAmount] = useState<string>('500');

  // Shared fields
  const [notes, setNotes] = useState<string>('Taken by son for cattle');
  const [notifyFarmer, setNotifyFarmer] = useState<boolean>(true);
  const [saving, setSaving] = useState(false);

  const selectedFarmer = useMemo(
    () => farmers.find((f) => f.id === farmerId) || farmers[0],
    [farmers, farmerId]
  );

  const farmerSummary = useMemo(
    () =>
      selectedFarmer
        ? getFarmerSummary(selectedFarmer.id)
        : { milkTotal: 0, khataTotal: 0, netBalance: 0 },
    [selectedFarmer, getFarmerSummary]
  );

  const totalDeduction = useMemo(() => {
    if (entryType === 'advance') {
      return Math.max(0, parseFloat(advanceAmount.replace(/,/g, '')) || 0);
    }
    const q = Math.max(0, parseFloat(quantity) || 0);
    const r = Math.max(0, parseFloat(ratePerUnit.replace(/,/g, '')) || 0);
    return Math.round(q * r * 100) / 100;
  }, [entryType, advanceAmount, quantity, ratePerUnit]);

  const handleSave = async () => {
    if (!selectedFarmer) {
      showToast('Please select a farmer');
      return;
    }
    if (totalDeduction <= 0) {
      showToast('Please enter a valid deduction amount');
      return;
    }
    setSaving(true);
    try {
      await saveKhataEntry({
        farmerId: selectedFarmer.id,
        farmerCode: selectedFarmer.code,
        farmerName: selectedFarmer.name,
        date: selectedDate,
        entryType,
        itemName: entryType === 'feed' ? itemName : 'Cash Advance',
        quantity: entryType === 'feed' ? Math.max(1, parseFloat(quantity) || 1) : 1,
        ratePerUnit:
          entryType === 'feed'
            ? parseFloat(ratePerUnit.replace(/,/g, '')) || 0
            : totalDeduction,
        amount: totalDeduction,
        notes: notes.trim() || undefined,
        notifyFarmer,
      });
      goBack('home');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col">
      {/* Top App Bar (Contextual Sub-screen Header) */}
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
          <h1 className="font-headline text-headline-md text-on-surface">Khata Entry</h1>
        </div>
        <span className="px-3 py-1.5 rounded-full bg-surface-variant text-on-surface font-label text-label-sm tabular-nums">
          {selectedDate}
        </span>
      </header>

      {/* Main Scrollable Content */}
      <main className="flex-1 px-gutter-lg py-gutter-lg pb-6 flex flex-col gap-gutter-lg">
        {/* Entry Type Switcher */}
        <section
          aria-label="Entry Type"
          className="bg-surface border border-outline rounded-md p-1.5 grid grid-cols-2 gap-1.5"
        >
          <button
            type="button"
            onClick={() => setEntryType('advance')}
            className={`min-h-12 px-3 rounded-sm font-label text-label-lg transition-colors ${
              entryType === 'advance'
                ? 'bg-primary text-on-primary'
                : 'text-on-surface-variant hover:bg-surface-variant'
            }`}
          >
            Cash Advance
          </button>
          <button
            type="button"
            onClick={() => setEntryType('feed')}
            className={`min-h-12 px-3 rounded-sm font-label text-label-lg transition-colors ${
              entryType === 'feed'
                ? 'bg-primary text-on-primary'
                : 'text-on-surface-variant hover:bg-surface-variant'
            }`}
          >
            Pashu Aahar (Feed)
          </button>
        </section>

        {/* Selected Farmer Card */}
        <section
          aria-label="Selected Farmer"
          className="bg-surface border border-outline rounded-md p-gutter-lg flex flex-col gap-gutter-md relative"
        >
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm text-on-surface-variant">Select Farmer</span>
            <button
              type="button"
              onClick={() => setFarmerDropdownOpen((o) => !o)}
              className="w-full min-h-12 px-gutter-md rounded-md bg-background border border-outline-strong flex items-center justify-between gap-gutter-sm text-left hover:border-primary transition-colors"
            >
              <span className="font-title text-title-md text-on-surface tabular-nums truncate">
                {selectedFarmer
                  ? `#${selectedFarmer.code} ${selectedFarmer.name} • ${selectedFarmer.village}`
                  : 'Choose Farmer'}
              </span>
              <span
                className="material-symbols-outlined text-on-surface-variant text-headline-md shrink-0"
                aria-hidden="true"
              >
                {farmerDropdownOpen ? 'expand_less' : 'expand_more'}
              </span>
            </button>

            {farmerDropdownOpen && (
              <div className="border border-outline rounded-md bg-surface shadow-md max-h-52 overflow-y-auto divide-y divide-outline mt-1">
                {farmers.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => {
                      setFarmerId(f.id);
                      setFarmerDropdownOpen(false);
                    }}
                    className={`w-full px-3.5 py-2.5 text-left flex items-center justify-between hover:bg-surface-variant ${
                      f.id === farmerId ? 'bg-primary-container/50 text-primary' : 'text-on-surface'
                    }`}
                  >
                    <span className="font-label text-label-sm tabular-nums">
                      #{f.code} {f.name} • {f.village}
                    </span>
                    <span className="font-body text-label-sm text-on-surface-variant">
                      {f.milkType}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="pt-gutter-md border-t border-outline flex items-center justify-between gap-gutter-sm flex-wrap">
            <span className="font-label text-label-sm text-primary tabular-nums">
              Current Milk Payable: {formatINR(farmerSummary.milkTotal)}
            </span>
            <span className="px-2.5 py-1 rounded-sm bg-warning-container text-on-warning-container font-label text-label-sm tabular-nums">
              Existing Udhaar: {formatINR(farmerSummary.khataTotal)}
            </span>
          </div>
        </section>

        {/* Dynamic Entry Form Card */}
        <section
          aria-label={entryType === 'feed' ? 'Feed Sale Form' : 'Cash Advance Form'}
          className="bg-surface border border-outline rounded-md p-gutter-lg flex flex-col gap-gutter-md"
        >
          {entryType === 'feed' ? (
            <>
              {/* Item Name Dropdown */}
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-on-surface-variant">Item Name</span>
                <button
                  type="button"
                  onClick={() => setItemDropdownOpen((o) => !o)}
                  className="w-full min-h-12 px-gutter-md rounded-md bg-background border border-outline-strong flex items-center justify-between gap-gutter-sm text-left hover:border-primary"
                >
                  <span className="font-title text-title-md text-on-surface truncate">
                    {itemName}
                  </span>
                  <span
                    className="material-symbols-outlined text-on-surface-variant text-headline-md shrink-0"
                    aria-hidden="true"
                  >
                    {itemDropdownOpen ? 'expand_less' : 'expand_more'}
                  </span>
                </button>
                {itemDropdownOpen && (
                  <div className="border border-outline rounded-md bg-surface shadow-md divide-y divide-outline mt-1">
                    {PASHU_AAHAR_ITEMS.map((item) => (
                      <button
                        key={item.name}
                        type="button"
                        onClick={() => {
                          setItemName(item.name);
                          setRatePerUnit(String(item.defaultRate));
                          setItemDropdownOpen(false);
                        }}
                        className="w-full px-3.5 py-2.5 text-left flex items-center justify-between hover:bg-surface-variant"
                      >
                        <span className="font-label text-label-sm text-on-surface">{item.name}</span>
                        <span className="font-label text-label-sm text-primary tabular-nums">
                          {formatINR(item.defaultRate)}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Quantity & Rate per Unit */}
              <div className="grid grid-cols-2 gap-gutter-md">
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-sm text-on-surface-variant">Quantity</span>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value.replace(/[^0-9.]/g, ''))}
                    className="w-full min-h-12 px-gutter-md rounded-md bg-background border border-outline-strong text-on-surface font-headline text-headline-md tabular-nums focus:border-primary focus:ring-2 focus:ring-primary-container focus:outline-none"
                  />
                </label>

                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-sm text-on-surface-variant">
                    Rate per Unit (₹)
                  </span>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={ratePerUnit}
                    onChange={(e) => setRatePerUnit(e.target.value.replace(/[^0-9.]/g, ''))}
                    className="w-full min-h-12 px-gutter-md rounded-md bg-background border border-outline-strong text-on-surface font-headline text-headline-md tabular-nums focus:border-primary focus:ring-2 focus:ring-primary-container focus:outline-none"
                  />
                </label>
              </div>
            </>
          ) : (
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-on-surface-variant">
                Cash Advance Amount (₹)
              </span>
              <input
                type="text"
                inputMode="numeric"
                value={advanceAmount}
                onChange={(e) => setAdvanceAmount(e.target.value.replace(/[^0-9.]/g, ''))}
                className="w-full min-h-12 px-gutter-md rounded-md bg-background border border-outline-strong text-on-surface font-headline text-headline-lg tabular-nums focus:border-primary focus:ring-2 focus:ring-primary-container focus:outline-none"
              />
            </label>
          )}

          {/* Auto-Calculated Total Banner */}
          <div className="bg-primary-container border border-primary rounded-md p-gutter-md flex items-center justify-between gap-gutter-sm">
            <span className="font-label text-label-sm text-on-primary-container">
              Total Deduction Amount
            </span>
            <span className="font-display text-display-lg-mobile text-primary tabular-nums whitespace-nowrap shrink-0">
              {formatINR(totalDeduction, true)}
            </span>
          </div>

          {/* Notes */}
          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm text-on-surface-variant">
              Notes (Optional)
            </span>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value.slice(0, 240))}
              placeholder="e.g. Taken by son for cattle"
              className="w-full min-h-12 px-gutter-md rounded-md bg-background border border-outline-strong text-on-surface font-body text-body-md focus:border-primary focus:ring-2 focus:ring-primary-container focus:outline-none"
            />
          </label>
        </section>

        {/* Notification Toggle Row */}
        <label className="bg-surface border border-outline rounded-md px-gutter-lg py-gutter-md min-h-12 flex items-center justify-between gap-gutter-md cursor-pointer select-none">
          <span className="font-title text-title-md text-on-surface">
            Send Push Notification to Farmer
          </span>
          <input
            type="checkbox"
            checked={notifyFarmer}
            onChange={(e) => setNotifyFarmer(e.target.checked)}
            className="sr-only"
          />
          <span
            className={`w-11 h-6 shrink-0 rounded-full p-0.5 flex items-center transition-colors ${
              notifyFarmer ? 'bg-primary justify-end' : 'bg-outline-strong justify-start'
            }`}
          >
            <span className="w-5 h-5 rounded-full bg-surface" />
          </span>
        </label>
      </main>

      {/* Sticky Bottom CTA Bar */}
      <div className="sticky bottom-0 z-20 bg-surface border-t border-outline px-gutter-lg py-gutter-md">
        <button
          type="button"
          disabled={saving}
          onClick={handleSave}
          className="w-full min-h-12 py-3.5 px-gutter-lg rounded-md bg-primary text-on-primary font-label text-label-lg flex items-center justify-center hover:opacity-95 transition-opacity disabled:opacity-60"
        >
          {saving ? 'Updating Khata...' : 'Save Entry & Update Khata'}
        </button>
      </div>
    </div>
  );
}
