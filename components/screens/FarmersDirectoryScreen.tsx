'use client';

import React, { useMemo, useState } from 'react';
import { useDairy } from '../DairyContext';
import { formatINR } from '@/lib/dairyData';

type FarmerFilter = 'all' | 'active' | 'udhaar' | 'inactive';

export function FarmersDirectoryScreen() {
  const { farmers, getFarmerSummary, navigate, showToast } = useDairy();
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState<FarmerFilter>('all');

  const farmersWithBalance = useMemo(() => {
    return farmers.map((f) => ({
      farmer: f,
      summary: getFarmerSummary(f.id),
    }));
  }, [farmers, getFarmerSummary]);

  const counts = useMemo(() => {
    return {
      all: farmersWithBalance.length,
      active: farmersWithBalance.filter((x) => x.farmer.active).length,
      udhaar: farmersWithBalance.filter((x) => x.summary.netBalance < 0).length,
      inactive: farmersWithBalance.filter((x) => !x.farmer.active).length,
    };
  }, [farmersWithBalance]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return farmersWithBalance.filter(({ farmer, summary }) => {
      if (filter === 'active' && !farmer.active) return false;
      if (filter === 'inactive' && farmer.active) return false;
      if (filter === 'udhaar' && summary.netBalance >= 0) return false;
      if (q) {
        return (
          farmer.code.toLowerCase().includes(q) ||
          farmer.name.toLowerCase().includes(q) ||
          farmer.village.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [farmersWithBalance, filter, searchQuery]);

  return (
    <div className="flex-1 flex flex-col">
      {/* Top App Bar */}
      <header className="sticky top-0 z-20 bg-surface border-b border-outline px-gutter-lg py-gutter-md flex items-center justify-between gap-gutter-sm">
        <h1 className="font-headline text-headline-md text-on-surface tabular-nums">
          Farmers ({counts.all})
        </h1>
        <button
          type="button"
          onClick={() => navigate('add-farmer', { editFarmerId: null })}
          className="min-h-12 px-4 rounded-full bg-primary text-on-primary font-label text-label-sm inline-flex items-center gap-1 whitespace-nowrap hover:opacity-95 transition-opacity"
        >
          <span>+ Add Farmer</span>
        </button>
      </header>

      {/* Main Scrollable Content */}
      <main className="flex-1 px-gutter-lg py-gutter-lg pb-8 flex flex-col gap-gutter-md">
        {/* Search & Filter Section */}
        <section aria-label="Search and filter farmers" className="flex flex-col gap-gutter-md">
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

          {/* Horizontal Scrollable Filter Chips */}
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
              onClick={() => setFilter('active')}
              className={`min-h-12 px-4 rounded-full font-label text-label-sm tabular-nums whitespace-nowrap shrink-0 transition-colors ${
                filter === 'active'
                  ? 'bg-primary text-on-primary'
                  : 'bg-surface border border-outline text-on-surface hover:bg-surface-variant'
              }`}
            >
              Active ({counts.active})
            </button>
            <button
              type="button"
              onClick={() => setFilter('udhaar')}
              className={`min-h-12 px-4 rounded-full font-label text-label-sm tabular-nums whitespace-nowrap shrink-0 transition-colors ${
                filter === 'udhaar'
                  ? 'bg-primary text-on-primary'
                  : 'bg-surface border border-outline text-on-surface hover:bg-surface-variant'
              }`}
            >
              Udhaar Due ({counts.udhaar})
            </button>
            <button
              type="button"
              onClick={() => setFilter('inactive')}
              className={`min-h-12 px-4 rounded-full font-label text-label-sm tabular-nums whitespace-nowrap shrink-0 transition-colors ${
                filter === 'inactive'
                  ? 'bg-primary text-on-primary'
                  : 'bg-surface border border-outline text-on-surface hover:bg-surface-variant'
              }`}
            >
              Inactive ({counts.inactive})
            </button>
          </div>
        </section>

        {/* Farmer List Cards */}
        <section
          aria-label="Farmers list"
          className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-md"
        >
          {filtered.length === 0 ? (
            <div className="lg:col-span-2 bg-surface border border-outline rounded-md p-gutter-xl text-center">
              <p className="font-title text-title-md text-on-surface">No farmers match your search</p>
              <p className="font-body text-body-md text-on-surface-variant mt-1">
                Try a different code, village, or filter chip.
              </p>
            </div>
          ) : (
            filtered.map(({ farmer, summary }) => {
              const net = summary.netBalance;
              const isUdhaar = net < 0;
              const isSettled = net === 0;
              return (
                <article
                  key={farmer.id}
                  className="bg-surface border border-outline rounded-md p-gutter-md flex items-center justify-between gap-gutter-sm hover:border-outline-strong transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => navigate('farmer-profile', { farmerId: farmer.id })}
                    className="flex items-center gap-gutter-md min-w-0 flex-1 text-left"
                  >
                    <span className="inline-flex items-center justify-center w-10 h-10 shrink-0 rounded-full bg-primary-container text-on-primary-container font-label text-label-sm tabular-nums">
                      #{farmer.code}
                    </span>
                    <div className="flex flex-col gap-0.5 min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <h2 className="font-title text-title-md text-on-surface truncate">
                          {farmer.name}
                        </h2>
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
                      <span className="font-body text-label-sm text-on-surface-variant tabular-nums truncate">
                        {farmer.village} • {farmer.phone}
                      </span>
                    </div>
                  </button>

                  <div className="flex items-center gap-gutter-sm shrink-0">
                    <div className="flex flex-col items-end">
                      <span
                        className={`font-title text-title-md tabular-nums whitespace-nowrap ${
                          isUdhaar
                            ? 'text-error'
                            : isSettled
                            ? 'text-on-surface-variant'
                            : 'text-primary'
                        }`}
                      >
                        {formatINR(net)}
                      </span>
                      <span
                        className={`font-label text-label-sm ${
                          isUdhaar ? 'text-error' : 'text-on-surface-variant'
                        }`}
                      >
                        {isUdhaar ? 'Udhaar' : isSettled ? 'Settled' : 'Payable'}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => showToast(`Calling ${farmer.name} (${farmer.phone})`)}
                      aria-label={`Call ${farmer.name}`}
                      className="w-12 h-12 shrink-0 rounded-full bg-primary-container text-primary inline-flex items-center justify-center hover:opacity-90 transition-opacity"
                    >
                      <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                        call
                      </span>
                    </button>
                  </div>
                </article>
              );
            })
          )}
        </section>
      </main>
    </div>
  );
}
