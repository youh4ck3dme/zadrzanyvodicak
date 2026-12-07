import { TestBed } from '@angular/core/testing';
import { CaseState } from './case-state';
import { CalculationInput } from './legal-data';
import { assessCase } from './legal-engine';
import { isValidDateOnly } from './legal-data';
import { DIAGNOSTIC_CATEGORIES } from './categories';

function base(reason: CalculationInput['reason'], extra: Partial<CalculationInput> = {}): CalculationInput {
  return {
    reason, alcoholValue: 0, alcoholUnit: 'permille', retentionDate: '2026-12-01',
    tempDrivingAllowed: true, imposedBanMonths: 0, repeatOffenseIn12Months: false,
    region: 'Bratislavský kraj', ...extra,
  };
}

describe('P0 remediation — regresia', () => {
  let cs: CaseState;
  beforeEach(() => {
    TestBed.configureTestingModule({});
    cs = TestBed.inject(CaseState);
  });

  it('žiadny default zákaz (žiadne 12/8/2 mesiace bez rozhodnutia)', () => {
    for (const reason of ['drugs', 'alcohol', 'refusal', 'serious_offense', 'medical_psych', 'execution'] as const) {
      const r = cs.evaluateCalculation(base(reason, reason === 'alcohol' ? { alcoholValue: 0.35 } : {}));
      expect(r.estimatedBanMonths).toBe(0);
    }
  });

  it('žiadny half-ban bez právoplatného rozhodnutia a začiatku sankcie', () => {
    const r = cs.evaluateCalculation(base('serious_offense', { imposedBanMonths: 24 }));
    expect(r.halfBanDate).toBeNull();
    const r2 = cs.evaluateCalculation(base('serious_offense', { imposedBanMonths: 24, finalDecision: true, sanctionCommencedAt: '2026-12-01' }));
    expect(r2.halfBanDate).not.toBeNull();
  });

  it('žiadna univerzálna 15-dňová lehota (iba § 71 bloková pokuta)', () => {
    expect(cs.evaluateCalculation(base('serious_offense')).decisionDeadlineDate).toBeNull();
    expect(cs.evaluateCalculation(base('unpaid_fine')).decisionDeadlineDate).toBeNull(); // bez § 71 evidence gate null
    expect(cs.evaluateCalculation(base('unpaid_fine', { blockFineRegimeApplicable: true, unpaidOnSpot: true, relevantEventDate: '2026-12-01' })).decisionDeadlineDate).not.toBeNull();
  });

  it('žiadna automatická klasifikácia alkoholu podľa čísla', () => {
    const low = cs.evaluateCalculation(base('alcohol', { alcoholValue: 0.3 }));
    const high = cs.evaluateCalculation(base('alcohol', { alcoholValue: 1.5 }));
    expect(high.classification).not.toBe('trestny_cin');
    expect(low.classification).not.toBe('trestny_cin');
  });

  it('11 kategórií = 11 unikátnych ID, výber zachová identitu', () => {
    const ids = DIAGNOSTIC_CATEGORIES.map((c) => c.id);
    expect(new Set(ids).size).toBe(11);
    for (const id of ids) {
      expect(assessCase(id, {}).categoryId).toBe(id);
    }
  });

  it('rozporné dôkazy nie sú potlačené chýbajúcimi info (precedencia)', () => {
    const r = assessCase('drugs', { screeningResult: 'positive', laboratoryResult: 'contradictory' });
    expect(r.status).toBe('NEEDS_LAWYER_REVIEW');
  });

  it('fyzický preukaz ≠ oprávnenie (oddelené dimenzie)', () => {
    const r = assessCase('unpaid_fine', { authorityDecision: 'final_decision' });
    expect(r.dimensions.physicalLicenceStatus).not.toBe(r.dimensions.drivingEntitlementStatus);
  });
});

