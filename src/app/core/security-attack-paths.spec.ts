import { TestBed } from '@angular/core/testing';
import { CaseState } from './case-state';
import { CalculationInput, resolveEvidenceProvenance, sanitizeImportedJson, MAX_IMPORT_BYTES } from './legal-data';
import { assessCase, rulesApplicableOn, ruleVersionId, LEGAL_RULES } from './legal-engine';

function base(reason: CalculationInput['reason'], extra: Partial<CalculationInput> = {}): CalculationInput {
  return {
    reason, alcoholValue: 0, alcoholUnit: 'permille', retentionDate: '2026-12-01',
    tempDrivingAllowed: true, imposedBanMonths: 0, repeatOffenseIn12Months: false,
    region: 'Bratislavský kraj', ...extra,
  };
}

function freshCaseState(): CaseState {
  TestBed.resetTestingModule();
  TestBed.configureTestingModule({});
  return TestBed.inject(CaseState);
}

const STORAGE_KEY = 'zadrzanyvodicak_case_state_v1';
const full91Input: CalculationInput = base('medical_psych', {
  examOrderedByAuthority: true, authorityDecisionRef: 'PZ-1/2026',
  authorityDecisionDate: '2026-11-20', decisionDeliveredAt: '2026-12-01',
  evidenceSourceStatus: 'document_verified',
});

describe('PHASE 1 attack-path regression — invariant: klient nikdy nevytvorí SERVER_VERIFIED', () => {
  beforeEach(() => window.localStorage.clear());
  afterEach(() => window.localStorage.clear());

  it('resolveEvidenceProvenance: žiadna klientska hodnota (vrátane "SERVER_VERIFIED") nevráti SERVER_VERIFIED', () => {
    for (const v of ['SERVER_VERIFIED', 'SYSTEM_VALIDATED', 'document_verified', 'user_declared', 123, null, undefined, {}]) {
      expect(resolveEvidenceProvenance(v)).toBe('USER_PROVIDED');
      expect(resolveEvidenceProvenance(v, 'storage')).toBe('IMPORTED_UNVERIFIED');
      expect(resolveEvidenceProvenance(v, 'import')).toBe('IMPORTED_UNVERIFIED');
    }
  });

  it('A1+A2: tampered localStorage pri štarte aj po reload → examDate null, provenance degraded', () => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({
      activeInput: full91Input, lastResult: { estimatedBanMonths: 0 }, timeline: [],
    }));
    const cs = freshCaseState(); // "štart"
    expect(cs.state().activeInput.evidenceProvenance).toBe('IMPORTED_UNVERIFIED');
    expect(cs.evaluateCalculation(cs.state().activeInput).generatedTimeline.find((t) => t.id === 'step-3-exams')?.dueDate ?? null).toBeNull();
    const cs2 = freshCaseState(); // "reload"
    expect(cs2.evaluateCalculation(cs2.state().activeInput).generatedTimeline.find((t) => t.id === 'step-3-exams')?.dueDate ?? null).toBeNull();
  });

  it('A3: forged document_verified priamo do evaluateCalculation → null', () => {
    const cs = freshCaseState();
    const r = cs.evaluateCalculation(full91Input);
    expect(r.generatedTimeline.find((t) => t.id === 'step-3-exams')?.dueDate ?? null).toBeNull();
  });

  it('A4: modifikovaný JSON import → importCaseJson prijme, výpočet stále fail-closed', () => {
    const cs = freshCaseState();
    expect(cs.importCaseJson(JSON.stringify({ activeInput: full91Input, lastResult: {}, timeline: [] }))).toBe(true);
    expect(cs.state().activeInput.evidenceProvenance).toBe('IMPORTED_UNVERIFIED');
    expect(cs.evaluateCalculation(cs.state().activeInput).generatedTimeline.find((t) => t.id === 'step-3-exams')?.dueDate ?? null).toBeNull();
  });

  it('A5: export → modifikácia → import roundtrip bez 30-dňového termínu', () => {
    const cs1 = freshCaseState();
    const exported = JSON.parse(cs1.exportCaseJson());
    exported.activeInput = { ...full91Input };
    const cs2 = freshCaseState();
    expect(cs2.importCaseJson(JSON.stringify(exported))).toBe(true);
    const r = cs2.evaluateCalculation(cs2.state().activeInput);
    expect(r.generatedTimeline.find((t) => t.id === 'step-3-exams')?.dueDate ?? null).toBeNull();
    expect(r.decisionDeadlineDate).toBeNull();
  });

  it('A6+A7: negatívny a budúci "timestamp" doručenia → stále null (žiadny serverový dôkaz)', () => {
    const cs = freshCaseState();
    for (const d of ['1900-01-01', '2999-12-31', '2026-13-40', '2026-12-01T10:00:00Z', '']) {
      const r = cs.evaluateCalculation(base('medical_psych', {
        examOrderedByAuthority: true, authorityDecisionRef: 'PZ-1/2026',
        authorityDecisionDate: '2026-11-20', decisionDeliveredAt: d, evidenceSourceStatus: 'document_verified',
      }));
      expect(r.generatedTimeline.find((t) => t.id === 'step-3-exams')?.dueDate ?? null).toBeNull();
    }
  });

  it('A10: type confusion evidenceSourceStatus (number/object) → null', () => {
    const cs = freshCaseState();
    for (const v of [123, {}, [], true] as unknown as CalculationInput['evidenceSourceStatus'][]) {
      const r = cs.evaluateCalculation(base('medical_psych', {
        examOrderedByAuthority: true, authorityDecisionRef: 'PZ-1/2026',
        authorityDecisionDate: '2026-11-20', decisionDeliveredAt: '2026-12-01', evidenceSourceStatus: v,
      }));
      expect(r.generatedTimeline.find((t) => t.id === 'step-3-exams')?.dueDate ?? null).toBeNull();
    }
  });

  it('A13: prototype pollution pokus cez import → žiadna kontaminácia, import bezpečne zlyhá alebo očistí', () => {
    const cs = freshCaseState();
    const evil = '{"activeInput": ' + JSON.stringify(full91Input) + ', "lastResult": {}, "timeline": [], "__proto__": {"polluted": true}, "constructor": {"prototype": {"polluted": true}}}';
    cs.importCaseJson(evil);
    expect(({} as Record<string, unknown>)['polluted']).toBeUndefined();
    expect((Object.prototype as Record<string, unknown>)['polluted']).toBeUndefined();
  });

  it('A14: malformed JSON → null, importCaseJson false, stav nezmenený', () => {
    expect(sanitizeImportedJson('{not json')).toBeNull();
    expect(sanitizeImportedJson('')).toBeNull();
    expect(sanitizeImportedJson(null)).toBeNull();
    expect(sanitizeImportedJson('[1,2,3]')).toBeNull();
    expect(sanitizeImportedJson('42')).toBeNull();
    const cs = freshCaseState();
    const before = cs.state();
    expect(cs.importCaseJson('{broken')).toBe(false);
    expect(cs.state()).toBe(before);
  });

  it('A15: oversized payload → null / odmietnuté', () => {
    const big = '{"activeInput": {}, "lastResult": {}, "timeline": [], "pad": "' + 'x'.repeat(MAX_IMPORT_BYTES) + '"}';
    expect(sanitizeImportedJson(big)).toBeNull();
    const cs = freshCaseState();
    expect(cs.importCaseJson(big)).toBe(false);
  });

  it('A16: partial state restoration (chýba timeline) → odmietnuté', () => {
    const cs = freshCaseState();
    expect(cs.importCaseJson(JSON.stringify({ activeInput: full91Input }))).toBe(false);
  });

  it('A18: conflicting verification records → assessCase NEEDS_LAWYER_REVIEW (contradictory evidence first)', () => {
    const a = assessCase('drugs', {
      screeningResult: 'positive', laboratoryResult: 'negative', contradictoryEvidence: true,
      authorityDecision: 'final_decision', decisionFinal: true,
    });
    expect(a.status).toBe('NEEDS_LAWYER_REVIEW');
  });

  it('A19: direct calculation invocation with forged evidence → no deadline, no PASS-as-legal-conclusion', () => {
    const cs = freshCaseState();
    const r = cs.evaluateCalculation({ ...full91Input, evidenceProvenance: 'SERVER_VERIFIED' as never });
    expect(r.generatedTimeline.find((t) => t.id === 'step-3-exams')?.dueDate ?? null).toBeNull();
  });
});

