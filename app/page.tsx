'use client';

import React from 'react';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { DairyProvider, useDairy } from '@/components/DairyContext';
import { AppShell } from '@/components/AppShell';
import { HomeDashboardScreen } from '@/components/screens/HomeDashboardScreen';
import { MilkCollectionScreen } from '@/components/screens/MilkCollectionScreen';
import { ShiftEntriesScreen } from '@/components/screens/ShiftEntriesScreen';
import { FarmersDirectoryScreen } from '@/components/screens/FarmersDirectoryScreen';
import { FarmerProfileScreen } from '@/components/screens/FarmerProfileScreen';
import { AddFarmerScreen } from '@/components/screens/AddFarmerScreen';
import { KhataEntryScreen } from '@/components/screens/KhataEntryScreen';
import { BillingCycleScreen } from '@/components/screens/BillingCycleScreen';
import { BillDetailScreen } from '@/components/screens/BillDetailScreen';
import { RateChartsScreen } from '@/components/screens/RateChartsScreen';
import { UploadRateChartScreen } from '@/components/screens/UploadRateChartScreen';
import { MoreSettingsScreen } from '@/components/screens/MoreSettingsScreen';
import { LoginOtpScreen } from '@/components/screens/LoginOtpScreen';

function ScreenRouter() {
  const {
    activeScreen,
    editingMilkEntryId,
    editingFarmerId,
    selectedBillId,
    selectedFarmerId,
    khataPresetMode,
  } = useDairy();

  switch (activeScreen) {
    case 'home':
      return <HomeDashboardScreen />;
    case 'collect':
      return <MilkCollectionScreen key={editingMilkEntryId || 'new-milk'} />;
    case 'shift-entries':
      return <ShiftEntriesScreen />;
    case 'farmers':
      return <FarmersDirectoryScreen />;
    case 'farmer-profile':
      return <FarmerProfileScreen key={selectedFarmerId} />;
    case 'add-farmer':
      return <AddFarmerScreen key={editingFarmerId || 'new-farmer'} />;
    case 'khata-entry':
      return <KhataEntryScreen key={`${selectedFarmerId}-${khataPresetMode}`} />;
    case 'billing':
      return <BillingCycleScreen />;
    case 'bill-detail':
      return <BillDetailScreen key={selectedBillId} />;
    case 'rate-charts':
      return <RateChartsScreen />;
    case 'upload-rate-chart':
      return <UploadRateChartScreen />;
    case 'more':
      return <MoreSettingsScreen />;
    case 'login':
      return <LoginOtpScreen />;
    default:
      return <HomeDashboardScreen />;
  }
}

export default function DairyFlowPage() {
  return (
    <ErrorBoundary>
      <DairyProvider>
        <AppShell>
          <ScreenRouter />
        </AppShell>
      </DairyProvider>
    </ErrorBoundary>
  );
}
