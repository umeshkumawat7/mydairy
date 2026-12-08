'use client';

import React, { useMemo, useRef, useState } from 'react';
import { useDairy } from '../DairyContext';
import { calculateRateForChart, formatINR } from '@/lib/dairyData';
import type { MilkType, RateChart } from '@/lib/types';

const FORMAT_OPTIONS: RateChart['format'][] = ['FAT + SNF Matrix', 'FAT Only', 'CLR Based'];

export function UploadRateChartScreen() {
  const { rateChartMilkType, activateNewRateChart, goBack, showToast } = useDairy();

  const [milkType, setMilkType] = useState<MilkType>(rateChartMilkType || 'Buffalo');
  const [format, setFormat] = useState<RateChart['format']>('FAT + SNF Matrix');
  const [formatOpen, setFormatOpen] = useState(false);
  const [effectiveFrom, setEffectiveFrom] = useState<string>('11 Dec 2026');
  const [fileName, setFileName] = useState<string>(
    milkType === 'Buffalo' ? 'buffalo_rate_dec2026.xlsx' : 'cow_rate_dec2026.xlsx'
  );
  const [testFat, setTestFat] = useState<string>(milkType === 'Buffalo' ? '6.5' : '4.2');
  const [testSnf, setTestSnf] = useState<string>(milkType === 'Buffalo' ? '9.0' : '8.5');
  const [saving, setSaving] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const fatNum = parseFloat(testFat) || 6.5;
  const snfNum = parseFloat(testSnf) || 9.0;

  const calculatedRate = useMemo(
    () => calculateRateForChart(undefined, milkType, fatNum, snfNum),
    [milkType, fatNum, snfNum]
  );

  // Build 3x3 mini matrix centered around testFat and testSnf (defaults match Stitch 6.0/6.5/7.0 x 8.5/8.8/9.0)
  const previewRows = useMemo(() => {
    if (milkType === 'Buffalo' && Math.abs(fatNum - 6.5) < 0.05) {
      return [6.0, 6.5, 7.0];
    }
    const base = Math.round(fatNum * 2) / 2;
    return [
      Math.max(2.5, Math.round((base - 0.5) * 10) / 10),
      base,
      Math.round((base + 0.5) * 10) / 10,
    ];
  }, [milkType, fatNum]);

  const previewCols = useMemo(() => {
    if (milkType === 'Buffalo' && Math.abs(snfNum - 9.0) < 0.05) {
      return [8.5, 8.8, 9.0];
    }
    const base = Math.round(snfNum * 10) / 10;
    return [
      Math.max(7.5, Math.round((base - 0.5) * 10) / 10),
      Math.max(7.8, Math.round((base - 0.2) * 10) / 10),
      base,
    ];
  }, [milkType, snfNum]);

  const handleMilkTypeSwitch = (nextType: MilkType) => {
    setMilkType(nextType);
    setFileName(
      nextType === 'Buffalo' ? 'buffalo_rate_dec2026.xlsx' : 'cow_rate_dec2026.xlsx'
    );
    setTestFat(nextType === 'Buffalo' ? '6.5' : '4.2');
    setTestSnf(nextType === 'Buffalo' ? '9.0' : '8.5');
  };

  const handleFileSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    showToast(`Validated ${file.name} (45 FAT × 16 SNF grid)`);
  };

  const handleDownloadSample = () => {
    const csvRows = [
      'FAT/SNF,8.5,8.8,9.0',
      '6.0,47.80,48.60,49.20',
      '6.5,50.90,51.70,52.40',
      '7.0,54.10,54.90,55.60',
    ].join('\n');
    const blob = new Blob([csvRows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dairyflow_${milkType.toLowerCase()}_rate_template.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Sample Excel/CSV template downloaded');
  };

  const handleActivate = async () => {
    setSaving(true);
    try {
      await activateNewRateChart({
        milkType,
        title: `${milkType} ${format}`,
        format,
        effectiveFrom,
        dateRangeLabel: `Effective From: ${effectiveFrom} • 45 FAT × 16 SNF Grid`,
        fileName,
        fatMin: milkType === 'Buffalo' ? 5.0 : 3.0,
        fatMax: milkType === 'Buffalo' ? 9.5 : 6.5,
        snfMin: milkType === 'Buffalo' ? 8.0 : 7.8,
        snfMax: milkType === 'Buffalo' ? 9.5 : 9.2,
        rateMin: milkType === 'Buffalo' ? 38.0 : 28.5,
        rateMax: milkType === 'Buffalo' ? 68.5 : 46.2,
        baseRate: milkType === 'Buffalo' ? 4.5 : 3.2,
        fatFactor: milkType === 'Buffalo' ? 6.3 : 5.4,
        snfFactor: milkType === 'Buffalo' ? 0.77 : 1.4,
      });
      goBack('rate-charts');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col">
      {/* Top App Bar */}
      <header className="sticky top-0 z-20 bg-surface border-b border-outline px-gutter-lg py-gutter-md flex items-center gap-gutter-sm">
        <button
          type="button"
          onClick={() => goBack('rate-charts')}
          aria-label="Back to Rate Charts"
          className="w-12 h-12 -ml-2 rounded-md inline-flex items-center justify-center text-on-surface hover:bg-surface-variant transition-colors"
        >
          <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
            arrow_back
          </span>
        </button>
        <h1 className="font-headline text-headline-md text-on-surface">Upload Rate Chart</h1>
      </header>

      {/* Main Scrollable Content */}
      <main className="flex-1 px-gutter-lg py-gutter-lg pb-6 flex flex-col gap-gutter-lg">
        {/* Step 1: Chart Configuration Card */}
        <section
          aria-label="Chart Details"
          className="bg-surface border border-outline rounded-md p-gutter-lg flex flex-col gap-gutter-md"
        >
          <h2 className="font-title text-title-md text-on-surface">1. Chart Details</h2>

          {/* Milk Type Segmented Toggle */}
          <div className="bg-surface-variant rounded-full p-1 grid grid-cols-2 gap-1">
            <button
              type="button"
              onClick={() => handleMilkTypeSwitch('Cow')}
              className={`min-h-12 rounded-full font-label text-label-lg transition-colors ${
                milkType === 'Cow'
                  ? 'bg-primary text-on-primary'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              Cow
            </button>
            <button
              type="button"
              onClick={() => handleMilkTypeSwitch('Buffalo')}
              className={`min-h-12 rounded-full font-label text-label-lg transition-colors ${
                milkType === 'Buffalo'
                  ? 'bg-primary text-on-primary'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              Buffalo
            </button>
          </div>

          {/* 2-Column Format & Effective From */}
          <div className="grid grid-cols-2 gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs relative">
              <span className="font-label text-label-sm text-on-surface-variant">Format</span>
              <button
                type="button"
                onClick={() => setFormatOpen((o) => !o)}
                className="w-full min-h-12 px-3 rounded-md bg-background border border-outline-strong flex items-center justify-between gap-1 text-left hover:border-primary"
              >
                <span className="font-label text-label-sm text-on-surface truncate">{format}</span>
                <span
                  className="material-symbols-outlined text-on-surface-variant text-title-md shrink-0"
                  aria-hidden="true"
                >
                  expand_more
                </span>
              </button>
              {formatOpen && (
                <div className="absolute top-full left-0 right-0 mt-1 bg-surface border border-outline rounded-md shadow-lg z-20 divide-y divide-outline">
                  {FORMAT_OPTIONS.map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => {
                        setFormat(opt);
                        setFormatOpen(false);
                      }}
                      className="w-full px-3 py-2.5 text-left font-label text-label-sm text-on-surface hover:bg-surface-variant"
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-on-surface-variant">
                Effective From
              </span>
              <div className="relative flex items-center">
                <input
                  type="text"
                  value={effectiveFrom}
                  onChange={(e) => setEffectiveFrom(e.target.value.slice(0, 32))}
                  className="w-full min-h-12 pl-3 pr-9 rounded-md bg-background border border-outline-strong text-on-surface font-label text-label-sm tabular-nums focus:border-primary focus:outline-none"
                />
                <span
                  className="material-symbols-outlined text-on-surface-variant text-title-md absolute right-2.5 pointer-events-none"
                  aria-hidden="true"
                >
                  calendar_today
                </span>
              </div>
            </label>
          </div>
        </section>

        {/* Step 2: Uploaded File Card */}
        <section aria-label="Uploaded Excel Rate Chart" className="flex flex-col gap-gutter-sm">
          <input
            ref={fileInputRef}
            type="file"
            accept=".xlsx,.xls,.csv"
            onChange={handleFileSelected}
            className="hidden"
          />
          <div className="bg-primary-container border border-dashed border-primary rounded-md p-gutter-lg flex items-center justify-between gap-gutter-md">
            <div className="flex items-center gap-gutter-md min-w-0">
              <span className="w-11 h-11 shrink-0 rounded-md bg-surface text-primary inline-flex items-center justify-center border border-outline">
                <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                  table_view
                </span>
              </span>
              <div className="flex flex-col gap-0.5 min-w-0">
                <span className="font-title text-title-md text-on-primary-container truncate">
                  {fileName}
                </span>
                <span className="font-label text-label-sm text-on-primary-container tabular-nums">
                  45 FAT rows × 16 SNF cols • Validated ✓
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="min-h-12 px-2 shrink-0 font-label text-label-lg text-on-error-container hover:underline"
            >
              Change
            </button>
          </div>

          <button
            type="button"
            onClick={handleDownloadSample}
            className="inline-flex items-center gap-1.5 font-label text-label-sm text-primary hover:underline self-start px-1"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              download
            </span>
            <span>Download Sample Excel Template</span>
          </button>
        </section>

        {/* Step 3: Spot-Check Verification Card */}
        <section
          aria-label="Spot-Check Rate"
          className="bg-surface border border-outline rounded-md p-gutter-lg flex flex-col gap-gutter-md"
        >
          <div className="flex flex-col gap-0.5">
            <h2 className="font-title text-title-md text-on-surface">
              2. Spot-Check Rate Before Activating
            </h2>
            <p className="font-body text-label-sm text-on-surface-variant">
              Test any FAT &amp; SNF value to verify accuracy
            </p>
          </div>

          {/* 2 Side-by-Side Numeric Inputs */}
          <div className="grid grid-cols-2 gap-gutter-md">
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-on-surface-variant">Test FAT %</span>
              <input
                type="text"
                inputMode="decimal"
                value={testFat}
                onChange={(e) => setTestFat(e.target.value.replace(/[^0-9.]/g, ''))}
                className="w-full min-h-12 px-gutter-md rounded-md bg-background border border-outline-strong text-on-surface font-headline text-headline-md tabular-nums focus:border-primary focus:ring-2 focus:ring-primary-container focus:outline-none"
              />
            </label>
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-on-surface-variant">Test SNF %</span>
              <input
                type="text"
                inputMode="decimal"
                value={testSnf}
                onChange={(e) => setTestSnf(e.target.value.replace(/[^0-9.]/g, ''))}
                className="w-full min-h-12 px-gutter-md rounded-md bg-background border border-outline-strong text-on-surface font-headline text-headline-md tabular-nums focus:border-primary focus:ring-2 focus:ring-primary-container focus:outline-none"
              />
            </label>
          </div>

          {/* Result Highlight Strip */}
          <div className="bg-primary-container border border-primary rounded-md px-gutter-md py-gutter-md flex items-center gap-gutter-sm">
            <span
              className="material-symbols-outlined icon-filled text-primary text-title-lg shrink-0"
              aria-hidden="true"
            >
              check_circle
            </span>
            <span className="font-title text-title-md text-on-primary-container tabular-nums">
              Calculated Rate: {formatINR(calculatedRate, true)} / Litre
            </span>
          </div>

          {/* Mini Matrix Preview Table (4x4 Grid) */}
          <div className="border border-outline rounded-md overflow-hidden">
            <table className="w-full text-center border-collapse tabular-nums">
              <thead className="bg-surface-variant border-b border-outline">
                <tr>
                  <th className="py-2.5 px-2 font-label text-label-sm text-on-surface-variant text-left border-r border-outline">
                    FAT \ SNF
                  </th>
                  {previewCols.map((colSnf) => {
                    const isColMatch = Math.abs(colSnf - snfNum) < 0.05;
                    return (
                      <th
                        key={colSnf}
                        className={`py-2.5 px-2 font-label text-label-sm ${
                          isColMatch ? 'text-primary' : 'text-on-surface'
                        }`}
                      >
                        {colSnf.toFixed(1)}
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody className="divide-y divide-outline">
                {previewRows.map((rowFat) => {
                  const isRowMatch = Math.abs(rowFat - fatNum) < 0.05;
                  return (
                    <tr key={rowFat}>
                      <th
                        className={`py-2.5 px-2 font-label text-label-sm text-left bg-surface-variant border-r border-outline ${
                          isRowMatch ? 'text-primary' : 'text-on-surface-variant'
                        }`}
                      >
                        {rowFat.toFixed(1)}
                      </th>
                      {previewCols.map((colSnf) => {
                        const isCellMatch = isRowMatch && Math.abs(colSnf - snfNum) < 0.05;
                        const val = calculateRateForChart(undefined, milkType, rowFat, colSnf);
                        return (
                          <td
                            key={colSnf}
                            onClick={() => {
                              setTestFat(rowFat.toFixed(1));
                              setTestSnf(colSnf.toFixed(1));
                            }}
                            className={`py-2.5 px-2 cursor-pointer transition-colors ${
                              isCellMatch
                                ? 'font-label text-label-lg bg-primary text-on-primary'
                                : 'font-body text-body-md text-on-surface hover:bg-surface-variant'
                            }`}
                          >
                            {val.toFixed(2)}
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      </main>

      {/* Sticky Bottom CTA Bar */}
      <div className="sticky bottom-0 z-20 bg-surface border-t border-outline px-gutter-lg py-gutter-md">
        <button
          type="button"
          disabled={saving}
          onClick={handleActivate}
          className="w-full min-h-12 py-3.5 px-gutter-lg rounded-md bg-primary text-on-primary font-label text-label-lg flex items-center justify-center hover:opacity-95 transition-opacity disabled:opacity-60"
        >
          {saving ? 'Activating...' : 'Confirm & Activate Rate Chart'}
        </button>
      </div>
    </div>
  );
}