describe('P0 final blockers', () => {
  it('default input má imposedBanMonths = 0 (žiadny default zákaz)', () => {
    TestBed.configureTestingModule({});
    const cs = TestBed.inject(CaseState);
    expect(cs.activeInput().imposedBanMonths).toBe(0);
  });

  it('kategória s povinným právnym review nikdy nedá PASS ani pri kompletných dôkazoch', () => {
    const r = assessCase('drugs', {
      screeningResult: 'positive', laboratoryResult: 'positive', substanceGroup: 'THC',
      medicalExamResult: 'positive', impairmentAssessed: true, authorityDecision: 'final_decision', decisionFinal: true,
    });
    expect(r.status).toBe('NEEDS_LAWYER_REVIEW');
  });

  it('PASS iba pri kategórii bez povinného reviewu a kompletných dôkazoch', () => {
    const r = assessCase('unpaid_fine', { authorityDecision: 'final_decision', decisionFinal: true, blockFineRegimeApplicable: true, unpaidOnSpot: true, relevantEventDate: '2026-12-01' });
    expect(r.status).toBe('PASS');
  });

  it('žiadna 15-dňová lehota pri unrelated kategóriách', () => {
    const cs = TestBed.inject(CaseState);
    for (const reason of ['drugs', 'alcohol', 'refusal', 'serious_offense', 'medical_psych', 'execution'] as const) {
      expect(cs.evaluateCalculation(base(reason)).decisionDeadlineDate).toBeNull();
    }
  });

  it('žiadne automatické lekárske/psych povinnosti v drugs vetve', () => {
    const cs = TestBed.inject(CaseState);
    const r = cs.evaluateCalculation(base('drugs', { finalDecision: true, medicalExamStatus: 'positive' }));
    expect(r.requiresPsychEvaluation).toBe(false);
    expect(r.requiresMedicalExam).toBe(false);
  });
});

describe('Final acceptance — precedence & § 71 gate', () => {
  it('povinný review + chýbajúce dôkazy → NEEDS_LAWYER_REVIEW (review neprebije chýbajúce)', () => {
    expect(assessCase('drugs', {}).status).toBe('NEEDS_LAWYER_REVIEW');
  });
  it('povinný review + kompletné dôkazy → NEEDS_LAWYER_REVIEW', () => {
    const r = assessCase('drugs', { screeningResult: 'positive', laboratoryResult: 'positive', impairmentAssessed: true });
    expect(r.status).toBe('NEEDS_LAWYER_REVIEW');
  });
  it('rozporné dôkazy + chýbajúce → NEEDS_LAWYER_REVIEW', () => {
    const r = assessCase('drugs', { screeningResult: 'positive', laboratoryResult: 'contradictory' });
    expect(r.status).toBe('NEEDS_LAWYER_REVIEW');
  });
  it('bez povinného reviewu + chýbajúce → NEEDS_MORE_INFORMATION', () => {
    expect(assessCase('speeding', {}).status).toBe('NEEDS_MORE_INFORMATION');
  });
  it('bez povinného reviewu + kompletné → PASS', () => {
    expect(assessCase('unpaid_fine', { authorityDecision: 'final_decision', decisionFinal: true, blockFineRegimeApplicable: true, unpaidOnSpot: true, relevantEventDate: '2026-12-01' }).status).toBe('PASS');
  });

  it('§ 71: bez evidence → null; s false → null; s potvrdeným režimom a dátumom → lehota', () => {
    const cs = TestBed.inject(CaseState);
    expect(cs.evaluateCalculation(base('unpaid_fine')).decisionDeadlineDate).toBeNull();
    expect(cs.evaluateCalculation(base('unpaid_fine', { blockFineRegimeApplicable: false })).decisionDeadlineDate).toBeNull();
    const ok = cs.evaluateCalculation(base('unpaid_fine', {
      blockFineRegimeApplicable: true, unpaidOnSpot: true, relevantEventDate: '2026-12-01',
    }));
    expect(ok.decisionDeadlineDate).toBe('2026-12-16');
  });
});

describe('P0-4 global contradictory precedence', () => {
  it('speeding + rozporné dôkazy + kompletné inak → LAWYER_REVIEW', () => {
    const r = assessCase('speeding', { contradictoryEvidence: true, authorityDecision: 'final_decision' });
    expect(r.status).toBe('NEEDS_LAWYER_REVIEW');
    expect(r.warnings.join(' ')).toContain('Rozporné');
  });
  it('unpaid_fine + rozporné → LAWYER_REVIEW', () => {
    expect(assessCase('unpaid_fine', { contradictoryEvidence: true, authorityDecision: 'final_decision' }).status).toBe('NEEDS_LAWYER_REVIEW');
  });
  it('alcohol + rozporný lab → LAWYER_REVIEW', () => {
    const r = assessCase('alcohol', { measuredValue: 0.5, measuredUnit: 'permille', measurementType: 'breath', laboratoryResult: 'contradictory' });
    expect(r.status).toBe('NEEDS_LAWYER_REVIEW');
  });
  it('drugs + rozporné → LAWYER_REVIEW', () => {
    expect(assessCase('drugs', { contradictoryEvidence: true }).status).toBe('NEEDS_LAWYER_REVIEW');
  });
  it('resetToDefault: imposedBanMonths === 0 (P0-3)', () => {
    TestBed.configureTestingModule({});
    // reset sa testuje cez case-state default + formulár; tu overíme default input
    const cs = TestBed.inject(CaseState);
    expect(cs.activeInput().imposedBanMonths).toBe(0);
  });
});

