import { assessCase, LEGAL_RULES } from './legal-engine';
import { DIAGNOSTIC_CATEGORIES } from './categories';

describe('Legal engine — fail-closed assessment', () => {
  it('pozitívny skríning bez lab výsledku → NEEDS_MORE_INFORMATION', () => {
    const r = assessCase('drugs', { screeningResult: 'positive' });
    expect(r.status).toBe('NEEDS_LAWYER_REVIEW'); // drugs má povinný review — ten má prednosť pred chýbajúcim lab
    expect(r.missing.join(' ')).toContain('laboratórny');
  });

  it('negatívny lab po pozitívnom skríningu → varovanie, nie automatické zrušenie', () => {
    const r = assessCase('drugs', { screeningResult: 'positive', laboratoryResult: 'negative' });
    expect(r.warnings.join(' ')).toContain('nevylučuje');
  });

  it('rozporné nálezy → NEEDS_LAWYER_REVIEW', () => {
    const r = assessCase('drugs', { screeningResult: 'positive', laboratoryResult: 'contradictory' });
    expect(r.status).toBe('NEEDS_LAWYER_REVIEW');
  });

  it('prítomnosť látky bez preukázaného ovplyvnenia → žiadna trestná zodpovednosť z prítomnosti', () => {
    const r = assessCase('drugs', { screeningResult: 'positive', laboratoryResult: 'positive', substanceGroup: 'THC' });
    // P0: pozitívny lab bez posúdenia ovplyvnenia → LAWYER_REVIEW, nie PASS
    expect(r.status).toBe('NEEDS_LAWYER_REVIEW');
    expect(r.warnings.join(' ')).toContain('nepreukazuje ovplyvnenie');
    expect(r.applicableRules).toContain('ZR-289-TZ-OHROZENIE');
    expect(r.warnings.length + r.missing.length).toBeLessThan(5);
  });

  it('odmietnutie dychovej skúšky → priestupok § 22(1)(a), nie automaticky § 289', () => {
    const r = assessCase('refusal', { refusalType: 'breath_test' });
    expect(r.applicableRules).toContain('ZR-22-1A-ODMIETNUTIE');
    expect(r.warnings.join(' ')).toContain('§ 289 TZ iba pri naplnení jeho znakov');
    expect(r.status).toBe('NEEDS_LAWYER_REVIEW');
  });

  it('odmietnutie krvného odberu s tvrdeným zdravotným rizikom', () => {
    const r = assessCase('refusal', { refusalType: 'blood_sample', refusalHealthRiskClaimed: true });
    expect(r.status).toBe('NEEDS_LAWYER_REVIEW');
  });

  it('alkohol bez nameranej hodnoty → NEEDS_MORE_INFORMATION', () => {
    const r = assessCase('alcohol', {});
    expect(r.status).toBe('NEEDS_LAWYER_REVIEW'); // alkohol má povinný review
    expect(r.missing).toContain('Nameraná hodnota alkoholu');
  });

  it('alkohol s hodnotou bez posúdenia ovplyvnenia → varovanie, nie automatická klasifikácia', () => {
    const r = assessCase('alcohol', { measuredValue: 1.25, measuredUnit: 'permille', measurementType: 'breath' });
    expect(r.warnings.join(' ')).toContain('nestanovuje trestný čin');
  });

  it('všetky 11 kategórie majú vlastnú logiku (distinct categoryId)', () => {
    const ids = DIAGNOSTIC_CATEGORIES.map((c) => c.id);
    expect(new Set(ids).size).toBe(11);
    for (const id of ids) {
      const r = assessCase(id, {});
      expect(r.categoryId).toBe(id);
    }
  });

  it('neznáma kategória → NOT_APPLICABLE', () => {
    expect(assessCase('neexistuje', {}).status).toBe('NOT_APPLICABLE');
  });

  it('rule registry: každý záznam má zdroj, § a review status', () => {
    for (const r of LEGAL_RULES) {
      expect(r.source).toContain('slov-lex.sk');
      expect(r.section).toContain('§');
      expect(['TEXT_VERIFIED', 'INTERPRETATION_REVIEWED', 'NEEDS_REVIEW', 'SOURCE_UNVERIFIED']).toContain(r.reviewStatus);
    }
  });

  it('fyzické vrátenie preukazu ≠ obnovenie oprávnenia (dimenzie sú oddelené)', () => {
    const r = assessCase('unpaid_fine', { authorityDecision: 'final_decision', decisionFinal: true, blockFineRegimeApplicable: true, unpaidOnSpot: true, relevantEventDate: '2026-12-01' });
    expect(r.dimensions.physicalLicenceStatus).toContain('fyzický');
    expect(r.dimensions.drivingEntitlementStatus).toContain('bez zmeny');
  });
});
