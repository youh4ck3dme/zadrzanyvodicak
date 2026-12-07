import { DIAGNOSTIC_CATEGORIES, DiagnosticCategory } from './categories';
import { isValidDateOnly } from './legal-data';

/** Fázy dôkazov — unknown ostáva unknown (nikdy sa nekonvertuje na false/negative). */
export type EvidenceState = 'unknown' | 'not_done' | 'positive' | 'negative' | 'contradictory' | 'pending';

export interface EvidenceModel {
  screeningType?: string; // dychová skúška / skríningový test / odber krvi
  screeningResult?: EvidenceState;
  screeningDateTime?: string;
  substanceGroup?: string;
  sampleType?: string;
  sampleCollectedAt?: string;
  laboratoryResult?: EvidenceState;
  medicalExamResult?: EvidenceState;
  psychiatristExamStatus?: EvidenceState; // § 91 ods. 4
  refusalType?: 'breath_test' | 'drug_screening' | 'blood_sample' | 'medical_exam' | 'unknown';
  refusalHealthRiskClaimed?: boolean;
  contradictoryEvidence?: boolean;
  authorityDecision?: 'none' | 'retention' | 'proceedings_started' | 'final_decision';
  decisionFinal?: boolean;
  decisionDeliveredAt?: string;
  sanctionCommencedAt?: string;
  measuredValue?: number;
  measuredUnit?: 'permille' | 'mgl';
  measurementType?: 'breath' | 'blood' | 'unknown';
  impairmentAssessed?: boolean;
  blockFineRegimeApplicable?: boolean;
  unpaidOnSpot?: boolean;
  relevantEventDate?: string;
}

export type AssessmentStatus = 'PASS' | 'NEEDS_MORE_INFORMATION' | 'NEEDS_LAWYER_REVIEW' | 'NOT_APPLICABLE';

export interface LegalRule {
  id: string;
  source: string; // Slov-Lex URL
  section: string;
  effectiveFrom: string;
  /** PHASE 2 temporalita: null = časová verzia stále platná (aktuálna konsolidovaná). */
  effectiveUntil?: string | null;
  trigger: string;
  consequence: string;
  authority: string;
  deadline?: { event: string; periodDays: number; basis: string };
  reviewStatus: 'TEXT_VERIFIED' | 'INTERPRETATION_REVIEWED' | 'NEEDS_REVIEW' | 'SOURCE_UNVERIFIED';
}

