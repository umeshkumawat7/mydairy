'use client';

import React, { useMemo, useState } from 'react';
import { useDairy } from '../DairyContext';
import type { FarmerMilkPreference } from '@/lib/types';

export function AddFarmerScreen() {
  const { farmers, editingFarmerId, saveFarmer, goBack, showToast } = useDairy();

  const existingFarmer = useMemo(
    () => (editingFarmerId ? farmers.find((f) => f.id === editingFarmerId) : undefined),
    [editingFarmerId, farmers]
  );

  const nextAutoCode = useMemo(() => {
    const maxCode = farmers.reduce((max, f) => {
      const n = parseInt(f.code, 10);
      return Number.isFinite(n) && n > max ? n : max;
    }, 108);
    return String(maxCode + 1);
  }, [farmers]);

  const [code, setCode] = useState(existingFarmer?.code || nextAutoCode);
  const [phone, setPhone] = useState(existingFarmer?.phone || '+91 98265 44120');
  const [name, setName] = useState(existingFarmer?.name || '');
  const [village, setVillage] = useState(existingFarmer?.village || 'Behpur, Mandsaur');
  const [milkType, setMilkType] = useState<FarmerMilkPreference>(
    existingFarmer?.milkType || 'Buffalo'
  );
  const [active, setActive] = useState<boolean>(existingFarmer ? existingFarmer.active : true);
  const [bankExpanded, setBankExpanded] = useState<boolean>(true);
  const [upiId, setUpiId] = useState(existingFarmer?.upiId || '');
  const [accountNumber, setAccountNumber] = useState(existingFarmer?.accountNumber || '');
  const [ifscCode, setIfscCode] = useState(existingFarmer?.ifscCode || '');
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      showToast('Please enter the farmer full name');
      return;
    }
    if (!code.trim()) {
      showToast('Please enter a valid numeric farmer code');
      return;
    }
    setSaving(true);
    try {
      await saveFarmer(
        {
          code: code.trim(),
          name: name.trim(),
          phone: phone.trim() || '+91 98260 00000',
          village: village.trim() || 'Behpur',
          milkType,
          active,
          upiId: upiId.trim() || undefined,
          accountNumber: accountNumber.trim() || undefined,
          ifscCode: ifscCode.trim().toUpperCase() || undefined,
        },
        editingFarmerId
      );
      goBack('farmers');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex-1 flex flex-col">
      {/* Top App Bar (No Bottom Nav) */}
      <header className="sticky top-0 z-20 bg-surface border-b border-outline px-gutter-lg py-gutter-md flex items-center gap-gutter-sm">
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
        <h1 className="font-headline text-headline-md text-on-surface">
          {existingFarmer ? `Edit Farmer #${existingFarmer.code}` : 'Add New Farmer'}
        </h1>
      </header>

      {/* Main Scrollable Content */}
      <main className="flex-1 px-gutter-lg py-gutter-lg pb-6 flex flex-col gap-gutter-lg">
        {/* Form Card 1: Basic Information */}
        <section
          aria-label="Basic Information"
          className="bg-surface border border-outline rounded-md p-gutter-lg flex flex-col gap-gutter-md"
        >
          <h2 className="font-title text-title-md text-on-surface">Basic Details</h2>

          {/* Row 1: Farmer Code (38%) & Mobile Number (62%) */}
          <div className="flex items-start gap-gutter-md">
            <label className="w-[38%] flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-on-surface-variant">Farmer Code</span>
              <div className="relative flex items-center">
                <input
                  type="text"
                  inputMode="numeric"
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/[^0-9]/g, '').slice(0, 6))}
                  className="w-full min-h-12 pl-3 pr-12 rounded-md bg-background border border-outline-strong text-on-surface font-headline text-title-lg tabular-nums focus:border-primary focus:ring-2 focus:ring-primary-container focus:outline-none"
                />
                {!existingFarmer && (
                  <span className="absolute right-2 px-1.5 py-0.5 rounded-sm bg-primary-container text-on-primary-container font-label text-label-sm pointer-events-none">
                    Auto
                  </span>
                )}
              </div>
            </label>

            <label className="flex-1 flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-on-surface-variant">
                Mobile Number
              </span>
              <input
                type="tel"
                inputMode="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value.slice(0, 24))}
                placeholder="+91 98265 44120"
                className="w-full min-h-12 px-gutter-md rounded-md bg-background border border-outline-strong text-on-surface font-body text-body-md tabular-nums focus:border-primary focus:ring-2 focus:ring-primary-container focus:outline-none"
              />
            </label>
          </div>

          {/* Full Name */}
          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm text-on-surface-variant">Full Name</span>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value.slice(0, 100))}
              placeholder="e.g. Mahesh Patidar"
              className="w-full min-h-12 px-gutter-md rounded-md bg-background border border-outline-strong text-on-surface font-title text-title-md focus:border-primary focus:ring-2 focus:ring-primary-container focus:outline-none"
            />
          </label>

          {/* Village / Address */}
          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm text-on-surface-variant">
              Village / Address
            </span>
            <input
              type="text"
              value={village}
              onChange={(e) => setVillage(e.target.value.slice(0, 120))}
              placeholder="e.g. Behpur, Mandsaur"
              className="w-full min-h-12 px-gutter-md rounded-md bg-background border border-outline-strong text-on-surface font-body text-body-md focus:border-primary focus:ring-2 focus:ring-primary-container focus:outline-none"
            />
          </label>
        </section>

        {/* Form Card 2: Milk & Status Settings */}
        <section
          aria-label="Milk and Status Settings"
          className="bg-surface border border-outline rounded-md p-gutter-lg flex flex-col gap-gutter-md"
        >
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm text-on-surface-variant">
              Default Milk Type
            </span>
            <div className="bg-surface-variant rounded-full p-1 grid grid-cols-3 gap-1">
              {(['Cow', 'Buffalo', 'Both'] as FarmerMilkPreference[]).map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setMilkType(opt)}
                  className={`min-h-12 rounded-full font-label text-label-lg transition-colors ${
                    milkType === opt
                      ? 'bg-primary text-on-primary'
                      : 'text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>

          <label className="pt-gutter-md border-t border-outline min-h-12 flex items-center justify-between gap-gutter-md cursor-pointer select-none">
            <div className="flex flex-col gap-0.5">
              <span className="font-title text-title-md text-on-surface">
                Farmer Active Status
              </span>
              <span className="font-body text-label-sm text-on-surface-variant">
                Allow daily milk entries
              </span>
            </div>
            <input
              type="checkbox"
              checked={active}
              onChange={(e) => setActive(e.target.checked)}
              className="sr-only"
            />
            <span
              className={`w-11 h-6 shrink-0 rounded-full p-0.5 flex items-center transition-colors ${
                active ? 'bg-primary justify-end' : 'bg-outline-strong justify-start'
              }`}
            >
              <span className="w-5 h-5 rounded-full bg-surface" />
            </span>
          </label>
        </section>

        {/* Form Card 3: Bank & UPI Details (Collapsible) */}
        <section
          aria-label="Bank and UPI Details"
          className="bg-surface border border-outline rounded-md p-gutter-lg flex flex-col gap-gutter-md"
        >
          <button
            type="button"
            onClick={() => setBankExpanded((b) => !b)}
            className="flex items-center justify-between gap-gutter-sm text-left"
          >
            <h2 className="font-title text-title-md text-on-surface">
              Bank / UPI Details (Optional)
            </h2>
            <span
              className="material-symbols-outlined text-on-surface-variant text-headline-md"
              aria-hidden="true"
            >
              {bankExpanded ? 'expand_less' : 'expand_more'}
            </span>
          </button>

          {bankExpanded && (
            <>
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-on-surface-variant">UPI ID</span>
                <input
                  type="text"
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value.slice(0, 100))}
                  placeholder="e.g. maheshpatidar@ybl"
                  className="w-full min-h-12 px-gutter-md rounded-md bg-background border border-outline-strong text-on-surface font-body text-body-md focus:border-primary focus:ring-2 focus:ring-primary-container focus:outline-none"
                />
              </label>

              <div className="grid grid-cols-2 gap-gutter-md">
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-sm text-on-surface-variant">
                    Account Number
                  </span>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={accountNumber}
                    onChange={(e) =>
                      setAccountNumber(e.target.value.replace(/[^0-9]/g, '').slice(0, 32))
                    }
                    placeholder="e.g. 3409112288"
                    className="w-full min-h-12 px-gutter-md rounded-md bg-background border border-outline-strong text-on-surface placeholder:text-on-surface-variant font-body text-body-md tabular-nums focus:border-primary focus:ring-2 focus:ring-primary-container focus:outline-none"
                  />
                </label>
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-sm text-on-surface-variant">IFSC Code</span>
                  <input
                    type="text"
                    value={ifscCode}
                    onChange={(e) => setIfscCode(e.target.value.toUpperCase().slice(0, 16))}
                    placeholder="e.g. SBIN00041"
                    className="w-full min-h-12 px-gutter-md rounded-md bg-background border border-outline-strong text-on-surface placeholder:text-on-surface-variant font-body text-body-md uppercase focus:border-primary focus:ring-2 focus:ring-primary-container focus:outline-none"
                  />
                </label>
              </div>
            </>
          )}
        </section>
      </main>

      {/* Sticky Bottom CTA Bar */}
      <div className="sticky bottom-0 z-20 bg-surface border-t border-outline px-gutter-lg py-gutter-md">
        <button
          type="submit"
          disabled={saving}
          className="w-full min-h-12 py-3.5 px-gutter-lg rounded-md bg-primary text-on-primary font-label text-label-lg flex items-center justify-center hover:opacity-95 transition-opacity disabled:opacity-60"
        >
          {saving ? 'Saving...' : existingFarmer ? 'Update Farmer' : 'Save Farmer'}
        </button>
      </div>
    </form>
  );
}