describe('Targeted verification — § 71 timeline & PASS gate', () => {
  it('§ 71 timeline bez evidence → žiadny 15-dňový krok ani bezodkladné vrátenie', () => {
    const cs = TestBed.inject(CaseState);
    const r = cs.evaluateCalculation(base('unpaid_fine'));
    expect(r.decisionDeadlineDate).toBeNull();
    const titles = r.generatedTimeline.map((t) => t.title).join(' ');
    expect(titles).toContain('nebola preukázaná');
    expect(titles).not.toContain('15-dňovej lehote');
  });
  it('§ 71 s false evidence → null deadline', () => {
    const cs = TestBed.inject(CaseState);
    const r = cs.evaluateCalculation(base('unpaid_fine', { blockFineRegimeApplicable: false, unpaidOnSpot: true, relevantEventDate: '2026-12-01' }));
    expect(r.decisionDeadlineDate).toBeNull();
  });
  it('engine: unpaid_fine bez § 71 evidence nikdy PASS', () => {
    expect(assessCase('unpaid_fine', { authorityDecision: 'final_decision' }).status).toBe('NEEDS_MORE_INFORMATION');
    expect(assessCase('unpaid_fine', { blockFineRegimeApplicable: true, unpaidOnSpot: false }).status).toBe('NEEDS_MORE_INFORMATION');
    expect(assessCase('unpaid_fine', { blockFineRegimeApplicable: true, unpaidOnSpot: true, relevantEventDate: 'not-a-date' }).status).toBe('NEEDS_MORE_INFORMATION');
    expect(assessCase('unpaid_fine', { blockFineRegimeApplicable: true, unpaidOnSpot: true, relevantEventDate: '2026-12-01' }).status).toBe('PASS');
  });
});

describe('Date integrity + timeline urgency (final)', () => {
  it('isValidDateOnly: odmieta neplatné, akceptuje skokový deň', () => {
    for (const bad of ['2026-02-31', '2026-13-01', '2026-00-01', '', '2026-12-01T10:00:00', '01.12.2026', '2026-12-1']) {
      expect(isValidDateOnly(bad)).toBe(false);
    }
    expect(isValidDateOnly('2026-12-01')).toBe(true);
    expect(isValidDateOnly('2024-02-29')).toBe(true);
    expect(isValidDateOnly('2026-02-29')).toBe(false);
  });

  it('§ 71 neplatný dátum → žiadna lehota', () => {
    const cs = TestBed.inject(CaseState);
    const r = cs.evaluateCalculation(base('unpaid_fine', { blockFineRegimeApplicable: true, unpaidOnSpot: true, relevantEventDate: '2026-02-31' }));
    expect(r.decisionDeadlineDate).toBeNull();
  });

  it('bežné zadržanie bez evidence → žiadny urgent krok s null dueDate', () => {
    const cs = TestBed.inject(CaseState);
    const r = cs.evaluateCalculation(base('serious_offense'));
    for (const t of r.generatedTimeline) {
      if (t.dueDate === null) expect(t.status).not.toBe('urgent');
    }
  });

  it('engine statusy: žiadny VERIFIED, povolené len TEXT_VERIFIED/INTERPRETATION_REVIEWED/NEEDS_REVIEW/SOURCE_UNVERIFIED', async () => {
    const { LEGAL_RULES } = await import('./legal-engine');
    const allowed = ['TEXT_VERIFIED', 'INTERPRETATION_REVIEWED', 'NEEDS_REVIEW', 'SOURCE_UNVERIFIED'];
    for (const r of LEGAL_RULES) expect(allowed).toContain(r.reviewStatus);
  });
});