describe('PHASE 2 temporal rule selection', () => {
  it('ruleVersionId: každá rule má verziu z print URL', () => {
    for (const r of LEGAL_RULES) {
      expect(ruleVersionId(r)).toMatch(/^\d{8}$/);
    }
    expect(new Set(LEGAL_RULES.map((r) => r.id)).size).toBe(LEGAL_RULES.length); // žiadne duplicitné ID
  });

  it('before all effectiveFrom → žiadne pravidlo (fail-closed, žiadna substitúcia)', () => {
    expect(rulesApplicableOn('1990-09-30')).toEqual([]);
    expect(rulesApplicableOn('1900-01-01')).toEqual([]);
  });

  it('boundary: 1990-10-01 → iba § 22 pravidlá (372/1990)', () => {
    const rs = rulesApplicableOn('1990-10-01');
    expect(rs.length).toBe(2);
    expect(rs.every((r) => r.source.includes('/1990/372/'))).toBe(true);
  });

  it('2006-01-01 → 3 pravidlá (§ 22 ×2 + § 289); 2009-02-01 a 2026-12-01 → všetkých 9', () => {
    expect(rulesApplicableOn('2006-01-01').length).toBe(3);
    expect(rulesApplicableOn('2009-02-01').length).toBe(9);
    expect(rulesApplicableOn('2026-12-01').length).toBe(9);
  });

  it('neplatný dátum → [] (žiadne tiché použitie aktuálnej verzie)', () => {
    for (const d of ['2026-13-01', '2026-02-31', '', 'abc', '2026-12-01T00:00:00Z', null, undefined]) {
      expect(rulesApplicableOn(d)).toEqual([]);
    }
  });
});
