'use client';

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
} from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { auth, db, googleProvider } from '@/lib/firebase';
import { handleFirestoreError, OperationType } from '@/lib/firestoreErrors';
import {
  AVAILABLE_DATES,
  BILLING_CYCLES,
  DEFAULT_CENTER,
  INITIAL_AUDIT_LOGS,
  INITIAL_BILLS,
  INITIAL_FARMERS,
  INITIAL_KHATA_ENTRIES,
  INITIAL_MILK_ENTRIES,
  INITIAL_RATE_CHARTS,
  getCurrentTimeLabel,
  getShortDate,
} from '@/lib/dairyData';
import type {
  AppLanguage,
  AuditLogItem,
  DairyCenterProfile,
  Farmer,
  FarmerBill,
  KhataEntry,
  MilkEntry,
  MilkType,
  PaymentMode,
  PrintSlipPayload,
  RateChart,
  ScreenId,
  ShiftType,
} from '@/lib/types';

const STORAGE_KEY = 'dairyflow_state_v1';

interface PersistedState {
  center: DairyCenterProfile;
  farmers: Farmer[];
  milkEntries: MilkEntry[];
  khataEntries: KhataEntry[];
  bills: FarmerBill[];
  rateCharts: RateChart[];
  auditLogs: AuditLogItem[];
  lastSyncedAt: string;
}

const TRANSLATIONS: Record<AppLanguage, Record<string, string>> = {
  en: {
    home: 'Home',
    farmers: 'Farmers',
    collect: 'Collect',
    billing: 'Billing',
    more: 'More',
    morning: 'Morning',
    evening: 'Evening',
    quickActions: 'Quick Actions',
    milkEntry: 'Milk Entry',
    advanceUdhaar: 'Advance / Udhaar',
    pashuAahar: 'Pashu Aahar',
    rateChart: 'Rate Chart',
    recentEntries: 'Recent Entries',
    viewAll: 'View All',
    totalMilk: 'Total Milk',
    avgFatSnf: 'Avg Fat/SNF',
    totalAmount: 'Total Amount',
    synced: 'Synced',
    milkCollection: 'Milk Collection',
    billingPayouts: 'Billing & Payouts',
    moreSettings: 'More & Settings',
    dairyOwnerLogin: 'Dairy Owner Login',
    verifyLogin: 'Verify & Login',
  },
  hi: {
    home: 'होम',
    farmers: 'किसान',
    collect: 'दूध एंट्री',
    billing: 'बिलिंग',
    more: 'सेटिंग्स',
    morning: 'सुबह',
    evening: 'शाम',
    quickActions: 'त्वरित कार्य',
    milkEntry: 'दूध एंट्री',
    advanceUdhaar: 'एडवांस / उधार',
    pashuAahar: 'पशु आहार',
    rateChart: 'रेट चार्ट',
    recentEntries: 'हाल की एंट्रीज',
    viewAll: 'सभी देखें',
    totalMilk: 'कुल दूध',
    avgFatSnf: 'औसत फैट/SNF',
    totalAmount: 'कुल राशि',
    synced: 'सिंक्ड',
    milkCollection: 'दूध संकलन',
    billingPayouts: 'बिलिंग एवं भुगतान',
    moreSettings: 'सेटिंग्स एवं अन्य',
    dairyOwnerLogin: 'डेयरी संचालक लॉगिन',
    verifyLogin: 'सत्यापित करें और लॉगिन',
  },
};

export interface NavigateOptions {
  farmerId?: string;
  billId?: string;
  editFarmerId?: string | null;
  editMilkEntryId?: string | null;
  khataMode?: 'advance' | 'feed';
  rateChartMilkType?: MilkType;
}

interface DairyContextValue {
  // Navigation
  activeScreen: ScreenId;
  navigate: (screen: ScreenId, opts?: NavigateOptions) => void;
  goBack: (fallback?: ScreenId) => void;
  selectedFarmerId: string;
  selectedBillId: string;
  editingFarmerId: string | null;
  editingMilkEntryId: string | null;
  khataPresetMode: 'advance' | 'feed';
  rateChartMilkType: MilkType;

  // Global Shift & Date
  selectedShift: ShiftType;
  setSelectedShift: (shift: ShiftType) => void;
  selectedDate: string;
  setSelectedDate: (date: string) => void;
  selectedCycleId: string;
  setSelectedCycleId: (cycleId: string) => void;

  // Data
  center: DairyCenterProfile;
  farmers: Farmer[];
  milkEntries: MilkEntry[];
  khataEntries: KhataEntry[];
  bills: FarmerBill[];
  rateCharts: RateChart[];
  auditLogs: AuditLogItem[];
  lastSyncedAt: string;
  printerConnected: boolean;
  setPrinterConnected: (v: boolean) => void;

  // Auth & Cloud Sync
  user: User | null;
  authReady: boolean;
  isSyncing: boolean;
  connectGoogleCloud: () => Promise<void>;
  disconnectGoogleCloud: () => Promise<void>;
  syncNow: () => Promise<void>;

  // Domain Calculations
  getFarmerSummary: (farmerId: string) => {
    milkTotal: number;
    khataTotal: number;
    netBalance: number;
  };
  getActiveRateChart: (milkType: MilkType) => RateChart | undefined;

