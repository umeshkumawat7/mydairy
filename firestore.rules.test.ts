/**
 * Security Rules Verification Suite for DairyFlow ("Dirty Dozen" TDD)
 * Designed to verify PERMISSION_DENIED on all 12 adversarial payloads.
 */
export interface DirtyDozenCase {
  id: number;
  name: string;
  path: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  actorUid: string;
  emailVerified: boolean;
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED';
}

export const dirtyDozenCases: DirtyDozenCase[] = [
  {
    id: 1,
    name: 'Cross-Tenant Farmer Read',
    path: '/users/ownerA/farmers/f104',
    operation: 'get',
    actorUid: 'ownerB',
    emailVerified: true,
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Identity Spoofing on Farmer Create',
    path: '/users/ownerA/farmers/f109',
    operation: 'create',
    actorUid: 'ownerA',
    emailVerified: true,
    payload: { ownerId: 'ownerB', code: '109', name: 'Spoof', phone: '+919800000000', village: 'Behpur', milkType: 'Buffalo', active: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Shadow Field Injection (isAdmin)',
    path: '/users/ownerA/farmers/f109',
    operation: 'create',
    actorUid: 'ownerA',
    emailVerified: true,
    payload: { ownerId: 'ownerA', code: '109', name: 'Test', phone: '+919800000000', village: 'Behpur', milkType: 'Buffalo', active: true, isAdmin: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Unverified Email Write',
    path: '/users/ownerA/farmers/f109',
    operation: 'create',
    actorUid: 'ownerA',
    emailVerified: false,
    payload: { ownerId: 'ownerA', code: '109', name: 'Test', phone: '+919800000000', village: 'Behpur', milkType: 'Buffalo', active: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'ID Poisoning (>128 chars or bad chars)',
    path: '/users/ownerA/farmers/bad$id!@#',
    operation: 'create',
    actorUid: 'ownerA',
    emailVerified: true,
    payload: { ownerId: 'ownerA', code: '109', name: 'Test' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'String Size Exhaustion (500-char name)',
    path: '/users/ownerA/farmers/f109',
    operation: 'create',
    actorUid: 'ownerA',
    emailVerified: true,
    payload: { ownerId: 'ownerA', code: '109', name: 'A'.repeat(500), phone: '+919800000000', village: 'Behpur', milkType: 'Buffalo', active: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'Invalid Shift Enum Value',
    path: '/users/ownerA/milkEntries/m1',
    operation: 'create',
    actorUid: 'ownerA',
    emailVerified: true,
    payload: { ownerId: 'ownerA', shift: 'Midnight', milkType: 'Buffalo', quantity: 5.5 },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Negative Quantity Injection',
    path: '/users/ownerA/milkEntries/m1',
    operation: 'create',
    actorUid: 'ownerA',
    emailVerified: true,
    payload: { ownerId: 'ownerA', shift: 'Morning', milkType: 'Buffalo', quantity: -5.5 },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Client Timestamp Forgery',
    path: '/users/ownerA/milkEntries/m1',
    operation: 'create',
    actorUid: 'ownerA',
    emailVerified: true,
    payload: { ownerId: 'ownerA', createdAt: '2020-01-01T00:00:00Z' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Immutable ownerId Mutation on Update',
    path: '/users/ownerA/farmers/f104',
    operation: 'update',
    actorUid: 'ownerA',
    emailVerified: true,
    payload: { ownerId: 'ownerB' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Terminal Bill Mutation (status already paid)',
    path: '/users/ownerA/bills/b112',
    operation: 'update',
    actorUid: 'ownerA',
    emailVerified: true,
    payload: { status: 'pending', paidAmount: 0 },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Audit Log Tampering',
    path: '/users/ownerA/auditLogs/log1',
    operation: 'delete',
    actorUid: 'ownerA',
    emailVerified: true,
    expected: 'PERMISSION_DENIED',
  },
];
