# DairyFlow Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. **Owner Isolation & PII Protection**: Every collection (`farmers`, `milkEntries`, `khataEntries`, `bills`, `rateCharts`, `auditLogs`) is nested under `/users/{userId}` and strictly accessible only when `request.auth.uid == userId` and `request.auth.token.email_verified == true`. No cross-tenant reads or writes are permitted.
2. **Master Gate Enforcement**: Every subcollection write verifies that the parent `/users/{userId}` document exists.
3. **Immutable Identity & Timestamps**: `ownerId` and `createdAt` cannot be modified after creation. `createdAt == request.time` on create; `updatedAt == request.time` on update.
4. **Terminal State Locking**: Once a `Bill` reaches `status == 'paid'`, it is locked against further edits.
5. **Immutable Ledger Records**: `khataEntries` and `auditLogs` are append-only (no client updates).
6. **Strict Schema & Bounds**: Every string field enforces `.size()` limits, enums are explicitly checked, numeric fields are bounded against negative/absurd values, and shadow fields are rejected via `hasAll` + `hasOnly` on create and `affectedKeys().hasOnly(...)` on update.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Cross-Tenant Read**: User B attempts `get` on `/users/userA/farmers/f104` -> `PERMISSION_DENIED`.
2. **Identity Spoofing on Create**: User A creates a farmer under `/users/userA/farmers/f109` with `ownerId: "userB"` -> `PERMISSION_DENIED`.
3. **Shadow Field Injection**: User A creates a farmer with extra field `isAdmin: true` -> `PERMISSION_DENIED`.
4. **Unverified Email Write**: Authenticated user with `email_verified: false` attempts write -> `PERMISSION_DENIED`.
5. **ID Poisoning**: Document ID containing invalid characters or > 128 chars -> `PERMISSION_DENIED`.
6. **String Size Exhaustion**: Farmer `name` with 500 characters (> 100 max) -> `PERMISSION_DENIED`.
7. **Invalid Enum Value**: MilkEntry with `shift: "Midnight"` -> `PERMISSION_DENIED`.
8. **Negative Quantity Injection**: MilkEntry with `quantity: -5.5` -> `PERMISSION_DENIED`.
9. **Client Timestamp Forgery**: MilkEntry create with backdated `createdAt` != `request.time` -> `PERMISSION_DENIED`.
10. **Immutable Field Mutation**: Farmer update attempting to alter `createdAt` or `ownerId` -> `PERMISSION_DENIED`.
11. **Terminal Bill Mutation**: Attempt to update a `Bill` whose existing `status == 'paid'` -> `PERMISSION_DENIED`.
12. **Audit Log Tampering**: Attempt to update or delete an `AuditLog` document -> `PERMISSION_DENIED`.