/** Centrálny register právnych pravidiel — žiadne duplicity v UI. */
export const LEGAL_RULES: LegalRule[] = [
  {
    id: 'ZR-70-1-ZADRZANIE',
    source: 'https://static.slov-lex.sk/static/SK/ZZ/2009/8/20261201.print.html', // časová verzia platná k 01.12.2026
    section: '§ 70 ods. 1 zákona č. 8/2009 Z. z.',
    effectiveFrom: '2009-02-01',
    trigger: 'Dôvodné podozrenie zo zákonom stanoveného konania pri vedení vozidla',
    consequence: 'Policajt zadrží vodičský preukaz na mieste (fyzické zadržanie ≠ odobratie oprávnenia)',
    authority: 'Policajný zbor',
    reviewStatus: 'TEXT_VERIFIED', // znenie lokalizované; výklad NEEDS_REVIEW
  },
  {
    id: 'ZR-70-7-ROZHODNUTIE-15DNI',
    source: 'https://static.slov-lex.sk/static/SK/ZZ/2009/8/20261201.print.html', // časová verzia platná k 01.12.2026
    section: '§ 70 ods. 7 zákona č. 8/2009 Z. z.',
    effectiveFrom: '2009-02-01',
    trigger: 'Zadržanie preukazu podľa § 70 — rozhodnutie orgánu',
    consequence: 'Lehota 15 dní na rozhodnutie — iba tam, kde § 70 túto lehotuviaže; nie univerzálne pre všetky kategórie',
    authority: 'Príslušný orgán PZ / ODI',
    deadline: { event: 'zadržanie preukazu', periodDays: 15, basis: '§ 70 ods. 7' },
    reviewStatus: 'NEEDS_REVIEW',
  },
  {
    id: 'ZR-71-BLOKOVA-POKUTA',
    source: 'https://static.slov-lex.sk/static/SK/ZZ/2009/8/20261201.print.html', // časová verzia platná k 01.12.2026
    section: '§ 71 ods. 1–2 zákona č. 8/2009 Z. z.',
    effectiveFrom: '2009-02-01',
    trigger: 'Bloková pokuta nezaplatená na mieste — osobitný režim, nejde o každú pokutu',
    consequence: 'Zadržanie VP; vrátenie bezodkladne po úhrade v 15-dňovej lehote a predložení dokladu',
    authority: 'ODI',
    deadline: { event: 'uloženie blokovej pokuty', periodDays: 15, basis: '§ 71 ods. 2' },
    reviewStatus: 'TEXT_VERIFIED', // znenie lokalizované; výklad NEEDS_REVIEW
  },
  {
    id: 'ZR-22-1E-ALKOHOL-V-ORGANIZME',
    source: 'https://static.slov-lex.sk/static/SK/ZZ/1990/372/20260901.print.html', // časová verzia platná k 01.12.2026
    section: '§ 22 ods. 1 písm. e) zákona č. 372/1990 Zb.',
    effectiveFrom: '1990-10-01',
    trigger: 'Alkohol zistený v organizme vodiča za zákonných podmienok',
    consequence: 'Priestupok — pokuta; žiadna automatická trestná kvalifikácia iba z čísla',
    authority: 'ODI',
    reviewStatus: 'TEXT_VERIFIED', // znenie lokalizované; výklad NEEDS_REVIEW
  },
  {
    id: 'ZR-22-1A-ODMIETNUTIE',
    source: 'https://static.slov-lex.sk/static/SK/ZZ/1990/372/20260901.print.html', // časová verzia platná k 01.12.2026
    section: '§ 22 ods. 1 písm. a) zákona č. 372/1990 Zb.',
    effectiveFrom: '1990-10-01',
    trigger: 'Odmietnutie vyšetrenia na alkohol/návykové látky',
    consequence: 'Priestupok — pokuta 300–1 300 €, zákaz činnosti 1–5 rokov; § 289 TZ iba ak sú naplnené jeho vlastné znaky',
    authority: 'ODI / súd podľa posúdenia',
    reviewStatus: 'TEXT_VERIFIED', // znenie lokalizované; výklad NEEDS_REVIEW
  },
  {
    id: 'ZR-289-TZ-OHROZENIE',
    source: 'https://static.slov-lex.sk/static/SK/ZZ/2005/300/20260818.print.html', // časová verzia platná k 01.12.2026
    section: '§ 289 TZ č. 300/2005 Z. z.',
    effectiveFrom: '2006-01-01',
    trigger: 'Preukázané ohrozenie pod vplyvom návykovej látky — nestačí sama prítomnosť látky ani pozitívny skríning',
    consequence: 'Trestné konanie — posudzuje sa individuálne, nikdy automaticky z čísla',
    authority: 'Prokuratúra / súd',
    reviewStatus: 'TEXT_VERIFIED', // znenie lokalizované; výklad NEEDS_REVIEW
  },
  {
    id: 'ZR-91-4-PSYCHIATER-30DNI',
    source: 'https://static.slov-lex.sk/static/SK/ZZ/2009/8/20261201.print.html', // časová verzia platná k 01.12.2026
    section: '§ 91 ods. 4 zákona č. 8/2009 Z. z.',
    effectiveFrom: '2009-02-01',
    trigger: 'Dôvodné podozrenie → nariadené psychiatrické vyšetrenie rozhodnutím',
    consequence: 'Povinnosť absolvovať do 30 dní od doručenia rozhodnutia — lehota viazaná na doručenie, nie na zadržanie',
    authority: 'ODI / lekár-špecialista',
    deadline: { event: 'doručenie rozhodnutia o vyšetrení', periodDays: 30, basis: '§ 91 ods. 4' },
    reviewStatus: 'NEEDS_REVIEW',
  },
  {
    id: 'ZR-92-3B-OPAKOVANIE-5ROKOV',
    source: 'https://static.slov-lex.sk/static/SK/ZZ/2009/8/20261201.print.html', // časová verzia platná k 01.12.2026
    section: '§ 92 ods. 3 písm. b) zákona č. 8/2009 Z. z.',
    effectiveFrom: '2009-02-01',
    trigger: 'Dve kvalifikované alkohol/drogové konania alebo odmietnutia v priebehu 5 rokov',
    consequence: 'Možnosť odobratia vodičského oprávnenia — odlišné od fyzického zadržania preukazu',
    authority: 'ODI',
    deadline: { event: 'druhé konanie', periodDays: 1826, basis: '§ 92 ods. 3 písm. b) — 5-ročný spätný pohľad' },
    reviewStatus: 'NEEDS_REVIEW',
  },
  {
    id: 'ZR-92-8B-NAVRAT-PO-ODOBRATI',
    source: 'https://static.slov-lex.sk/static/SK/ZZ/2009/8/20261201.print.html', // časová verzia platná k 01.12.2026
    section: '§ 92 ods. 8 písm. b) zákona č. 8/2009 Z. z.',
    effectiveFrom: '2009-02-01',
    trigger: 'Žiadosť o vrátenie oprávnenia po odobratí podľa § 92 ods. 3 písm. b)',
    consequence: 'Podmienky návratu oprávnenia — posudky, skúšky podľa zákona',
    authority: 'ODI',
    reviewStatus: 'NEEDS_REVIEW',
  },
];