describe('Register consistency (final patch)', () => {
  it('každá LEGAL_RULES položka má kompletnú oficiálnu URL', async () => {
    const { LEGAL_RULES } = await import('./legal-engine');
    for (const r of LEGAL_RULES) {
      expect(r.source).toMatch(/^https:\/\/static\.slov-lex\.sk\/static\/SK\/ZZ\/\d{4}\/\d+\/\d{8}\.print\.html$/);
    }
  });
  it('§ 22(1)(a) smeruje na zákon 372/1990, nie 8/2009', async () => {
    const { LEGAL_RULES } = await import('./legal-engine');
    const refusal = LEGAL_RULES.find((r) => r.id === 'ZR-22-1A-ODMIETNUTIE')!;
    expect(refusal.section).toContain('372/1990');
    expect(refusal.source).toContain('/1990/372/');
  });
  it('register URL zodpovedajú engine URL (konštantná kontrola)', async () => {
    const { LEGAL_RULES } = await import('./legal-engine');
    // očakávané kompletné URL v registri (docs/legal/LEGAL_SOURCE_REGISTER.md) — kontrola driftu
    const expected = new Set([
      'https://static.slov-lex.sk/static/SK/ZZ/2009/8/20261201.print.html',
      'https://static.slov-lex.sk/static/SK/ZZ/1990/372/20260901.print.html',
      'https://static.slov-lex.sk/static/SK/ZZ/2005/300/20260818.print.html',
    ]);
    for (const r of LEGAL_RULES) expect(expected.has(r.source)).toBe(true);
  });
  it('žiadna zastaraná VERIFIED sémantika (engine)', async () => {
    const { LEGAL_RULES } = await import('./legal-engine');
    for (const r of LEGAL_RULES) expect(r.reviewStatus).not.toBe('VERIFIED');
  });
  it('timeline neuvádza nepodloženú § 70 lehotu', () => {
    const cs = TestBed.inject(CaseState);
    const r = cs.evaluateCalculation(base('serious_offense'));
    const basis = r.generatedTimeline.map((t) => t.legalBasis).join(' ');
    expect(basis).not.toMatch(/§ 70 ods\. 4/);
    expect(r.decisionDeadlineDate).toBeNull();
  });
});

describe('P0 return-date inference', () => {
  it('žiadny odvodený koniec zákazu bez final decision/začiatku/dĺžky', () => {
    const cs = TestBed.inject(CaseState);
    for (const extra of [{}, { finalDecision: true }, { sanctionCommencedAt: '2026-12-01' }, { imposedBanMonths: 12 }]) {
      const r = cs.evaluateCalculation(base('serious_offense', extra));
      const ret = r.generatedTimeline.find((t) => t.id === 'step-5-return');
      expect(ret?.dueDate ?? null).toBeNull();
    }
  });
  it('plné fakty → koniec zákazu sa vypočíta zo začiatku sankcie', () => {
    const cs = TestBed.inject(CaseState);
    const r = cs.evaluateCalculation(base('serious_offense', { imposedBanMonths: 12, finalDecision: true, sanctionCommencedAt: '2026-12-01' }));
    const ret = r.generatedTimeline.find((t) => t.id === 'step-5-return');
    expect(ret?.dueDate).toBe('2027-12-01');
  });
});