  // Mutations
  updateCenterProfile: (patch: Partial<DairyCenterProfile>) => Promise<void>;
  saveFarmer: (farmer: Omit<Farmer, 'id' | 'openingPayable' | 'openingUdhaar'>, existingId?: string | null) => Promise<Farmer>;
  saveMilkEntry: (
    entry: Omit<MilkEntry, 'id' | 'time' | 'synced' | 'shortDate'>,
    existingId?: string | null
  ) => Promise<MilkEntry>;
  saveKhataEntry: (entry: Omit<KhataEntry, 'id'>) => Promise<KhataEntry>;
  settleBill: (billId: string, paidAmount: number, paymentMode: PaymentMode) => Promise<void>;
  generateCycleBills: (cycleId: string) => Promise<void>;
  activateNewRateChart: (chart: Omit<RateChart, 'id' | 'status'>) => Promise<RateChart>;
  activateExistingRateChart: (chartId: string) => Promise<void>;

  // Modals & Feedback
  printSlip: PrintSlipPayload | null;
  openPrintSlip: (slip: PrintSlipPayload) => void;
  closePrintSlip: () => void;
  toast: string | null;
  showToast: (msg: string) => void;
  t: (key: string) => string;
}

const DairyContext = createContext<DairyContextValue | null>(null);

function sanitizeId(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_\-]/g, '').slice(0, 64) || `id-${Date.now()}`;
}