/** PHASE 2: identifikátor časovej verzie odvodený z oficiálnej Slov-Lex print URL (napr. 20261201). */
export function ruleVersionId(rule: LegalRule): string {
  const m = rule.source.match(/\/(\d{8})\.print\.html$/);
  return m ? m[1] : 'UNKNOWN_VERSION';
}

/**
 * PHASE 2 temporal correctness: pravidlá platné k danému dátumu udalosti.
 * Nevracia „najnovšie“ pravidlá — vracia iba tie, ktorých effectiveFrom ≤ dátum < effectiveUntil.
 * Neplatný dátum → prázdne pole (fail-closed, žiadna tichá substitúcia verzie).
 */
export function rulesApplicableOn(eventDate: string | null | undefined): LegalRule[] {
  if (!isValidDateOnly(eventDate)) return [];
  return LEGAL_RULES.filter((r) => {
    if (r.effectiveFrom > eventDate) return false;
    if (r.effectiveUntil && eventDate > r.effectiveUntil) return false;
    return true;
  });
}

export interface LegalAssessment {
  status: AssessmentStatus;
  categoryId: string;
  dimensions: {
    legalQualification: string;
    physicalLicenceStatus: string;
    drivingEntitlementStatus: string;
    proceedingType: string;
    evidenceStatus: string;
    authorityDecisionStatus: string;
    sanctionStatus: string;
  };
  applicableRules: string[];
  missing: string[];
  warnings: string[];
  lawyerReviewRequired: boolean;
}

export function categoryById(id: string): DiagnosticCategory | undefined {
  return DIAGNOSTIC_CATEGORIES.find((c) => c.id === id);
}

/**
 * Fail-closed assessment — nikdy nevyrába právny záver z neúplných dôkazov.
 */