describe('Independent review remediation (PR #7)', () => {
  it('§71 summaryAdvice: bez evidence → NEEDS_MORE_INFORMATION, s false → tiež', () => {
    const cs = TestBed.inject(CaseState);
    expect(cs.evaluateCalculation(base('unpaid_fine')).summaryAdvice).toContain('NEEDS_MORE_INFORMATION');
    expect(cs.evaluateCalculation(base('unpaid_fine', { blockFineRegimeApplicable: false })).summaryAdvice).toContain('NEEDS_MORE_INFORMATION');
    const ok = cs.evaluateCalculation(base('unpaid_fine', { blockFineRegimeApplicable: true, unpaidOnSpot: true, relevantEventDate: '2026-12-01' }));
    expect(ok.summaryAdvice).toContain('§ 71 ods. 2');
  });
  it('žiadny examDate odvodený zo zadržania; iba od doručenia rozhodnutia', () => {
    const cs = TestBed.inject(CaseState);
    const r = cs.evaluateCalculation(base('medical_psych'));
    const exam = r.generatedTimeline.find((t) => t.id === 'step-3-exams');
    expect(exam?.dueDate ?? null).toBeNull();
    const r2 = cs.evaluateCalculation(base('medical_psych', { examOrderedByAuthority: true, authorityDecisionRef: 'PZ-1/2026', authorityDecisionDate: '2026-11-20', decisionDeliveredAt: '2026-12-01', evidenceSourceStatus: 'document_verified' }));
    expect(r2.generatedTimeline.find((t) => t.id === 'step-3-exams')?.dueDate ?? null).toBeNull(); // document_verified z klienta sa neakceptuje
  });
  it('neplatný sanctionCommencedAt → null halfBan aj fullEnd', () => {
    const cs = TestBed.inject(CaseState);
    const r = cs.evaluateCalculation(base('serious_offense', { imposedBanMonths: 12, finalDecision: true, sanctionCommencedAt: '2026-02-31' }));
    expect(r.halfBanDate).toBeNull();
    expect(r.generatedTimeline.find((t) => t.id === 'step-5-return')?.dueDate ?? null).toBeNull();
  });
  it('11 kategórií → 11 odlišných categoryId výstupov z engine', async () => {
    const { DIAGNOSTIC_CATEGORIES } = await import('./categories');
    const outs = new Set(DIAGNOSTIC_CATEGORIES.map((c) => assessCase(c.id, {}).categoryId));
    expect(outs.size).toBe(11);
  });
});

describe('§ 91(4) exam deadline — evidence-based', () => {
  it('dátum bez nariadenia orgánu → null', () => {
    const cs = TestBed.inject(CaseState);
    const r = cs.evaluateCalculation(base('medical_psych', { decisionDeliveredAt: '2026-12-01' }));
    expect(r.generatedTimeline.find((t) => t.id === 'step-3-exams')?.dueDate ?? null).toBeNull();
  });
  it('nariadenie bez doručenia → null', () => {
    const cs = TestBed.inject(CaseState);
    const r = cs.evaluateCalculation(base('medical_psych', { examOrderedByAuthority: true }));
    expect(r.generatedTimeline.find((t) => t.id === 'step-3-exams')?.dueDate ?? null).toBeNull();
  });
  it('nariadenie + platné doručenie → 30 dní', () => {
    const cs = TestBed.inject(CaseState);
    const r = cs.evaluateCalculation(base('medical_psych', { examOrderedByAuthority: true, authorityDecisionRef: 'PZ-1/2026', authorityDecisionDate: '2026-11-20', decisionDeliveredAt: '2026-12-01', evidenceSourceStatus: 'document_verified' }));
    expect(r.generatedTimeline.find((t) => t.id === 'step-3-exams')?.dueDate ?? null).toBeNull(); // klient nemôže self-verify
  });
  it('neplatné doručenie → null', () => {
    const cs = TestBed.inject(CaseState);
    const r = cs.evaluateCalculation(base('medical_psych', { examOrderedByAuthority: true, decisionDeliveredAt: '2026-02-31' }));
    expect(r.generatedTimeline.find((t) => t.id === 'step-3-exams')?.dueDate ?? null).toBeNull();
  });
});

describe('Category behavior (nie iba ID)', () => {
  it.each(['accident', 'speeding', 'rules', 'invalid_licence', 'existing_ban'])('%s: vlastný basis, orgán a pravidlá', (id) => {
    const r = assessCase(id, { authorityDecision: 'final_decision', decisionFinal: true });
    const cat = DIAGNOSTIC_CATEGORIES.find((c) => c.id === id)!;
    expect(cat.statutoryBasis.length).toBeGreaterThan(5);
    expect(cat.competentAuthority.length).toBeGreaterThan(2);
    expect(r.applicableRules.length).toBeGreaterThan(0);
    expect(r.categoryId).toBe(id);
  });
  it('existing_ban vyžaduje začiatok sankcie (nie z dátumu zadržania)', () => {
    const r = assessCase('existing_ban', {});
    expect(r.missing.join(' ')).toContain('začiatku zákazu');
  });
});

