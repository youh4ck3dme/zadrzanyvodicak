import { TestBed } from '@angular/core/testing';
import { CaseState } from './case-state';
import { CalculationInput } from './legal-data';

function baseInput(reason: CalculationInput['reason']): CalculationInput {
  return {
    reason,
    alcoholValue: 0,
    alcoholUnit: 'permille',
    retentionDate: '2026-12-01',
    tempDrivingAllowed: true,
    imposedBanMonths: 0,
    repeatOffenseIn12Months: false,
    region: 'Bratislavský kraj',
  };
}

describe('DRUGS FIRST — klasifikácia dôvodu "drugs"', () => {
  let caseState: CaseState;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    caseState = TestBed.inject(CaseState);
  });

  it('drugs nikdy nevygeneruje automaticky trestny_cin', () => {
    const result = caseState.evaluateCalculation(baseInput('drugs'));
    expect(result.classification).not.toBe('trestny_cin');
    expect(result.classification).toBe('administrativne_zadrzanie');
    expect(result.requiresLawyerReview).toBe(true);
    expect(result.summaryAdvice).toContain('nepreukazuje trestný čin');
  });

  it('drugs neodhadne zákaz — čaká na právoplatné rozhodnutie', () => {
    const result = caseState.evaluateCalculation(baseInput('drugs'));
    expect(result.estimatedBanMonths).toBe(0);
    expect(result.banRangeText).toContain('právoplatného rozhodnutia');
  });

  it('existujúce dôvody zostávajú nezmenené (regresia)', () => {
    const alcoholLow = caseState.evaluateCalculation({ ...baseInput('alcohol'), alcoholValue: 0.35 });
    expect(alcoholLow.classification).toBe('priestupok');
    const alcoholHigh = caseState.evaluateCalculation({ ...baseInput('alcohol'), alcoholValue: 1.25 });
    expect(alcoholHigh.classification).not.toBe('trestny_cin'); // Phase 1.1: žiadna automatická klasifikácia cez 1 ‰
    expect(alcoholHigh.classificationTitle).toContain('posúdenia orgánu');
    const refusal = caseState.evaluateCalculation(baseInput('refusal'));
    expect(refusal.classification).not.toBe('trestny_cin'); // Phase 1.1: odmietnutie nie je automaticky trestný čin
    const fine = caseState.evaluateCalculation(baseInput('unpaid_fine'));
    expect(fine.legalSection).toContain('§ 71');
  });
});

describe('Phase 2 — 11 diagnostických kategórií', () => {
  it('kategórií je 11 a prvá je Drogy za volantom', async () => {
    const { DIAGNOSTIC_CATEGORIES } = await import('./categories');
    expect(DIAGNOSTIC_CATEGORIES.length).toBe(11);
    expect(DIAGNOSTIC_CATEGORIES[0].id).toBe('drugs');
    expect(DIAGNOSTIC_CATEGORIES.map((c) => c.order)).toEqual([1,2,3,4,5,6,7,8,9,10,11]);
  });

  it('každá kategória má právny základ, orgán a podmienky vrátenia', async () => {
    const { DIAGNOSTIC_CATEGORIES } = await import('./categories');
    for (const c of DIAGNOSTIC_CATEGORIES) {
      expect(c.statutoryBasis.length).toBeGreaterThan(5);
      expect(c.competentAuthority.length).toBeGreaterThan(2);
      expect(c.returnOfPhysicalLicence.length).toBeGreaterThan(2);
      expect(c.restorationOfEntitlement.length).toBeGreaterThan(2);
    }
  });
});