export function DairyProvider({ children }: { children: React.ReactNode }) {
  // Navigation state
  const [activeScreen, setActiveScreen] = useState<ScreenId>('home');
  const [history, setHistory] = useState<ScreenId[]>([]);
  const [selectedFarmerId, setSelectedFarmerId] = useState<string>('f-104');
  const [selectedBillId, setSelectedBillId] = useState<string>('bill-104');
  const [editingFarmerId, setEditingFarmerId] = useState<string | null>(null);
  const [editingMilkEntryId, setEditingMilkEntryId] = useState<string | null>(null);
  const [khataPresetMode, setKhataPresetMode] = useState<'advance' | 'feed'>('feed');
  const [rateChartMilkType, setRateChartMilkType] = useState<MilkType>('Buffalo');

  // Shift & Cycle selectors
  const [selectedShift, setSelectedShift] = useState<ShiftType>('Morning');
  const [selectedDate, setSelectedDate] = useState<string>(AVAILABLE_DATES[0]);
  const [selectedCycleId, setSelectedCycleId] = useState<string>(BILLING_CYCLES[0].id);

  // Domain state
  const [center, setCenter] = useState<DairyCenterProfile>(DEFAULT_CENTER);
  const [farmers, setFarmers] = useState<Farmer[]>(INITIAL_FARMERS);
  const [milkEntries, setMilkEntries] = useState<MilkEntry[]>(INITIAL_MILK_ENTRIES);
  const [khataEntries, setKhataEntries] = useState<KhataEntry[]>(INITIAL_KHATA_ENTRIES);
  const [bills, setBills] = useState<FarmerBill[]>(INITIAL_BILLS);
  const [rateCharts, setRateCharts] = useState<RateChart[]>(INITIAL_RATE_CHARTS);
  const [auditLogs, setAuditLogs] = useState<AuditLogItem[]>(INITIAL_AUDIT_LOGS);
  const [lastSyncedAt, setLastSyncedAt] = useState<string>('2 mins ago');
  const [printerConnected, setPrinterConnected] = useState<boolean>(true);
  const [hydrated, setHydrated] = useState<boolean>(false);

  // Auth & Sync state
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState<boolean>(false);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);

  // Modals & Toast
  const [printSlip, setPrintSlip] = useState<PrintSlipPayload | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(timer);
  }, [toast]);

  // Hydrate from localStorage on mount (Offline-Ready)
  useEffect(() => {
    let cancelled = false;
    Promise.resolve().then(() => {
      if (cancelled) return;
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<PersistedState>;
          if (parsed.center) setCenter(parsed.center);
          if (parsed.farmers?.length) setFarmers(parsed.farmers);
          if (parsed.milkEntries?.length) setMilkEntries(parsed.milkEntries);
          if (parsed.khataEntries?.length) setKhataEntries(parsed.khataEntries);
          if (parsed.bills?.length) setBills(parsed.bills);
          if (parsed.rateCharts?.length) setRateCharts(parsed.rateCharts);
          if (parsed.auditLogs?.length) setAuditLogs(parsed.auditLogs);
          if (parsed.lastSyncedAt) setLastSyncedAt(parsed.lastSyncedAt);
        }
      } catch {
        // Ignore corrupt local cache
      } finally {
        if (!cancelled) setHydrated(true);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // Persist to localStorage whenever state updates
  useEffect(() => {
    if (!hydrated) return;
    try {
      const snapshot: PersistedState = {
        center,
        farmers,
        milkEntries,
        khataEntries,
        bills,
        rateCharts,
        auditLogs,
        lastSyncedAt,
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
    } catch {
      // Ignore quota exceeded
    }
  }, [
    hydrated,
    center,
    farmers,
    milkEntries,
    khataEntries,
    bills,
    rateCharts,
    auditLogs,
    lastSyncedAt,
  ]);

  // Auth Readiness Gate
  useEffect(() => {
    if (!auth) {
      let cancelled = false;
      Promise.resolve().then(() => {
        if (!cancelled) setAuthReady(true);
      });
      return () => {
        cancelled = true;
      };
    }
    const unsub = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  // Ensure root center document exists in Firestore before subcollection writes
  const ensureCenterDocument = useCallback(
    async (uid: string, profile: DairyCenterProfile) => {
      if (!db) return;
      const userPath = `users/${uid}`;
      const ref = doc(db, 'users', uid);
      try {
        const snap = await getDoc(ref);
        if (!snap.exists()) {
          await setDoc(ref, {
            ownerId: uid,
            centerName: profile.centerName.slice(0, 120),
            village: profile.village.slice(0, 120),
            centerCode: profile.centerCode.slice(0, 32),
            operatorName: profile.operatorName.slice(0, 100),
            phone: profile.phone.slice(0, 24),
            autoPrint: Boolean(profile.autoPrint),
            language: profile.language === 'hi' ? 'hi' : 'en',
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, userPath);
      }
    },
    []
  );

  // Hydrate from Firestore once authenticated (one-time bounded getDocs)
  const loadFromFirestore = useCallback(async (uid: string) => {
    if (!db) return;
    setIsSyncing(true);
    try {
      const centerRef = doc(db, 'users', uid);
      const centerSnap = await getDoc(centerRef);
      if (centerSnap.exists()) {
        const d = centerSnap.data();
        setCenter({
          centerName: String(d.centerName || DEFAULT_CENTER.centerName),
          village: String(d.village || DEFAULT_CENTER.village),
          centerCode: String(d.centerCode || DEFAULT_CENTER.centerCode),
          operatorName: String(d.operatorName || DEFAULT_CENTER.operatorName),
          phone: String(d.phone || DEFAULT_CENTER.phone),
          autoPrint: Boolean(d.autoPrint),
          language: d.language === 'hi' ? 'hi' : 'en',
        });
      }

      const [fSnap, mSnap, kSnap, bSnap, rcSnap, logSnap] = await Promise.all([
        getDocs(query(collection(db, `users/${uid}/farmers`), where('ownerId', '==', uid), limit(100))),
        getDocs(query(collection(db, `users/${uid}/milkEntries`), where('ownerId', '==', uid), limit(100))),
        getDocs(query(collection(db, `users/${uid}/khataEntries`), where('ownerId', '==', uid), limit(100))),
        getDocs(query(collection(db, `users/${uid}/bills`), where('ownerId', '==', uid), limit(100))),
        getDocs(query(collection(db, `users/${uid}/rateCharts`), where('ownerId', '==', uid), limit(50))),
        getDocs(query(collection(db, `users/${uid}/auditLogs`), where('ownerId', '==', uid), limit(50))),
      ]);

      if (!fSnap.empty) {
        setFarmers(
          fSnap.docs.map((docSnap) => {
            const d = docSnap.data();
            return {
              id: docSnap.id,
              code: String(d.code),
              name: String(d.name),
              phone: String(d.phone),
              village: String(d.village),
              milkType: (d.milkType as Farmer['milkType']) || 'Buffalo',
              active: Boolean(d.active),
              upiId: d.upiId ? String(d.upiId) : undefined,
              accountNumber: d.accountNumber ? String(d.accountNumber) : undefined,
              ifscCode: d.ifscCode ? String(d.ifscCode) : undefined,
              openingPayable: 0,
              openingUdhaar: 0,
            };
          })
        );
      }

      if (!mSnap.empty) {
        setMilkEntries(
          mSnap.docs.map((docSnap) => {
            const d = docSnap.data();
            const fullDate = String(d.date);
            return {
              id: docSnap.id,
              farmerId: String(d.farmerId),
              farmerCode: String(d.farmerCode),
              farmerName: String(d.farmerName),
              date: fullDate,
              shortDate: getShortDate(fullDate),
              shift: d.shift === 'Evening' ? 'Evening' : 'Morning',
              milkType: d.milkType === 'Cow' ? 'Cow' : 'Buffalo',
              quantity: Number(d.quantity),
              fat: Number(d.fat),
              snf: Number(d.snf),
              clr: d.clr !== undefined ? Number(d.clr) : undefined,
              rate: Number(d.rate),
              amount: Number(d.amount),
              time: String(d.time),
              synced: Boolean(d.synced),
            };
          })
        );
      }

      if (!kSnap.empty) {
        setKhataEntries(
          kSnap.docs.map((docSnap) => {
            const d = docSnap.data();
            return {
              id: docSnap.id,
              farmerId: String(d.farmerId),
              farmerCode: String(d.farmerCode),
              farmerName: String(d.farmerName),
              date: String(d.date),
              entryType: d.entryType === 'advance' ? 'advance' : 'feed',
              itemName: String(d.itemName),
              quantity: Number(d.quantity),
              ratePerUnit: Number(d.ratePerUnit),
              amount: Number(d.amount),
              notes: d.notes ? String(d.notes) : undefined,
              notifyFarmer: Boolean(d.notifyFarmer),
            };
          })
        );
      }

      if (!bSnap.empty) {
        setBills(
          bSnap.docs.map((docSnap) => {
            const d = docSnap.data();
            return {
              id: docSnap.id,
              farmerId: String(d.farmerId),
              farmerCode: String(d.farmerCode),
              farmerName: String(d.farmerName),
              village: String(d.village),
              cycleId: String(d.cycleId),
              cycleLabel: String(d.cycleLabel),
              totalLitres: Number(d.totalLitres),
              milkAmount: Number(d.milkAmount),
              deductions: Number(d.deductions),
              carryForward: Number(d.carryForward),
              netPayable: Number(d.netPayable),
              paidAmount: Number(d.paidAmount),
              paymentMode: (d.paymentMode as PaymentMode) || 'Cash',
              status: d.status === 'paid' ? 'paid' : 'pending',
            };
          })
        );
      }

      if (!rcSnap.empty) {
        setRateCharts(
          rcSnap.docs.map((docSnap) => {
            const d = docSnap.data();
            return {
              id: docSnap.id,
              milkType: d.milkType === 'Cow' ? 'Cow' : 'Buffalo',
              title: String(d.title),
              format: (d.format as RateChart['format']) || 'FAT + SNF Matrix',
              effectiveFrom: String(d.effectiveFrom),
              dateRangeLabel: String(d.dateRangeLabel),
              fileName: String(d.fileName),
              status: d.status === 'active' ? 'active' : 'archived',
              fatMin: Number(d.fatMin),
              fatMax: Number(d.fatMax),
              snfMin: Number(d.snfMin),
              snfMax: Number(d.snfMax),
              rateMin: Number(d.rateMin),
              rateMax: Number(d.rateMax),
              baseRate: Number(d.baseRate),
              fatFactor: Number(d.fatFactor),
              snfFactor: Number(d.snfFactor),
            };
          })
        );
      }

      if (!logSnap.empty) {
        setAuditLogs(
          logSnap.docs.map((docSnap) => {
            const d = docSnap.data();
            return {
              id: docSnap.id,
              title: String(d.title),
              meta: String(d.meta),
              badge: d.badge === 'Synced' ? 'Synced' : 'Logged',
            };
          })
        );
      }

      setLastSyncedAt('Just now');
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, `users/${uid}`);
    } finally {
      setIsSyncing(false);
    }
  }, []);

  const uid = user?.uid;
  useEffect(() => {
    if (!authReady || !uid) return;
    let cancelled = false;
    Promise.resolve().then(() => {
      if (cancelled) return;
      loadFromFirestore(uid).catch(() => {
        // Handled gracefully
      });
    });
    return () => {
      cancelled = true;
    };
  }, [authReady, uid, loadFromFirestore]);

  const appendAuditLog = useCallback(
    async (title: string, badge: 'Synced' | 'Logged' = 'Synced') => {
      const id = sanitizeId(`log-${Date.now()}`);
      const newLog: AuditLogItem = {
        id,
        title: title.slice(0, 160),
        meta: `${getShortDate(selectedDate)} • ${getCurrentTimeLabel()} • ${center.operatorName}`.slice(0, 160),
        badge,
      };
      setAuditLogs((prev) => [newLog, ...prev].slice(0, 40));

      if (auth?.currentUser?.uid && db) {
        const curUid = auth.currentUser.uid;
        try {
          await ensureCenterDocument(curUid, center);
          await setDoc(doc(db, `users/${curUid}/auditLogs`, id), {
            ownerId: curUid,
            title: newLog.title,
            meta: newLog.meta,
            badge: newLog.badge,
            createdAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, `users/${curUid}/auditLogs/${id}`);
        }
      }
    },
    [selectedDate, center, ensureCenterDocument]
  );

  // Navigation
  const navigate = useCallback(
    (screen: ScreenId, opts?: NavigateOptions) => {
      if (opts?.farmerId) setSelectedFarmerId(opts.farmerId);
      if (opts?.billId) setSelectedBillId(opts.billId);
      if (opts?.editFarmerId !== undefined) setEditingFarmerId(opts.editFarmerId);
      if (opts?.editMilkEntryId !== undefined) setEditingMilkEntryId(opts.editMilkEntryId);
      if (opts?.khataMode) setKhataPresetMode(opts.khataMode);
      if (opts?.rateChartMilkType) setRateChartMilkType(opts.rateChartMilkType);

      setHistory((prev) => (activeScreen !== screen ? [...prev.slice(-12), activeScreen] : prev));
      setActiveScreen(screen);
      if (typeof window !== 'undefined') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    [activeScreen]
  );

  const goBack = useCallback(
    (fallback: ScreenId = 'home') => {
      setHistory((prev) => {
        if (prev.length === 0) {
          setActiveScreen(fallback);
          return prev;
        }
        const nextHistory = [...prev];
        const previousScreen = nextHistory.pop() || fallback;
        setActiveScreen(previousScreen);
        return nextHistory;
      });
      if (typeof window !== 'undefined') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    []
  );

  // Auth & Cloud Sync handlers
  const connectGoogleCloud = useCallback(async () => {
    if (!auth || !db) {
      showToast('Configure NEXT_PUBLIC_FIREBASE_* env vars to enable Cloud Backup');
      return;
    }
    try {
      setIsSyncing(true);
      const cred = await signInWithPopup(auth, googleProvider);
      if (cred.user) {
        await ensureCenterDocument(cred.user.uid, center);
        setLastSyncedAt('Just now');
        showToast(`Cloud sync connected as ${cred.user.email || 'Google Account'}`);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Sign-in cancelled';
      if (!msg.includes('popup-closed-by-user')) {
        showToast('Could not complete Google Sign-In');
      }
    } finally {
      setIsSyncing(false);
    }
  }, [center, ensureCenterDocument, showToast]);

  const disconnectGoogleCloud = useCallback(async () => {
    if (!auth) {
      showToast('Signed out locally');
      return;
    }
    try {
      await signOut(auth);
      showToast('Signed out of Cloud Backup');
    } catch {
      showToast('Signed out locally');
    }
  }, [showToast]);

  const syncNow = useCallback(async () => {
    setIsSyncing(true);
    try {
      if (auth?.currentUser?.uid && db) {
        const curUid = auth.currentUser.uid;
        await ensureCenterDocument(curUid, center);

        // Push any unsynced entries to Firestore
        const unsynced = milkEntries.filter((e) => !e.synced);
        for (const entry of unsynced) {
          const entryId = sanitizeId(entry.id);
          const payload: Record<string, unknown> = {
            ownerId: curUid,
            farmerId: sanitizeId(entry.farmerId),
            farmerCode: entry.farmerCode.slice(0, 16),
            farmerName: entry.farmerName.slice(0, 100),
            date: entry.date.slice(0, 20),
            shift: entry.shift,
            milkType: entry.milkType,
            quantity: Number(entry.quantity),
            fat: Number(entry.fat),
            snf: Number(entry.snf),
            rate: Number(entry.rate),
            amount: Number(entry.amount),
            time: entry.time.slice(0, 20),
            synced: true,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          };
          if (entry.clr !== undefined) payload.clr = Number(entry.clr);
          try {
            await setDoc(doc(db, `users/${curUid}/milkEntries`, entryId), payload);
          } catch (err) {
            handleFirestoreError(err, OperationType.WRITE, `users/${curUid}/milkEntries/${entryId}`);
          }
        }
      }

      setMilkEntries((prev) => prev.map((e) => ({ ...e, synced: true })));
      setLastSyncedAt('Just now');
      await appendAuditLog('All pending shift entries synced to cloud', 'Synced');
      showToast('All entries synced successfully');
    } finally {
      setIsSyncing(false);
    }
  }, [center, milkEntries, ensureCenterDocument, appendAuditLog, showToast]);

  // Domain helpers
  const getFarmerSummary = useCallback(
    (farmerId: string) => {
      const farmer = farmers.find((f) => f.id === farmerId);
      const entryMilk = milkEntries
        .filter((e) => e.farmerId === farmerId)
        .reduce((acc, e) => acc + e.amount, 0);
      const entryKhata = khataEntries
        .filter((k) => k.farmerId === farmerId)
        .reduce((acc, k) => acc + k.amount, 0);

      const milkTotal = Math.round((farmer?.openingPayable ?? 0) + entryMilk);
      const khataTotal = Math.round((farmer?.openingUdhaar ?? 0) + entryKhata);
      const netBalance = milkTotal - khataTotal;
      return { milkTotal, khataTotal, netBalance };
    },
    [farmers, milkEntries, khataEntries]
  );

  const getActiveRateChart = useCallback(
    (milkType: MilkType) =>
      rateCharts.find((c) => c.milkType === milkType && c.status === 'active') ||
      rateCharts.find((c) => c.milkType === milkType),
    [rateCharts]
  );

  // Mutations
  const updateCenterProfile = useCallback(
    async (patch: Partial<DairyCenterProfile>) => {
      const updated: DairyCenterProfile = { ...center, ...patch };
      setCenter(updated);

      if (auth?.currentUser?.uid && db) {
        const curUid = auth.currentUser.uid;
        try {
          await ensureCenterDocument(curUid, updated);
          await updateDoc(doc(db, 'users', curUid), {
            centerName: updated.centerName.slice(0, 120),
            village: updated.village.slice(0, 120),
            centerCode: updated.centerCode.slice(0, 32),
            operatorName: updated.operatorName.slice(0, 100),
            phone: updated.phone.slice(0, 24),
            autoPrint: Boolean(updated.autoPrint),
            language: updated.language === 'hi' ? 'hi' : 'en',
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, `users/${curUid}`);
        }
      }
    },
    [center, ensureCenterDocument]
  );

  const saveFarmer = useCallback(
    async (
      farmerInput: Omit<Farmer, 'id' | 'openingPayable' | 'openingUdhaar'>,
      existingId?: string | null
    ): Promise<Farmer> => {
      const id = existingId ? sanitizeId(existingId) : sanitizeId(`f-${farmerInput.code}-${Date.now()}`);
      const existingFarmer = existingId ? farmers.find((f) => f.id === existingId) : undefined;
      const saved: Farmer = {
        ...farmerInput,
        id,
        code: farmerInput.code.replace(/[^0-9]/g, '').slice(0, 8) || '109',
        name: farmerInput.name.trim().slice(0, 100),
        phone: farmerInput.phone.trim().slice(0, 24),
        village: farmerInput.village.trim().slice(0, 120),
        upiId: farmerInput.upiId?.trim().slice(0, 100) || undefined,
        accountNumber: farmerInput.accountNumber?.trim().slice(0, 32) || undefined,
        ifscCode: farmerInput.ifscCode?.trim().toUpperCase().slice(0, 16) || undefined,
        openingPayable: existingFarmer?.openingPayable ?? 0,
        openingUdhaar: existingFarmer?.openingUdhaar ?? 0,
      };

      setFarmers((prev) => {
        if (existingId) {
          return prev.map((f) => (f.id === existingId ? saved : f));
        }
        return [saved, ...prev];
      });

      if (auth?.currentUser?.uid && db) {
        const curUid = auth.currentUser.uid;
        const path = `users/${curUid}/farmers/${id}`;
        try {
          await ensureCenterDocument(curUid, center);
          const payload: Record<string, unknown> = {
            ownerId: curUid,
            code: saved.code,
            name: saved.name,
            phone: saved.phone,
            village: saved.village,
            milkType: saved.milkType,
            active: saved.active,
            updatedAt: serverTimestamp(),
          };
          if (saved.upiId) payload.upiId = saved.upiId;
          if (saved.accountNumber) payload.accountNumber = saved.accountNumber;
          if (saved.ifscCode) payload.ifscCode = saved.ifscCode;

          if (existingId) {
            const ref = doc(db, `users/${curUid}/farmers`, id);
            const snap = await getDoc(ref);
            if (snap.exists()) {
              delete payload.ownerId;
              await updateDoc(ref, payload);
            } else {
              await setDoc(ref, { ...payload, ownerId: curUid, createdAt: serverTimestamp() });
            }
          } else {
            await setDoc(doc(db, `users/${curUid}/farmers`, id), {
              ...payload,
              createdAt: serverTimestamp(),
            });
          }
        } catch (err) {
          handleFirestoreError(err, existingId ? OperationType.UPDATE : OperationType.CREATE, path);
        }
      }

      await appendAuditLog(
        existingId
          ? `#${saved.code} ${saved.name} Profile Updated`
          : `#${saved.code} ${saved.name} Added to Directory`,
        'Synced'
      );
      showToast(existingId ? `Farmer #${saved.code} updated` : `Farmer #${saved.code} added`);
      return saved;
    },
    [farmers, center, ensureCenterDocument, appendAuditLog, showToast]
  );

  const saveMilkEntry = useCallback(
    async (
      entryInput: Omit<MilkEntry, 'id' | 'time' | 'synced' | 'shortDate'>,
      existingId?: string | null
    ): Promise<MilkEntry> => {
      const id = existingId ? sanitizeId(existingId) : sanitizeId(`m-${Date.now()}`);
      const existing = existingId ? milkEntries.find((m) => m.id === existingId) : undefined;
      const saved: MilkEntry = {
        ...entryInput,
        id,
        shortDate: getShortDate(entryInput.date),
        time: existing?.time || getCurrentTimeLabel(),
        synced: Boolean(auth?.currentUser),
      };

      setMilkEntries((prev) => {
        if (existingId) {
          return prev.map((m) => (m.id === existingId ? saved : m));
        }
        return [saved, ...prev];
      });

      if (auth?.currentUser?.uid && db) {
        const curUid = auth.currentUser.uid;
        const path = `users/${curUid}/milkEntries/${id}`;
        try {
          await ensureCenterDocument(curUid, center);
          const ref = doc(db, `users/${curUid}/milkEntries`, id);
          const snap = existingId ? await getDoc(ref) : null;
          if (snap?.exists()) {
            const updatePayload: Record<string, unknown> = {
              milkType: saved.milkType,
              quantity: Number(saved.quantity),
              fat: Number(saved.fat),
              snf: Number(saved.snf),
              rate: Number(saved.rate),
              amount: Number(saved.amount),
              synced: true,
              updatedAt: serverTimestamp(),
            };
            if (saved.clr !== undefined) updatePayload.clr = Number(saved.clr);
            await updateDoc(ref, updatePayload);
          } else {
            const createPayload: Record<string, unknown> = {
              ownerId: curUid,
              farmerId: sanitizeId(saved.farmerId),
              farmerCode: saved.farmerCode.slice(0, 16),
              farmerName: saved.farmerName.slice(0, 100),
              date: saved.date.slice(0, 20),
              shift: saved.shift,
              milkType: saved.milkType,
              quantity: Number(saved.quantity),
              fat: Number(saved.fat),
              snf: Number(saved.snf),
              rate: Number(saved.rate),
              amount: Number(saved.amount),
              time: saved.time.slice(0, 20),
              synced: true,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            };
            if (saved.clr !== undefined) createPayload.clr = Number(saved.clr);
            await setDoc(ref, createPayload);
          }
          saved.synced = true;
        } catch (err) {
          handleFirestoreError(err, existingId ? OperationType.UPDATE : OperationType.CREATE, path);
        }
      }

      await appendAuditLog(
        `#${saved.farmerCode} Milk Entry ${existingId ? 'Updated' : 'Saved'} (${saved.quantity.toFixed(1)} L)`,
        saved.synced ? 'Synced' : 'Logged'
      );
      showToast(`Saved ${saved.quantity.toFixed(1)} L for #${saved.farmerCode} ${saved.farmerName}`);
      return saved;
    },
    [milkEntries, center, ensureCenterDocument, appendAuditLog, showToast]
  );

  const saveKhataEntry = useCallback(
    async (entryInput: Omit<KhataEntry, 'id'>): Promise<KhataEntry> => {
      const id = sanitizeId(`k-${Date.now()}`);
      const saved: KhataEntry = {
        ...entryInput,
        id,
        itemName: entryInput.itemName.trim().slice(0, 120),
        notes: entryInput.notes?.trim().slice(0, 240) || undefined,
      };
      setKhataEntries((prev) => [saved, ...prev]);

      // Update any pending bill deductions for this farmer in current cycle
      setBills((prev) =>
        prev.map((b) => {
          if (b.farmerId === saved.farmerId && b.cycleId === selectedCycleId && b.status === 'pending') {
            const nextDed = b.deductions + saved.amount;
            return {
              ...b,
              deductions: nextDed,
              netPayable: b.milkAmount - nextDed + b.carryForward,
            };
          }
          return b;
        })
      );

      if (auth?.currentUser?.uid && db) {
        const curUid = auth.currentUser.uid;
        const path = `users/${curUid}/khataEntries/${id}`;
        try {
          await ensureCenterDocument(curUid, center);
          const payload: Record<string, unknown> = {
            ownerId: curUid,
            farmerId: sanitizeId(saved.farmerId),
            farmerCode: saved.farmerCode.slice(0, 16),
            farmerName: saved.farmerName.slice(0, 100),
            date: saved.date.slice(0, 24),
            entryType: saved.entryType,
            itemName: saved.itemName,
            quantity: Number(saved.quantity),
            ratePerUnit: Number(saved.ratePerUnit),
            amount: Number(saved.amount),
            notifyFarmer: Boolean(saved.notifyFarmer),
            createdAt: serverTimestamp(),
          };
          if (saved.notes) payload.notes = saved.notes;
          await setDoc(doc(db, `users/${curUid}/khataEntries`, id), payload);
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, path);
        }
      }

      await appendAuditLog(
        `#${saved.farmerCode} ${saved.entryType === 'feed' ? 'Pashu Aahar' : 'Cash Advance'} ₹${saved.amount.toLocaleString('en-IN')}`,
        'Synced'
      );
      showToast(`Khata updated for #${saved.farmerCode} ${saved.farmerName}`);
      return saved;
    },
    [selectedCycleId, center, ensureCenterDocument, appendAuditLog, showToast]
  );

  const settleBill = useCallback(
    async (billId: string, paidAmount: number, paymentMode: PaymentMode) => {
      const target = bills.find((b) => b.id === billId);
      if (!target) return;

      const updated: FarmerBill = {
        ...target,
        paidAmount,
        paymentMode,
        status: 'paid',
      };
      setBills((prev) => prev.map((b) => (b.id === billId ? updated : b)));

      if (auth?.currentUser?.uid && db) {
        const curUid = auth.currentUser.uid;
        const safeBillId = sanitizeId(billId);
        const path = `users/${curUid}/bills/${safeBillId}`;
        try {
          await ensureCenterDocument(curUid, center);
          const ref = doc(db, `users/${curUid}/bills`, safeBillId);
          const snap = await getDoc(ref);
          if (snap.exists()) {
            await updateDoc(ref, {
              paidAmount: Number(paidAmount),
              paymentMode,
              status: 'paid',
              updatedAt: serverTimestamp(),
            });
          } else {
            await setDoc(ref, {
              ownerId: curUid,
              farmerId: sanitizeId(updated.farmerId),
              farmerCode: updated.farmerCode.slice(0, 16),
              farmerName: updated.farmerName.slice(0, 100),
              village: updated.village.slice(0, 120),
              cycleId: updated.cycleId.slice(0, 40),
              cycleLabel: updated.cycleLabel.slice(0, 80),
              totalLitres: Number(updated.totalLitres),
              milkAmount: Number(updated.milkAmount),
              deductions: Number(updated.deductions),
              carryForward: Number(updated.carryForward),
              netPayable: Number(updated.netPayable),
              paidAmount: Number(updated.paidAmount),
              paymentMode: updated.paymentMode,
              status: 'paid',
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          }
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, path);
        }
      }

      await appendAuditLog(
        `#${target.farmerCode} ${target.farmerName} Bill Paid (₹${paidAmount.toLocaleString('en-IN')} via ${paymentMode})`,
        'Synced'
      );
      showToast(`Bill #${target.farmerCode} marked as Paid (${paymentMode})`);
    },
    [bills, center, ensureCenterDocument, appendAuditLog, showToast]
  );

  const generateCycleBills = useCallback(
    async (cycleId: string) => {
      const cycleObj = BILLING_CYCLES.find((c) => c.id === cycleId) || BILLING_CYCLES[0];
      const existingFarmerIds = new Set(
        bills.filter((b) => b.cycleId === cycleId).map((b) => b.farmerId)
      );

      const newBills: FarmerBill[] = [];
      for (const f of farmers) {
        if (!f.active || existingFarmerIds.has(f.id)) continue;
        const farmerEntries = milkEntries.filter((m) => m.farmerId === f.id);
        const totalLitres =
          Math.round(
            (farmerEntries.reduce((s, e) => s + e.quantity, 0) + 18.5) * 10
          ) / 10;
        const milkAmount = Math.round(
          farmerEntries.reduce((s, e) => s + e.amount, 0) + (f.openingPayable || 980)
        );
        const deductions = Math.round(
          khataEntries
            .filter((k) => k.farmerId === f.id)
            .reduce((s, k) => s + k.amount, 0) + (f.openingUdhaar || 0)
        );
        newBills.push({
          id: sanitizeId(`bill-${f.code}-${cycleId}`),
          farmerId: f.id,
          farmerCode: f.code,
          farmerName: f.name,
          village: f.village,
          cycleId,
          cycleLabel: cycleObj.shortLabel,
          totalLitres,
          milkAmount,
          deductions,
          carryForward: 0,
          netPayable: Math.max(0, milkAmount - deductions),
          paidAmount: 0,
          paymentMode: 'Cash',
          status: 'pending',
        });
      }

      if (newBills.length === 0) {
        showToast('All active farmer bills are already up to date for this cycle');
        return;
      }

      setBills((prev) => [...newBills, ...prev]);
      await appendAuditLog(
        `Generated ${newBills.length} farmer bills for ${cycleObj.shortLabel}`,
        'Logged'
      );
      showToast(`Generated ${newBills.length} new bills for ${cycleObj.shortLabel}`);
    },
    [bills, farmers, milkEntries, khataEntries, appendAuditLog, showToast]
  );

  const activateNewRateChart = useCallback(
    async (chartInput: Omit<RateChart, 'id' | 'status'>): Promise<RateChart> => {
      const id = sanitizeId(`rc-${chartInput.milkType.toLowerCase()}-${Date.now()}`);
      const newChart: RateChart = {
        ...chartInput,
        id,
        status: 'active',
      };

      setRateCharts((prev) => [
        newChart,
        ...prev.map((c) =>
          c.milkType === chartInput.milkType && c.status === 'active'
            ? { ...c, status: 'archived' as const, dateRangeLabel: `${c.effectiveFrom} • Archived` }
            : c
        ),
      ]);

      if (auth?.currentUser?.uid && db) {
        const curUid = auth.currentUser.uid;
        try {
          await ensureCenterDocument(curUid, center);
          await setDoc(doc(db, `users/${curUid}/rateCharts`, id), {
            ownerId: curUid,
            milkType: newChart.milkType,
            title: newChart.title.slice(0, 120),
            format: newChart.format.slice(0, 64),
            effectiveFrom: newChart.effectiveFrom.slice(0, 40),
            dateRangeLabel: newChart.dateRangeLabel.slice(0, 80),
            fileName: newChart.fileName.slice(0, 120),
            status: 'active',
            fatMin: newChart.fatMin,
            fatMax: newChart.fatMax,
            snfMin: newChart.snfMin,
            snfMax: newChart.snfMax,
            rateMin: newChart.rateMin,
            rateMax: newChart.rateMax,
            baseRate: newChart.baseRate,
            fatFactor: newChart.fatFactor,
            snfFactor: newChart.snfFactor,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, `users/${curUid}/rateCharts/${id}`);
        }
      }

      await appendAuditLog(`${newChart.milkType} Rate Chart Activated (${newChart.fileName})`, 'Logged');
      showToast(`${newChart.milkType} rate chart activated`);
      return newChart;
    },
    [center, ensureCenterDocument, appendAuditLog, showToast]
  );

  const activateExistingRateChart = useCallback(
    async (chartId: string) => {
      const target = rateCharts.find((c) => c.id === chartId);
      if (!target) return;
      setRateCharts((prev) =>
        prev.map((c) => {
          if (c.milkType !== target.milkType) return c;
          if (c.id === chartId) {
            return {
              ...c,
              status: 'active',
              dateRangeLabel: `Effective From: ${c.effectiveFrom} • 45 FAT × 16 SNF Grid`,
            };
          }
          return { ...c, status: 'archived', dateRangeLabel: `${c.effectiveFrom} • Archived` };
        })
      );
      await appendAuditLog(`Restored ${target.milkType} Rate Chart (${target.effectiveFrom})`, 'Logged');
      showToast(`${target.milkType} rate chart set as active`);
    },
    [rateCharts, appendAuditLog, showToast]
  );

  const t = useCallback(
    (key: string) => {
      const dict = TRANSLATIONS[center.language] || TRANSLATIONS.en;
      return dict[key] || TRANSLATIONS.en[key] || key;
    },
    [center.language]
  );

  const value = useMemo<DairyContextValue>(
    () => ({
      activeScreen,
      navigate,
      goBack,
      selectedFarmerId,
      selectedBillId,
      editingFarmerId,
      editingMilkEntryId,
      khataPresetMode,
      rateChartMilkType,
      selectedShift,
      setSelectedShift,
      selectedDate,
      setSelectedDate,
      selectedCycleId,
      setSelectedCycleId,
      center,
      farmers,
      milkEntries,
      khataEntries,
      bills,
      rateCharts,
      auditLogs,
      lastSyncedAt,
      printerConnected,
      setPrinterConnected,
      user,
      authReady,
      isSyncing,
      connectGoogleCloud,
      disconnectGoogleCloud,
      syncNow,
      getFarmerSummary,
      getActiveRateChart,
      updateCenterProfile,
      saveFarmer,
      saveMilkEntry,
      saveKhataEntry,
      settleBill,
      generateCycleBills,
      activateNewRateChart,
      activateExistingRateChart,
      printSlip,
      openPrintSlip: setPrintSlip,
      closePrintSlip: () => setPrintSlip(null),
      toast,
      showToast,
      t,
    }),
    [
      activeScreen,
      navigate,
      goBack,
      selectedFarmerId,
      selectedBillId,
      editingFarmerId,
      editingMilkEntryId,
      khataPresetMode,
      rateChartMilkType,
      selectedShift,
      selectedDate,
      selectedCycleId,
      center,
      farmers,
      milkEntries,
      khataEntries,
      bills,
      rateCharts,
      auditLogs,
      lastSyncedAt,
      printerConnected,
      user,
      authReady,
      isSyncing,
      connectGoogleCloud,
      disconnectGoogleCloud,
      syncNow,
      getFarmerSummary,
      getActiveRateChart,
      updateCenterProfile,
      saveFarmer,
      saveMilkEntry,
      saveKhataEntry,
      settleBill,
      generateCycleBills,
      activateNewRateChart,
      activateExistingRateChart,
      printSlip,
      toast,
      showToast,
      t,
    ]
  );

  return <DairyContext.Provider value={value}>{children}</DairyContext.Provider>;
}

export function useDairy() {
  const ctx = useContext(DairyContext);
  if (!ctx) {
    throw new Error('useDairy must be used within a DairyProvider');
  }
  return ctx;
}
