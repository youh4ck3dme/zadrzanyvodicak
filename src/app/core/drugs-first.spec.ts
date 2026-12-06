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
    expect(alcoholHigh.classification).toBe('trestny_cin');
    const fine = caseState.evaluateCalculation(baseInput('unpaid_fine'));
    expect(fine.legalSection).toContain('§ 71');
  });
});