export function assessCase(categoryId: string, evidence: EvidenceModel): LegalAssessment {
  const category = categoryById(categoryId);
  const missing: string[] = [];
  const warnings: string[] = [];
  let status: AssessmentStatus = 'PASS';
  const lawyerReviewRequired = category?.legalReviewRequired ?? true;

  // P0-4: GLOBÁLNA detekcia rozporných dôkazov — pred akoukoľvek kategóriovou logikou
  if (evidence.contradictoryEvidence === true) {
    warnings.push('Rozporné/conflictné dôkazy — výsledok vyžaduje právny review, nesmie byť ticho degradovaný');
    status = 'NEEDS_LAWYER_REVIEW';
  }
  if (evidence.laboratoryResult === 'contradictory' || evidence.screeningResult === 'contradictory') {
    warnings.push('Rozporný výsledok vyšetrenia — individuálne právne posúdenie');
    status = 'NEEDS_LAWYER_REVIEW';
  }

  if (!category) {
    return {
      status: 'NOT_APPLICABLE', categoryId,
      dimensions: emptyDimensions(),
      applicableRules: [], missing: ['Neznáma kategória'], warnings: [], lawyerReviewRequired: true,
    };
  }

  if (categoryId === 'drugs') {
    // P0: pozitívny laboratórny výsledok bez preukázaného ovplyvnenia NESMIE sám osebe establishing impairment
    if (evidence.laboratoryResult === 'positive' && !evidence.impairmentAssessed) {
      warnings.push('Pozitívny laboratórny nález sám osebe nepreukazuje ovplyvnenie — chýba posúdenie ovplyvnenia');
      if (status === 'PASS') status = 'NEEDS_LAWYER_REVIEW';
    }
    if (!evidence.screeningResult || evidence.screeningResult === 'unknown') missing.push('Výsledok skríningového testu');
    if (!evidence.laboratoryResult || evidence.laboratoryResult === 'unknown' || evidence.laboratoryResult === 'pending') {
      missing.push('Potvrdzujúci laboratórny výsledok');
    }
    if (evidence.laboratoryResult === 'contradictory' || evidence.contradictoryEvidence) {
      warnings.push('Rozporné dôkazy — individuálne posúdenie');
      status = 'NEEDS_LAWYER_REVIEW';
    }
    if (evidence.screeningResult === 'positive' && evidence.laboratoryResult === 'negative') {
      warnings.push('Negatívny laboratórny výsledok po pozitívnom skríningu nevylučuje automaticky iné právne dôvody zadržania');
    }
    if (evidence.screeningResult === 'positive' && !evidence.laboratoryResult) {
      warnings.push('Pozitívny skríning nie je konečný laboratórny nález');
    }
    if (evidence.refusalType && evidence.refusalType !== 'unknown') {
      warnings.push('Odmietnutie vyšetrenia sa posudzuje podľa § 22 ods. 1 písm. a) zákona č. 372/1990 Zb.');
    }
  }

  if (categoryId === 'refusal') {
    if (!evidence.refusalType || evidence.refusalType === 'unknown') missing.push('Druh odmietnutého vyšetrenia');
    warnings.push('Odmietnutie vyšetrenia = priestupok podľa § 22 ods. 1 písm. a); § 289 TZ iba pri naplnení jeho znakov');
    status = 'NEEDS_LAWYER_REVIEW';
  }

  if (categoryId === 'unpaid_fine') {
    // PASS pri unpaid_fine iba ak je § 71 režim plne preukázaný — inak nikdy PASS
    const evOk = evidence.blockFineRegimeApplicable === true
      && evidence.unpaidOnSpot === true
      && !!evidence.relevantEventDate
      && isValidDateOnly(evidence.relevantEventDate);
    if (!evOk) missing.push('§ 71 evidence: potvrdenie režimu, nezaplatenie na mieste, relevantný dátum');
  }

  if (categoryId === 'alcohol') {
    if (evidence.measuredValue === undefined) missing.push('Nameraná hodnota alkoholu');
    if (!evidence.measurementType || evidence.measurementType === 'unknown') missing.push('Typ merania (dych/krv)');
    if (evidence.measuredValue !== undefined && !evidence.impairmentAssessed) {
      warnings.push('Číselná hodnota sama osebe nestanovuje trestný čin — rozhoduje ovplyvnenie (§ 289 TZ)');
    }
  }

  if (['accident', 'speeding', 'rules', 'existing_ban'].includes(categoryId)) {
    if (!evidence.authorityDecision || evidence.authorityDecision === 'none') missing.push('Rozhodnutie orgánu');
  }

  if (categoryId === 'existing_ban') {
    if (!evidence.sanctionCommencedAt) missing.push('Dátum začiatku zákazu (nesmie sa odvodzovať od zadržania)');
  }

  // FINAL precedence: 1) rozporné dôkazy → LAWYER_REVIEW, 2) povinný právny review → LAWYER_REVIEW,
  // 3) chýbajúce dôkazy → NEEDS_MORE_INFORMATION, 4) inak PASS (iba dostatočnosť dôkazov, nie právny záver)
  if (lawyerReviewRequired && (status as string) !== 'NOT_APPLICABLE') status = 'NEEDS_LAWYER_REVIEW' as AssessmentStatus;
  if (missing.length > 0 && status !== 'NEEDS_LAWYER_REVIEW') status = 'NEEDS_MORE_INFORMATION';

  const rules = LEGAL_RULES.filter((r) =>
    (categoryId === 'drugs' && ['ZR-70-1-ZADRZANIE', 'ZR-289-TZ-OHROZENIE', 'ZR-91-4-PSYCHIATER-30DNI'].includes(r.id)) ||
    (categoryId === 'refusal' && ['ZR-22-1A-ODMIETNUTIE', 'ZR-289-TZ-OHROZENIE'].includes(r.id)) ||
    (categoryId === 'alcohol' && ['ZR-22-1E-ALKOHOL-V-ORGANIZME', 'ZR-289-TZ-OHROZENIE', 'ZR-91-4-PSYCHIATER-30DNI'].includes(r.id)) ||
    (categoryId === 'unpaid_fine' && ['ZR-71-BLOKOVA-POKUTA', 'ZR-70-1-ZADRZANIE'].includes(r.id)) ||
    (categoryId === 'execution' && ['ZR-70-1-ZADRZANIE'].includes(r.id)) ||
    (categoryId === 'existing_ban' && ['ZR-92-3B-OPAKOVANIE-5ROKOV', 'ZR-92-8B-NAVRAT-PO-ODOBRATI'].includes(r.id)) ||
    ['medical_psych'].includes(categoryId) && ['ZR-91-4-PSYCHIATER-30DNI', 'ZR-70-1-ZADRZANIE'].includes(r.id) ||
    ['accident', 'speeding', 'rules', 'invalid_licence'].includes(categoryId) && ['ZR-70-1-ZADRZANIE'].includes(r.id)
  );

  return {
    status,
    categoryId,
    dimensions: {
      legalQualification: status === 'NEEDS_MORE_INFORMATION' ? 'neurčené — chýbajú dôkazy' : category.statutoryBasis,
      physicalLicenceStatus: 'zadržaný fyzický preukaz (odlišné od oprávnenia)',
      drivingEntitlementStatus: 'bez zmeny, kým nerozhodne orgán',
      proceedingType: category.proceduralType,
      evidenceStatus: missing.length ? `chýba: ${missing.join(', ')}` : 'dostatočné pre informatívny odhad',
      authorityDecisionStatus: evidence.authorityDecision ?? 'unknown',
      sanctionStatus: evidence.sanctionCommencedAt ? `začiatok sankcie ${evidence.sanctionCommencedAt}` : 'žiadna sankcia neurčená',
    },
    applicableRules: rules.map((r) => r.id),
    missing,
    warnings,
    lawyerReviewRequired,
  };
}

function emptyDimensions(): LegalAssessment['dimensions'] {
  return {
    legalQualification: 'unknown', physicalLicenceStatus: 'unknown', drivingEntitlementStatus: 'unknown',
    proceedingType: 'unknown', evidenceStatus: 'unknown', authorityDecisionStatus: 'unknown', sanctionStatus: 'unknown',
  };
}
