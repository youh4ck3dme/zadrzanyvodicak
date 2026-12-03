import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { CaseState } from '../core/case-state';
import {
  PREVENTION_QUIZ_QUESTIONS,
  SECOND_START_CHECKLIST,
  SPECIALISTS_CATALOG,
} from '../core/legal-data';

@Component({
  selector: 'app-second-start',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, MatIconModule],
  template: `
    <div class="screen-dvh mx-auto max-w-[1200px] px-4 py-6 sm:px-6 sm:py-10 lg:py-12 space-y-10 sm:space-y-12">
      <!-- Page Header -->
      <div class="border-b border-[#E5E0D5] pb-6">
        <div class="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-600">
          <span class="font-semibold text-[#166534]">Verejnoprospešný projekt</span>
          <span aria-hidden="true">·</span>
          <span>100 % bezplatný prístup bez registrácie</span>
          <span aria-hidden="true">·</span>
          <span>Prevencia a podpora nízkopríjmových vodičov</span>
        </div>
        <h1 class="mt-2 font-serif-editorial text-2xl sm:text-3xl font-semibold text-[#0F1D36] lg:text-4xl">
          Druhý štart za volantom — bezplatná prvá pomoc, prevencia a návrat
        </h1>
        <p class="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600">
          Cieľom projektu Druhý štart za volantom je poskytnúť každému vodičovi zrozumiteľný návod po zadržaní vodičského preukazu, sprístupniť bezplatnú prvú orientáciu ľuďom s nízkym príjmom a posilniť prevenciu alkoholu a drog za volantom.
        </p>
      </div>

      <!-- Section 1: Interactive 5-Step Emergency Guide after Retention -->
      <section class="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
        <div class="lg:col-span-5">
          <span class="text-xs font-semibold uppercase tracking-wider text-[#B45309]">
            01. Bezplatný sprievodca po zadržaní
          </span>
          <h2 class="mt-1 font-serif-editorial text-2xl font-semibold text-[#0F1D36]">
            Krízový checklist od prvého dňa po kontrole
          </h2>
          <p class="mt-2 text-xs leading-relaxed text-slate-600">
            Odškrtnite si kroky, ktoré ste už absolvovali. Stav sa ukladá priamo vo vašom prehliadači a prepája sa s modulom Môj prípad.
          </p>

          <div class="mt-5 rounded-xl border border-[#E5E0D5] bg-white p-5">
            <div class="flex items-center justify-between text-xs">
              <span class="font-semibold text-[#0F1D36]">Priebeh krízového sprievodcu</span>
              <span class="font-mono-tabular font-semibold text-[#166534]">
                {{ caseState.secondStartChecklistDoneIds().length }} / {{ checklistItems.length }} splnené
              </span>
            </div>
            <div class="mt-2 h-2 w-full overflow-hidden rounded-full bg-stone-200">
              <div
                class="h-full bg-[#166534] transition-all duration-200"
                [style.width.%]="(caseState.secondStartChecklistDoneIds().length / checklistItems.length) * 100"
              ></div>
            </div>
          </div>
        </div>

        <div class="space-y-3 lg:col-span-7">
          @for (item of checklistItems; track item.id) {
            @let isDone = caseState.secondStartChecklistDoneIds().includes(item.id);
            <div
              role="button"
              tabindex="0"
              (click)="caseState.toggleSecondStartChecklist(item.id)"
              (keydown.enter)="caseState.toggleSecondStartChecklist(item.id)"
              (keydown.space)="caseState.toggleSecondStartChecklist(item.id)"
              [class]="
                isDone
                  ? 'cursor-pointer rounded-xl border border-[#166534]/40 bg-white p-5 transition-colors'
                  : 'cursor-pointer rounded-xl border border-[#E5E0D5] bg-white p-5 transition-colors hover:border-[#0F1D36]/50'
              "
            >
              <div class="flex items-start justify-between gap-4">
                <div class="flex items-start gap-3.5">
                  <span
                    aria-hidden="true"
                    class="mt-0.5 flex h-6 w-6 items-center justify-center rounded border shrink-0"
                    [class.border-[#166534]]="isDone"
                    [class.bg-[#166534]]="isDone"
                    [class.text-white]="isDone"
                    [class.border-slate-300]="!isDone"
                  >
                    @if (isDone) {
                      <mat-icon class="text-[16px]">check</mat-icon>
                    }
                  </span>
                  <div>
                    <div class="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span class="font-mono-tabular font-semibold text-[#B45309]">Krok {{ item.stepNumber }}</span>
                      <span aria-hidden="true">·</span>
                      <span>{{ item.timeframe }}</span>
                      <span aria-hidden="true">·</span>
                      <span>{{ item.legalNote }}</span>
                    </div>
                    <h3
                      class="mt-1 font-serif-editorial text-lg font-semibold text-[#0F1D36]"
                      [class.line-through]="isDone"
                    >
                      {{ item.title }}
                    </h3>
                    <p class="mt-1 text-xs leading-relaxed text-slate-600">
                      {{ item.description }}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          }
        </div>
      </section>

      <!-- Section 2: Low-Income Aid & Social Assistance -->
      <section class="border-t border-[#E5E0D5] pt-10">
        <div class="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <span class="text-xs font-semibold uppercase tracking-wider text-[#166534]">
              02. Pomoc pre vodičov s nízkym príjmom
            </span>
            <h2 class="mt-1 font-serif-editorial text-2xl font-semibold text-[#0F1D36]">
              Bezplatná prvá orientácia a znížené sadzby vyšetrení
            </h2>
          </div>
          <a
            routerLink="/odbornici"
            class="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F1D36] hover:text-[#B45309]"
          >
            <span>Zobraziť odborníkov v režime Druhý štart ({{ lowIncomeSpecialists.length }})</span>
            <mat-icon class="text-[16px]">arrow_forward</mat-icon>
          </a>
        </div>

        <div class="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
          <div class="rounded-xl border border-[#E5E0D5] bg-white p-6">
            <div class="text-xs font-semibold text-[#166534]">Štátna bezplatná právna pomoc</div>
            <h3 class="mt-1.5 font-serif-editorial text-lg font-semibold text-[#0F1D36]">
              Centrum právnej pomoci (CPP)
            </h3>
            <p class="mt-2 text-xs leading-relaxed text-slate-600">
              Občania v materiálnej núdzi (príjem do 1,4-násobku životného minima) majú nárok na bezplatné právne poradenstvo alebo ustanovenie obhajcu. Kancelárie CPP pôsobia vo všetkých krajských a vybraných okresných mestách SR.
            </p>
            <div class="mt-4 border-t border-[#E5E0D5] pt-3 font-mono-tabular text-xs text-slate-700">
              Infolinka CPP: 0650 105 100 · centrumpravnejpomoci.sk
            </div>
          </div>

          <div class="rounded-xl border border-[#E5E0D5] bg-white p-6">
            <div class="text-xs font-semibold text-[#B45309]">Splátkový kalendár pokuty</div>
            <h3 class="mt-1.5 font-serif-editorial text-lg font-semibold text-[#0F1D36]">
              Žiadosť o odklad alebo splátky pokuty
            </h3>
            <p class="mt-2 text-xs leading-relaxed text-slate-600">
              Ak vám bola v správnom konaní uložená pokuta (napr. 300 – 800 €) a jej jednorazová úhrada by ohrozila výživu rodiny, môžete požiadať dopravný inšpektorát o povolenie splátok. Riadne uhrádzanie je podmienkou pre upustenie po 1/2 zákazu.
            </p>
            <div class="mt-4 border-t border-[#E5E0D5] pt-3 text-xs text-slate-700">
              Priložte potvrdenie o príjme alebo evidencii na ÚPSVaR
            </div>
          </div>

          <div class="rounded-xl border border-[#E5E0D5] bg-white p-6">
            <div class="text-xs font-semibold text-[#0F1D36]">Partnerské ambulancie Druhý štart</div>
            <h3 class="mt-1.5 font-serif-editorial text-lg font-semibold text-[#0F1D36]">
              Psychotesty a poradenstvo na časti
            </h3>
            <p class="mt-2 text-xs leading-relaxed text-slate-600">
              V našom katalógu označujeme dopravných psychológov a advokátov, ktorí osamelým rodičom a uchádzačom o zamestnanie poskytujú zľavu 20 % alebo rozloženie poplatku za odborné poradenstvo na viacero splátok.
            </p>
            <div class="mt-4 border-t border-[#E5E0D5] pt-3 text-xs">
              <a routerLink="/odbornici" class="font-semibold text-[#B45309] hover:text-[#92400E]">
                Vyfiltrovať zapojených partnerov →
              </a>
            </div>
          </div>
        </div>
      </section>

      <!-- Section 3: Interactive Prevention Quiz & Residual Alcohol Calculator -->
      <section class="border-t border-[#E5E0D5] pt-10">
        <div class="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
          <!-- Left 7 Cols: Interactive Prevention Quiz -->
          <div class="rounded-xl border border-[#E5E0D5] bg-white p-6 shadow-xs lg:col-span-7">
            <div class="flex items-center justify-between border-b border-[#E5E0D5] pb-4">
              <div>
                <span class="text-xs font-semibold uppercase tracking-wider text-[#B45309]">
                  03. Prevencia alkoholu a drog za volantom
                </span>
                <h2 class="mt-1 font-serif-editorial text-xl font-semibold text-[#0F1D36]">
                  Interaktívny test: Poznáte zákonné limity a odbúravanie?
                </h2>
              </div>
              <span class="font-mono-tabular text-xs font-semibold text-[#0F1D36]">
                Skóre: {{ correctAnswersCount() }} / {{ quizQuestions.length }}
              </span>
            </div>

            <div class="mt-5 space-y-6">
              @for (q of quizQuestions; track q.id; let qi = $index) {
                @let selectedOpt = selectedAnswers()[q.id];
                <div class="border-b border-[#E5E0D5] pb-5 last:border-b-0 last:pb-0">
                  <div class="text-sm font-semibold text-[#0F1D36]">
                    {{ qi + 1 }}. {{ q.question }}
                  </div>
                  <div class="mt-3 space-y-2">
                    @for (opt of q.options; track opt; let oi = $index) {
                      <button
                        type="button"
                        (click)="answerQuiz(q.id, oi)"
                        [class]="getQuizOptionClass(q.id, oi, q.correctIndex)"
                      >
                        <span>{{ opt }}</span>
                      </button>
                    }
                  </div>
                  @if (selectedOpt !== undefined) {
                    <div
                      class="mt-3 rounded-lg p-3 text-xs leading-relaxed"
                      [class.bg-emerald-50]="selectedOpt === q.correctIndex"
                      [class.text-[#166534]]="selectedOpt === q.correctIndex"
                      [class.bg-amber-50]="selectedOpt !== q.correctIndex"
                      [class.text-[#92400E]]="selectedOpt !== q.correctIndex"
                    >
                      <strong>
                        {{ selectedOpt === q.correctIndex ? 'Správne:' : 'Vysvetlenie:' }}
                      </strong>
                      {{ q.explanation }}
                    </div>
                  }
                </div>
              }
            </div>
            <div class="mt-5 border-t border-[#E5E0D5] pt-4 flex flex-wrap items-center justify-between gap-3 text-xs">
              <span class="text-slate-600">Chcete si overiť odbúravanie po večernom pití po hodinách?</span>
              <a
                routerLink="/alkohol-kalkulacka"
                class="inline-flex items-center gap-1 font-semibold text-[#B45309] hover:text-[#92400E]"
              >
                <span>Otvoriť Kalkulačku zostatkového alkoholu</span>
                <mat-icon class="text-[16px]">arrow_forward</mat-icon>
              </a>
            </div>
          </div>

          <!-- Right 5 Cols: Safe Alternative Transport Database & Rights Guide -->
          <div class="space-y-6 lg:col-span-5">
            <div class="rounded-xl border border-[#E5E0D5] bg-white p-6 shadow-xs">
              <div class="flex items-center justify-between gap-2">
                <span class="text-xs font-semibold uppercase tracking-wider text-[#0F1D36]">
                  04. Databáza bezpečných možností dopravy
                </span>
                <a
                  routerLink="/riesenia"
                  class="text-xs font-semibold text-[#B45309] hover:text-[#92400E] whitespace-nowrap shrink-0"
                >
                  Celý prehľad P2 →
                </a>
              </div>
              <h2 class="mt-1 font-serif-editorial text-xl font-semibold text-[#0F1D36]">
                Ako bezpečne dochádzať počas zadržania preukazu
              </h2>
              <p class="mt-1 text-xs text-slate-600">
                Jazda v čase zadržania vodičského preukazu vedie k trestnému činu marenia výkonu úradného rozhodnutia (§ 348 TZ). Využite legálne alternatívy:
              </p>

              <div class="mt-4 divide-y divide-[#E5E0D5] text-xs">
                <div class="py-3">
                  <div class="font-semibold text-[#0F1D36]">Integrované dopravné systémy (IDS BK, IDS Východ, Žilina)</div>
                  <p class="mt-0.5 text-slate-600">
                    Predplatné mesačné alebo štvrťročné lístky kombinujúce vlak, prímestský autobus a MHD so zľavou až 50 % oproti jednorazovým cestovným lístkom.
                  </p>
                </div>
                <div class="py-3">
                  <div class="font-semibold text-[#0F1D36]">ZSSK — Regionálne vlaky a traťové predplatné</div>
                  <p class="mt-0.5 text-slate-600">
                    Týždenné a mesačné traťové lístky na dochádzanie do zamestnania s garanciou prestupových uzlov.
                  </p>
                </div>
                <div class="py-3">
                  <div class="font-semibold text-[#0F1D36]">Drink & Drive / Odvoz vášho vozidla domov</div>
                  <p class="mt-0.5 text-slate-600">
                    Ak ste požili alkohol alebo vám bol na mieste zadržaný preukaz bez povolenia jazdy, využite profesionálneho náhradného vodiča alebo asistenčný odťah z PZP.
                  </p>
                </div>
                <div class="py-3">
                  <div class="font-semibold text-[#0F1D36]">Mikromobilita a e-bicykle do 25 km/h</div>
                  <p class="mt-0.5 text-slate-600">
                    Bicykel s pomocným elektrickým motorčekom do 250 W a 25 km/h nevyžaduje vodičské oprávnenie (platí nulová tolerancia alkoholu v zastavanom území).
                  </p>
                </div>
              </div>
            </div>

            <!-- Practical Legal Rights Digest -->
            <div class="rounded-xl border border-[#E5E0D5] bg-[#0F1D36] p-6 text-white">
              <div class="text-xs font-semibold uppercase tracking-wider text-amber-400">
                05. Práva a povinnosti vodiča pri kontrole
              </div>
              <h3 class="mt-1 font-serif-editorial text-lg font-semibold">
                Tri fakty, ktoré by mal poznať každý vodič na Slovensku
              </h3>
              <ul class="mt-3 space-y-2.5 text-xs leading-relaxed text-stone-200">
                <li>
                  <strong class="text-white">1. Potvrdenie o zadržaní:</strong> Policajt vám musí vydať potvrdenie a preukaz odoslať dopravnému inšpektorátu najneskôr nasledujúci pracovný deň.
                </li>
                <li>
                  <strong class="text-white">2. Kontrolná dychová skúška alebo odber krvi:</strong> Pri pochybnostiach o výsledku dychovej skúšky máte právo požiadať o lekárske vyšetrenie odberom krvi.
                </li>
                <li>
                  <strong class="text-white">3. Zánik dôvodov zadržania:</strong> Orgán PZ je povinný v každom štádiu konania skúmať, či dôvody zadržania trvajú; ak pominú, preukaz musí bezodkladne vrátiť.
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>
    </div>
  `,
})
export class SecondStartPage {
  readonly caseState = inject(CaseState);
  readonly checklistItems = SECOND_START_CHECKLIST;
  readonly quizQuestions = PREVENTION_QUIZ_QUESTIONS;
  readonly lowIncomeSpecialists = SPECIALISTS_CATALOG.filter((s) => s.lowIncomeFriendly);

  readonly selectedAnswers = signal<Record<string, number>>({});

  readonly correctAnswersCount = computed(() => {
    const ans = this.selectedAnswers();
    return this.quizQuestions.filter((q) => ans[q.id] === q.correctIndex).length;
  });

  answerQuiz(questionId: string, optionIndex: number): void {
    this.selectedAnswers.update((prev) => ({
      ...prev,
      [questionId]: optionIndex,
    }));
  }

  getQuizOptionClass(questionId: string, optionIndex: number, correctIndex: number): string {
    const selected = this.selectedAnswers()[questionId];
    const base =
      'flex w-full items-center justify-between rounded-lg border px-3.5 py-2.5 text-left text-xs transition-colors ';
    if (selected === undefined) {
      return base + 'border-[#E5E0D5] bg-[#FBF9F5] text-[#0F1D36] hover:border-[#0F1D36]';
    }
    if (optionIndex === correctIndex) {
      return base + 'border-[#166534] bg-emerald-50 font-semibold text-[#166534]';
    }
    if (selected === optionIndex) {
      return base + 'border-[#991B1B] bg-red-50 font-semibold text-[#991B1B]';
    }
    return base + 'border-[#E5E0D5] bg-white text-slate-500';
  }
}