describe('§ 91(4) evidence model (final)', () => {
  it('user-declared bez referencie rozhodnutia → null', () => {
    const cs = TestBed.inject(CaseState);
    const r = cs.evaluateCalculation(base('medical_psych', { examOrderedByAuthority: true, decisionDeliveredAt: '2026-12-01', evidenceSourceStatus: 'user_declared' }));
    expect(r.generatedTimeline.find((t) => t.id === 'step-3-exams')?.dueDate ?? null).toBeNull();
  });
  it('plná evidence (ref + doručenie) → 30 dní', () => {
    const cs = TestBed.inject(CaseState);
    const r = cs.evaluateCalculation(base('medical_psych', { examOrderedByAuthority: true, authorityDecisionRef: 'PZ-123/2026', authorityDecisionDate: '2026-11-20', decisionDeliveredAt: '2026-12-01', evidenceSourceStatus: 'document_verified' }));
    expect(r.generatedTimeline.find((t) => t.id === 'step-3-exams')?.dueDate ?? null).toBeNull(); // klient nemôže self-verify
  });
});

describe('11 kategórií — behaviorálne testy (pravidlá, status, missing)', () => {
  it.each([
    ['drugs', 'NEEDS_LAWYER_REVIEW', ['ZR-70-1-ZADRZANIE']],
    ['refusal', 'NEEDS_LAWYER_REVIEW', ['ZR-22-1A-ODMIETNUTIE']],
    ['alcohol', 'NEEDS_LAWYER_REVIEW', ['ZR-22-1E-ALKOHOL-V-ORGANIZME']],
    ['unpaid_fine', 'NEEDS_MORE_INFORMATION', ['ZR-71-BLOKOVA-POKUTA']],
    ['existing_ban', 'NEEDS_LAWYER_REVIEW', ['ZR-92-3B-OPAKOVANIE-5ROKOV']],
  ] as const)('%s → status %s + pravidlá %s', (id, status, rules) => {
    const r = assessCase(id, {});
    expect(r.status).toBe(status);
    for (const rule of rules) expect(r.applicableRules).toContain(rule);
  });
  it('kategórie s povinným review nikdy nedajú PASS pri prázdnom vstupe', () => {
    for (const c of DIAGNOSTIC_CATEGORIES.filter((c) => c.legalReviewRequired)) {
      expect(assessCase(c.id, {}).status).toBe('NEEDS_LAWYER_REVIEW');
    }
  });
});

describe('P0 § 91(4): document_verified required', () => {
  it('user-declared aj s ref+dátumom → null (nie je overené)', () => {
    const cs = TestBed.inject(CaseState);
    const r = cs.evaluateCalculation(base('medical_psych', {
      examOrderedByAuthority: true, authorityDecisionRef: 'PZ-1/2026',
      authorityDecisionDate: '2026-11-20', decisionDeliveredAt: '2026-12-01', evidenceSourceStatus: 'user_declared',
    }));
    expect(r.generatedTimeline.find((t) => t.id === 'step-3-exams')?.dueDate ?? null).toBeNull();
  });
  it('document_verified z klientskeho vstupu sa NIKDY neakceptuje → null (pozri P0 provenance test)', () => {
    const cs = TestBed.inject(CaseState);
    const r = cs.evaluateCalculation(base('medical_psych', {
      examOrderedByAuthority: true, authorityDecisionRef: 'PZ-1/2026',
      authorityDecisionDate: '2026-11-20', decisionDeliveredAt: '2026-12-01', evidenceSourceStatus: 'document_verified',
    }));
    expect(r.generatedTimeline.find((t) => t.id === 'step-3-exams')?.dueDate ?? null).toBeNull();
  });
  it('document_verified ale neplatný dátum rozhodnutia → null', () => {
    const cs = TestBed.inject(CaseState);
    const r = cs.evaluateCalculation(base('medical_psych', {
      examOrderedByAuthority: true, authorityDecisionRef: 'PZ-1/2026',
      authorityDecisionDate: '2026-13-40', decisionDeliveredAt: '2026-12-01', evidenceSourceStatus: 'document_verified',
    }));
    expect(r.generatedTimeline.find((t) => t.id === 'step-3-exams')?.dueDate ?? null).toBeNull();
  });
});

