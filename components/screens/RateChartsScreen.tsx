'use client';

import React, { useMemo, useState } from 'react';
import { useDairy } from '../DairyContext';
import { calculateRateForChart, formatINR } from '@/lib/dairyData';
import type { MilkType, RateChart } from '@/lib/types';

export function RateChartsScreen() {
  const {
    rateCharts,
    rateChartMilkType,
    activateExistingRateChart,
    goBack,
    navigate,
  } = useDairy();

  const [tab, setTab] = useState<MilkType>(rateChartMilkType || 'Buffalo');
  const [inspectChart, setInspectChart] = useState<RateChart | null>(null);

  const chartsForTab = useMemo(
    () => rateCharts.filter((c) => c.milkType === tab),
    [rateCharts, tab]
  );

  const activeChart = chartsForTab.find((c) => c.status === 'active') || chartsForTab[0];
  const archivedCharts = chartsForTab.filter((c) => c.id !== activeChart?.id);

  // Matrix preview rows/cols for inspect modal
  const matrixFats = useMemo(() => {
    if (!inspectChart) return [];
    return inspectChart.milkType === 'Buffalo'
      ? [5.5, 6.0, 6.5, 7.0, 7.5, 8.0, 8.5]
      : [3.2, 3.6, 4.0, 4.2, 4.6, 5.0, 5.5];
  }, [inspectChart]);

  const matrixSnfs = useMemo(() => {
    if (!inspectChart) return [];
    return inspectChart.milkType === 'Buffalo'
      ? [8.2, 8.5, 8.8, 9.0, 9.2]
      : [8.0, 8.3, 8.5, 8.8, 9.0];
  }, [inspectChart]);

  return (
    <div className="flex-1 flex flex-col">
      {/* Top App Bar (No Bottom Nav) */}
      <header className="sticky top-0 z-20 bg-surface border-b border-outline px-gutter-lg py-gutter-md flex items-center justify-between gap-gutter-sm">
        <div className="flex items-center gap-gutter-sm">
          <button
            type="button"
            onClick={() => goBack('more')}
            aria-label="Back to More and Settings"
            className="w-12 h-12 -ml-2 rounded-md inline-flex items-center justify-center text-on-surface hover:bg-surface-variant transition-colors"
          >
            <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
              arrow_back
            </span>
          </button>
          <h1 className="font-headline text-headline-md text-on-surface">Rate Charts</h1>
        </div>
        <button
          type="button"
          onClick={() => navigate('upload-rate-chart', { rateChartMilkType: tab })}
          className="min-h-12 px-4 rounded-full bg-primary text-on-primary font-label text-label-sm inline-flex items-center gap-1 whitespace-nowrap hover:opacity-95 transition-opacity"
        >
          <span>+ Upload New</span>
        </button>
      </header>

      {/* Main Scrollable Content */}
      <main className="flex-1 px-gutter-lg py-gutter-lg pb-8 flex flex-col gap-gutter-lg">
        {/* Milk Type Tabs */}
        <section
          aria-label="Milk Type Charts"
          className="bg-surface border border-outline rounded-md p-1.5 grid grid-cols-2 gap-1.5"
        >
          <button
            type="button"
            onClick={() => setTab('Buffalo')}
            className={`min-h-12 px-3 rounded-sm font-label text-label-lg transition-colors ${
              tab === 'Buffalo'
                ? 'bg-primary text-on-primary'
                : 'text-on-surface-variant hover:bg-surface-variant'
            }`}
          >
            Buffalo Charts
          </button>
          <button
            type="button"
            onClick={() => setTab('Cow')}
            className={`min-h-12 px-3 rounded-sm font-label text-label-lg transition-colors ${
              tab === 'Cow'
                ? 'bg-primary text-on-primary'
                : 'text-on-surface-variant hover:bg-surface-variant'
            }`}
          >
            Cow Charts
          </button>
        </section>

        {/* Active Rate Chart Card */}
        {activeChart && (
          <article
            aria-label="Active Rate Chart"
            className="bg-surface border-2 border-primary rounded-md p-gutter-lg flex flex-col gap-gutter-md"
          >
            <header className="flex items-center justify-between gap-gutter-sm">
              <h2 className="font-headline text-title-lg text-on-surface">{activeChart.title}</h2>
              <span className="px-2.5 py-1 rounded-full bg-primary text-on-primary font-label text-label-sm shrink-0">
                ACTIVE
              </span>
            </header>

            <div className="flex items-center gap-1.5 text-on-surface-variant flex-wrap">
              <span className="material-symbols-outlined text-title-md text-primary" aria-hidden="true">
                calendar_today
              </span>
              <span className="font-body text-label-sm tabular-nums">
                {activeChart.dateRangeLabel}
              </span>
            </div>

            {/* Range Summary Strip */}
            <div className="bg-surface-variant rounded-sm p-gutter-md grid grid-cols-3 gap-gutter-xs text-center tabular-nums">
              <div className="flex flex-col">
                <span className="font-label text-label-sm text-on-surface">
                  FAT: {activeChart.fatMin.toFixed(1)}%–{activeChart.fatMax.toFixed(1)}%
                </span>
              </div>
              <div className="flex flex-col border-x border-outline-strong px-1">
                <span className="font-label text-label-sm text-on-surface">
                  SNF: {activeChart.snfMin.toFixed(1)}%–{activeChart.snfMax.toFixed(1)}%
                </span>
              </div>
              <div className="flex flex-col">
                <span className="font-label text-label-sm text-primary">
                  {formatINR(activeChart.rateMin, true)}–{formatINR(activeChart.rateMax, true)}/L
                </span>
              </div>
            </div>

            {/* Bottom Action Buttons */}
            <footer className="grid grid-cols-2 gap-gutter-md">
              <button
                type="button"
                onClick={() => setInspectChart(activeChart)}
                className="min-h-12 px-3 rounded-md bg-surface border border-outline-strong text-on-surface font-label text-label-lg hover:bg-surface-variant transition-colors"
              >
                View Matrix Grid
              </button>
              <button
                type="button"
                onClick={() => navigate('upload-rate-chart', { rateChartMilkType: tab })}
                className="min-h-12 px-3 rounded-md bg-primary-container text-on-primary-container font-label text-label-lg flex items-center justify-center hover:opacity-95 transition-opacity"
              >
                Test Rate
              </button>
            </footer>
          </article>
        )}

        {/* Archived / Old Rate Charts */}
        <section aria-label="Archived Rate Charts" className="flex flex-col gap-gutter-md">
          <h2 className="font-label text-label-lg text-on-surface-variant">
            Archived / Old Rate Charts
          </h2>

          {archivedCharts.map((chart) => (
            <article
              key={chart.id}
              className="bg-surface border border-outline rounded-md p-gutter-lg flex items-center justify-between gap-gutter-md"
            >
              <div className="flex flex-col gap-0.5 min-w-0">
                <h3 className="font-title text-title-md text-on-surface truncate">{chart.title}</h3>
                <span className="font-body text-label-sm text-on-surface-variant tabular-nums">
                  {chart.dateRangeLabel}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setInspectChart(chart)}
                className="min-h-12 px-4 rounded-md bg-surface border border-outline-strong text-on-surface font-label text-label-sm shrink-0 hover:bg-surface-variant"
              >
                View
              </button>
            </article>
          ))}
        </section>
      </main>

      {/* Interactive Matrix Grid Modal */}
      {inspectChart && (
        <div
          className="fixed inset-0 z-50 bg-on-surface/50 backdrop-blur-[2px] flex items-center justify-center p-gutter-lg"
          role="dialog"
          aria-modal="true"
          aria-label="Rate Chart Matrix Grid"
          onClick={() => setInspectChart(null)}
        >
          <div
            className="w-full max-w-lg bg-surface border border-outline rounded-lg p-gutter-lg flex flex-col gap-gutter-md shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <h2 className="font-headline text-title-lg text-on-surface truncate">
                  {inspectChart.title}
                </h2>
                <p className="font-body text-label-sm text-on-surface-variant tabular-nums">
                  {inspectChart.fileName} • {inspectChart.effectiveFrom}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setInspectChart(null)}
                aria-label="Close matrix viewer"
                className="w-10 h-10 rounded-md inline-flex items-center justify-center text-on-surface-variant hover:bg-surface-variant"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <div className="border border-outline rounded-md overflow-x-auto">
              <table className="w-full text-center border-collapse tabular-nums">
                <thead className="bg-surface-variant border-b border-outline">
                  <tr>
                    <th className="py-2 px-2.5 font-label text-label-sm text-on-surface-variant text-left border-r border-outline">
                      FAT \ SNF
                    </th>
                    {matrixSnfs.map((s) => (
                      <th key={s} className="py-2 px-2.5 font-label text-label-sm text-on-surface">
                        {s.toFixed(1)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline">
                  {matrixFats.map((f) => (
                    <tr key={f}>
                      <th className="py-2 px-2.5 font-label text-label-sm text-on-surface-variant text-left bg-surface-variant border-r border-outline">
                        {f.toFixed(1)}
                      </th>
                      {matrixSnfs.map((s) => (
                        <td
                          key={s}
                          className="py-2 px-2.5 font-body text-body-md text-on-surface"
                        >
                          {calculateRateForChart(inspectChart, inspectChart.milkType, f, s).toFixed(2)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex items-center justify-end gap-gutter-sm">
              {inspectChart.status === 'archived' && (
                <button
                  type="button"
                  onClick={() => {
                    activateExistingRateChart(inspectChart.id);
                    setInspectChart(null);
                  }}
                  className="min-h-11 px-4 rounded-md bg-primary-container text-on-primary-container font-label text-label-sm hover:opacity-95"
                >
                  Restore as Active
                </button>
              )}
              <button
                type="button"
                onClick={() => setInspectChart(null)}
                className="min-h-11 px-4 rounded-md bg-primary text-on-primary font-label text-label-sm"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
