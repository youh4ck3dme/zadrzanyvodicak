import { RetentionReason } from './legal-data';

export interface DiagnosticCategory {
  id: string;
  order: number;
  name: string;
  description: string;
  reason: RetentionReason | 'accident' | 'speeding' | 'rules' | 'invalid_licence' | 'existing_ban';
  statutoryBasis: string;
  competentAuthority: string;
  proceduralType: string;
  possibleOutcomes: string[];
  keyDeadlines: string;
  returnOfPhysicalLicence: string;
  restorationOfEntitlement: string;
  legalReviewRequired: boolean;
}

/**
 * 11 kategórií diagnostiky — DRUGS FIRST.
 * Kategória nie je automaticky samostatným zákonným dôvodom zadržania.
 */
export const DIAGNOSTIC_CATEGORIES: DiagnosticCategory[] = [
  {
    id: 'drugs', order: 1, name: 'Drogy za volantom',
    description: 'THC, pervitín, metamfetamín, kokaín, extáza a iné návykové látky.',
    reason: 'drugs',
    statutoryBasis: '§ 70 zákona č. 8/2009 Z. z.; potenciálne § 289 TZ č. 300/2005 Z. z.',
    competentAuthority: 'Policajný zbor (zadržanie) → ODI / prokuratúra a súd podľa konania',
    proceduralType: 'zmiešané — podľa okolností',
    possibleOutcomes: ['vrátanie VP po právoplatnom rozhodnutí', 'priestupkové konanie', 'trestné konanie (§ 289 TZ)'],
    keyDeadlines: 'Rozhodnutie o zadržaní podľa § 70 — bez univerzálnej 15-dňovej lehoty; podľa konkrétneho konania',
    returnOfPhysicalLicence: 'Po právoplatnom rozhodnutí príslušného orgánu',
    restorationOfEntitlement: 'Po splnení podmienok zákazu činnosti (posudky, skúšky)',
    legalReviewRequired: true,
  },
  {
    id: 'refusal', order: 2, name: 'Odmietnutie testu na alkohol alebo drogy',
    description: 'Odmietnutie dychovej skúšky, skríningového testu alebo lekárskeho vyšetrenia.',
    reason: 'refusal',
    statutoryBasis: '§ 70 zákona č. 8/2009 Z. z.; § 289 TZ posudzovať individuálne',
    competentAuthority: 'ODI / súd podľa wyniku posúdenia',
    proceduralType: 'zmiešané — podľa okolností',
    possibleOutcomes: ['priestupok', 'trestné konanie (nie automaticky)', 'vrátanie bez sankcie'],
    keyDeadlines: 'Podľa konkrétneho konania — neaplikuje sa univerzálne',
    returnOfPhysicalLicence: 'Po právoplatnom rozhodnutí',
    restorationOfEntitlement: 'Po splnení podmienok prípadného zákazu',
    legalReviewRequired: true,
  },
  {
    id: 'alcohol', order: 3, name: 'Alkohol za volantom',
    description: 'Dychová skúška alebo odber krvi; priestupok alebo potenciálne § 289 TZ.',
    reason: 'alcohol',
    statutoryBasis: '§ 22 zákona č. 372/1990 Zb. o priestupkoch; potenciálne § 289 TZ; § 70 zákona č. 8/2009 Z. z.',
    competentAuthority: 'ODI (priestupok) / prokuratúra a súd (trestné konanie)',
    proceduralType: 'zmiešané — podľa hodnoty a ovplyvnenia',
    possibleOutcomes: ['pokuta 150–800 € + zákaz do 3 rokov', 'trestné konanie', 'oslobodenie'],
    keyDeadlines: 'Rozhodnutie o zadržaní podľa § 70;lehoty konania podľa príslušného orgánu',
    returnOfPhysicalLicence: 'Po právoplatnom rozhodnutí a prípadnom vrátení po polovici zákazu',
    restorationOfEntitlement: 'Po posudkoch (lekársky, psychologický) a skúškach podľa rozsahu zákazu',
    legalReviewRequired: true,
  },
  {
    id: 'accident', order: 4, name: 'Dopravná nehoda a ublíženie na zdraví',
    description: 'Nehoda s materiálnou škodou, zranením, ťažkou ujmou alebo smrťou.',
    reason: 'serious_offense',
    statutoryBasis: '§ 70 ods. 1 zákona č. 8/2009 Z. z.; trestné činy podľa TZ (§ 289 a ďalšie)',
    competentAuthority: 'PZ → ODI / súd',
    proceduralType: 'zmiešané — podľa následku',
    possibleOutcomes: ['priestupok', 'trestný čin', 'zákaz činnosti'],
    keyDeadlines: 'Podľa konania orgánov — bez univerzálnej lehoty',
    returnOfPhysicalLicence: 'Po právoplatnom rozhodnutí',
    restorationOfEntitlement: 'Podľa rozsudku a podmienok zákazu',
    legalReviewRequired: true,
  },
  {
    id: 'speeding', order: 5, name: 'Závažné prekročenie rýchlosti',
    description: 'Výrazné prekročenie rýchlosti v obci aj mimo obce.',
    reason: 'serious_offense',
    statutoryBasis: '§ 70 ods. 1 zákona č. 8/2009 Z. z. (závažný priestupok); § 91 ods. 3',
    competentAuthority: 'ODI',
    proceduralType: 'administratívne',
    possibleOutcomes: ['pokuta', 'zákaz činnosti 6 mesiacov až 3 roky'],
    keyDeadlines: 'Rozhodnutie podľa § 70; odvolacie lehoty podľa správneho poriadku',
    returnOfPhysicalLicence: 'Po právoplatnom rozhodnutí',
    restorationOfEntitlement: 'Po uplynutí zákazu / po polovici na žiadosť',
    legalReviewRequired: false,
  },
  {
    id: 'rules', order: 6, name: 'Závažné porušenie pravidiel cestnej premávky',
    description: 'Červená, STOP, predbiehanie, jazda v protismere, ohrozenie chodcov.',
    reason: 'serious_offense',
    statutoryBasis: '§ 70 ods. 1 zákona č. 8/2009 Z. z.; § 22 zákona č. 372/1990 Zb.',
    competentAuthority: 'ODI',
    proceduralType: 'administratívne',
    possibleOutcomes: ['pokuta', 'zákaz činnosti', '3 závažné priestupky/12 mesiacov → povinné doškolenie'],
    keyDeadlines: 'Podľa rozhodnutia ODI',
    returnOfPhysicalLicence: 'Po právoplatnom rozhodnutí',
    restorationOfEntitlement: 'Po splnení podmienok',
    legalReviewRequired: false,
  },
  {
    id: 'medical_psych', order: 7, name: 'Zdravotná a psychická nespôsobilosť',
    description: 'Nariadené lekárske alebo psychologické vyšetrenie spôsobilosti.',
    reason: 'medical_psych',
    statutoryBasis: '§ 70 ods. 1 písm. c) a § 91 zákona č. 8/2009 Z. z.',
    competentAuthority: 'ODI na základe posudkov lekára/psychológa',
    proceduralType: 'administratívne',
    possibleOutcomes: ['zadržanie do preukázania spôsobilosti', 'odobratie oprávnenia (§ 92)'],
    keyDeadlines: 'Lehota na predloženie posudku podľa rozhodnutia',
    returnOfPhysicalLicence: 'Po predložení kladného posudku',
    restorationOfEntitlement: 'Rozhodnutím o spôsobilosti — odlišné od fyzického zadržania',
    legalReviewRequired: false,
  },
  {
    id: 'invalid_licence', order: 8, name: 'Neplatný vodičský preukaz alebo oprávnenie',
    description: 'Exspirovaný preukaz, nesprávna skupina, jazda proti obmedzeniu.',
    reason: 'serious_offense',
    statutoryBasis: '§ 70 zákona č. 8/2009 Z. z.; priestupky podľa zákona č. 372/1990 Zb.',
    competentAuthority: 'ODI / PZ',
    proceduralType: 'administratívne',
    possibleOutcomes: ['pokuta', 'zadržanie do dokladovania platnosti'],
    keyDeadlines: 'Podľa rozhodnutia',
    returnOfPhysicalLicence: 'Po preukázaní platného oprávnenia',
    restorationOfEntitlement: 'Vydanie nového preukazu po splnení podmienok',
    legalReviewRequired: false,
  },
  {
    id: 'unpaid_fine', order: 9, name: 'Nezaplatená bloková pokuta',
    description: 'Pokuta nezaplatená na mieste — osobitný režim § 71.',
    reason: 'unpaid_fine',
    statutoryBasis: '§ 71 ods. 1 a 2 zákona č. 8/2009 Z. z. — iba pre blokové pokuty, nie každú pokutu',
    competentAuthority: 'ODI',
    proceduralType: 'administratívne',
    possibleOutcomes: ['vrátenie VP bezodkladne po zaplatení a predložení dokladu', 'správne konanie pri neuhradení'],
    keyDeadlines: '15 dní na úhradu (iba tento prípad § 71)',
    returnOfPhysicalLicence: 'Bezodkladne po zaplatení a predložení dokladu',
    restorationOfEntitlement: 'Nebola odobratá — ide iba o fyzické zadržanie',
    legalReviewRequired: false,
  },
  {
    id: 'execution', order: 10, name: 'Exekučné a daňové konanie',
    description: 'Zadržanie VP na základe exekučného alebo daňového príkazu.',
    reason: 'execution',
    statutoryBasis: '§ 70 ods. 1 zákona č. 8/2009 Z. z. — presný odsek podľa mechanizmu',
    competentAuthority: 'ODI na základe exekučného/daňového príkazu',
    proceduralType: 'administratívne',
    possibleOutcomes: ['vrátenie po ukončení exekúcie', 'správne konanie'],
    keyDeadlines: 'Podľa exekučného konania',
    returnOfPhysicalLicence: 'Po oznámení ukončenia exekúcie/daňového konania',
    restorationOfEntitlement: 'Nebola odobratá — fyzické zadržanie',
    legalReviewRequired: false,
  },
  {
    id: 'existing_ban', order: 11, name: 'Už uložený zákaz vedenia vozidla',
    description: 'Jazda počas správneho alebo trestného zákazu; porušenie existujúceho zákazu.',
    reason: 'serious_offense',
    statutoryBasis: 'Zákaz činnosti podľa rozhodnutia; § 70 zákona č. 8/2009 Z. z.',
    competentAuthority: 'Súd / ODI podľa druhu zákazu',
    proceduralType: 'zmiešané — podľa druhu zákazu',
    possibleOutcomes: ['predĺženie zákazu', 'trestné konanie za porušenie zákazu', 'upustenie po polovici'],
    keyDeadlines: 'Dátum začiatku zákazu sa NEODVODZUJE od dátumu fyzického zadržania',
    returnOfPhysicalLicence: 'Po právoplatnosti a splnení podmienok',
    restorationOfEntitlement: 'Po uplynutí zákazu alebo právoplatnom upustení od zvyšku',
    legalReviewRequired: true,
  },
];