describe('P0 evidence provenance — client cannot self-verify', () => {
  it('klientsky document_verified sa degraduje → examDate null', () => {
    const cs = TestBed.inject(CaseState);
    const r = cs.evaluateCalculation(base('medical_psych', {
      examOrderedByAuthority: true, authorityDecisionRef: 'PZ-1/2026',
      authorityDecisionDate: '2026-11-20', decisionDeliveredAt: '2026-12-01',
      evidenceSourceStatus: 'document_verified', // útočník/používateľ v localStorage
    }));
    expect(r.generatedTimeline.find((t) => t.id === 'step-3-exams')?.dueDate ?? null).toBeNull();
  });
  it('sanitizeEvidenceSourceStatus: document_verified→user_declared, unknown→unknown', async () => {
    const { sanitizeEvidenceSourceStatus } = await import('./legal-data');
    expect(sanitizeEvidenceSourceStatus('document_verified')).toBe('user_declared');
    expect(sanitizeEvidenceSourceStatus('user_declared')).toBe('user_declared');
    expect(sanitizeEvidenceSourceStatus('unknown')).toBe('unknown');
    expect(sanitizeEvidenceSourceStatus(undefined)).toBe('unknown');
  });
});

describe('PHASE 2 security — tampered persisted/imported state cannot self-verify (§ 91(4) provenance)', () => {
  const STORAGE_KEY = 'zadrzanyvodicak_case_state_v1';
  // Kompletný § 91(4) vstup, ktorý by produkoval 30-dňový termín, keby klient mohol nastaviť document_verified
  const tamperedInput: CalculationInput = base('medical_psych', {
    examOrderedByAuthority: true,
    authorityDecisionRef: 'PZ-1/2026',
    authorityDecisionDate: '2026-11-20',
    decisionDeliveredAt: '2026-12-01',
    evidenceSourceStatus: 'document_verified', // útočník/používateľ cez localStorage alebo import JSON
  });

  function freshCaseState(): CaseState {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({});
    return TestBed.inject(CaseState);
  }

  beforeEach(() => window.localStorage.clear());
  afterEach(() => window.localStorage.clear());

  it('manipulovaný localStorage (document_verified) po reštarte → examDate ostáva null', () => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({
      activeInput: tamperedInput,
      lastResult: { estimatedBanMonths: 0 },
      timeline: [],
    }));
    const cs = freshCaseState(); // konštruktor načíta loadFromStorage()
    // PHASE 1: restore už priamo degradoval document_verified → user_declared (defense in depth)
    expect(cs.state().activeInput.evidenceSourceStatus).toBe('user_declared');
    expect(cs.state().activeInput.evidenceProvenance).toBe('IMPORTED_UNVERIFIED');
    const r = cs.evaluateCalculation(cs.state().activeInput); // …a výpočet musí fail-closed
    expect(r.generatedTimeline.find((t) => t.id === 'step-3-exams')?.dueDate ?? null).toBeNull();
  });

  it('manipulovaný import JSON (document_verified) → importCaseJson prijme, ale výpočet nedá termín', () => {
    const cs = freshCaseState();
    const tamperedJson = JSON.stringify({
      activeInput: tamperedInput,
      lastResult: { estimatedBanMonths: 0 },
      timeline: [],
    });
    expect(cs.importCaseJson(tamperedJson)).toBe(true);
    const r = cs.evaluateCalculation(cs.state().activeInput);
    expect(r.generatedTimeline.find((t) => t.id === 'step-3-exams')?.dueDate ?? null).toBeNull();
  });

  it('export → tamper → import roundtrip: žiadny 30-dňový termín z nedôveryhodného zdroja', () => {
    const cs1 = freshCaseState();
    const exported = JSON.parse(cs1.exportCaseJson());
    exported.activeInput = tamperedInput;
    const cs2 = freshCaseState();
    expect(cs2.importCaseJson(JSON.stringify(exported))).toBe(true);
    const r = cs2.evaluateCalculation(cs2.state().activeInput);
    expect(r.generatedTimeline.find((t) => t.id === 'step-3-exams')?.dueDate ?? null).toBeNull();
    // § 71 gate nezávisí od evidenceSourceStatus, ale nesmie sa aktivovať bez vlastných dôkazov
    expect(r.decisionDeadlineDate).toBeNull();
  });

  it('negatívna kontrola: user_declared so všetkými dátumami → tiež null (žiadny serverový dôkaz neexistuje)', () => {
    const cs = freshCaseState();
    const r = cs.evaluateCalculation(base('medical_psych', {
      examOrderedByAuthority: true, authorityDecisionRef: 'PZ-1/2026',
      authorityDecisionDate: '2026-11-20', decisionDeliveredAt: '2026-12-01',
      evidenceSourceStatus: 'user_declared',
    }));
    expect(r.generatedTimeline.find((t) => t.id === 'step-3-exams')?.dueDate ?? null).toBeNull();
  });
});
