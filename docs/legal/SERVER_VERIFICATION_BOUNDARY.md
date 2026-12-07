# SERVER VERIFICATION BOUNDARY — § 91(4) 30-day deadline

Status: **BLOCKED — architectural boundary documented, deadline unavailable by design.**

## Invariant
Client-controlled data (form, localStorage, sessionStorage, URL, JSON import/export,
React/Angular signals) can **never** establish `SERVER_VERIFIED` evidence provenance.
Implemented by:
- `resolveEvidenceProvenance()` (`legal-data.ts`) — maps every client value to
  `USER_PROVIDED` / `IMPORTED_UNVERIFIED`; `SERVER_VERIFIED` is unreachable from client input.
- `sanitizeEvidenceSourceStatus()` — client `document_verified` → `user_declared`.
- `sanitizeImportedJson()` — size cap (512 kB), strict parse, `__proto__`/`constructor`/`prototype`
  stripping; applied in both `loadFromStorage()` and `importCaseJson()` (`case-state.ts`).
- § 91(4) gate (`case-state.ts:783-790`) additionally requires
  `sanitizeEvidenceSourceStatus(...) === 'document_verified'`, which is unattainable client-side
  → `examDate` is always `null`; UI shows NEEDS_MORE_INFORMATION instead of a deadline.

## Required future server-authoritative flow (NOT implemented — no trusted mechanism exists)
1. Legally relevant event identified (authority decision ordering the examination).
2. Document submitted to a server-side verification endpoint (authenticated, rate-limited).
3. Server validates document identity, integrity (hash), issuer, and binds the immutable
   verification event (id + timestamp) to the specific case and document.
4. Verification event persisted server-side; replay/cross-case reuse rejected.
5. Deadline calculated only from the server-persisted delivery timestamp.
6. Every state transition audit-logged; invalidation/expiry handled fail-closed.

Until such a mechanism exists, the 30-day deadline remains **permanently null** and the
calculator never presents it. This is intentional fail-closed behavior, not a bug.
