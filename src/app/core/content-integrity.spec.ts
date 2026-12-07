import { GENERATED_GUIDES } from './generated-guides';
import { PREVENTION_QUIZ_QUESTIONS } from './legal-data';

/**
 * Regresná ochrana obsahu: žiadny verejný text nesmie prezentovať
 * číselnú hodnotu alkoholu ako automatickú trestnú hranicu ani
 * zamieňať § 70 ods. 4 (dočasná jazda) s § 70 ods. 7 (lehota na rozhodnutie).
 */
describe('content integrity — žiadne zavádzajúce právne tvrdenia v generovanom obsahu', () => {
  it('všetky generované návody: žiadna "trestná hranica" podľa čísla', () => {
    for (const g of GENERATED_GUIDES) {
      expect(g.body).not.toMatch(/nad\s*1\s*‰[^.]{0,40}§\s*289/s);
      expect(g.body).not.toMatch(/0,48\s*mg\/l[^.]{0,60}trestn/);
      expect(g.body).not.toMatch(/automaticky\s*trestn[ýý]\s*čin/i);
    }
  });

  it('návod prvych-15-dni: lehota na rozhodnutie je citovaná ako § 70 ods. 7, nie ods. 4', () => {
    const g = GENERATED_GUIDES.find((x) => x.slug === 'prvych-15-dni-po-zadzani');
    expect(g).toBeDefined();
    expect(g!.body).toContain('§ 70 ods. 7');
    // § 70 ods. 4 sa môže vyskytnúť iba v kontexte dočasnej jazdy, nie ako lehota na rozhodnutie
    expect(g!.body).not.toMatch(/rozhodnutie o zadržaní podľa § 70 ods\. 4/);
  });

  it('prevention quiz: žiadna otázka ani vysvetlenie netvrdí numerický prah § 289 ako automatický', () => {
    for (const q of PREVENTION_QUIZ_QUESTIONS) {
      const all = [q.question, ...q.options, q.explanation ?? ''].join(' ');
      expect(all).not.toMatch(/prah trestn[ého] činu/i);
      expect(all).not.toMatch(/0,48\s*mg\/l[^.]{0,80}(predstavuje|je|hranica)/i);
    }
    // správna odpoveď musí byť individuálne posúdenie, nie číslo
    const q1 = PREVENTION_QUIZ_QUESTIONS[0];
    expect(q1.options[q1.correctIndex]).toMatch(/individuálne/);
  });
});
