import { ChangeDetectionStrategy, Component, inject, output, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { CaseState } from '../core/case-state';
import { PwaService } from '../core/pwa.service';

export type FooterInfoSection = 'about' | 'contact' | 'legal' | 'privacy';

interface SocialHandle {
  readonly id: string;
  readonly platform: string;
  readonly handle: string;
  readonly url: string;
  readonly ariaLabel: string;
  readonly svgPath: string;
}

const SOCIAL_HANDLES: readonly SocialHandle[] = [
  {
    id: 'facebook',
    platform: 'Facebook',
    handle: '@zadrzanyvodicak.sk',
    url: 'https://facebook.com/zadrzanyvodicak.sk',
    ariaLabel: 'Facebook profil zadrzanyvodicak.sk',
    svgPath:
      'M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z',
  },
  {
    id: 'instagram',
    platform: 'Instagram',
    handle: '@zadrzanyvodicak.sk',
    url: 'https://instagram.com/zadrzanyvodicak.sk',
    ariaLabel: 'Instagram profil zadrzanyvodicak.sk',
    svgPath:
      'M7.5 2h9A5.5 5.5 0 0 1 22 7.5v9a5.5 5.5 0 0 1-5.5 5.5h-9A5.5 5.5 0 0 1 2 16.5v-9A5.5 5.5 0 0 1 7.5 2zm4.5 5a5 5 0 1 0 0 10 5 5 0 0 0 0-10zm6.25-.75a1.25 1.25 0 1 0 0 2.5 1.25 1.25 0 0 0 0-2.5z',
  },
  {
    id: 'linkedin',
    platform: 'LinkedIn',
    handle: '/company/zadrzanyvodicak-sk',
    url: 'https://linkedin.com/company/zadrzanyvodicak-sk',
    ariaLabel: 'LinkedIn profil zadrzanyvodicak.sk',
    svgPath:
      'M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6zM2 9h4v12H2zM4 4a2 2 0 1 1 0 4 2 2 0 0 1 0-4z',
  },
  {
    id: 'x',
    platform: 'X (Twitter)',
    handle: '@zadrzanyvodicak',
    url: 'https://x.com/zadrzanyvodicak',
    ariaLabel: 'Profil X (Twitter) @zadrzanyvodicak',
    svgPath:
      'M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z',
  },
];

@Component({
  selector: 'app-footer',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, MatIconModule],
  template: `
    <footer
      aria-label="Päta portálu zadrzanyvodicak.sk"
      class="no-print border-t border-[#E5E0D5] bg-white pt-10 pb-[max(2.25rem,env(safe-area-inset-bottom))] text-xs text-slate-600"
    >
      <div class="mx-auto max-w-[1200px] px-4 sm:px-6">
        <!-- Main 4-Column Structural Footer Grid -->
        <div class="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-12 lg:gap-8">
          <!-- Column 1: Brand Identity, Independence & PWA (4 cols) -->
          <div class="lg:col-span-4 space-y-3.5">
            <a routerLink="/" class="inline-flex items-center gap-2.5 group">
              <img
                src="/brand/logo-mark.svg"
                alt="Logo zadrzanyvodicak.sk"
                width="34"
                height="34"
                class="h-8.5 w-8.5 rounded-full shrink-0 transition-transform duration-200 group-hover:scale-[1.03]"
              />
              <span class="font-serif-editorial text-lg font-bold text-[#0F1D36]">
                zadrzanyvodicak<span class="text-[#B45309]">.sk</span>
              </span>
            </a>

            <p class="max-w-sm leading-relaxed text-slate-600">
              Nezávislá slovenská digitálna platforma na riešenie situácií vodičov po zadržaní vodičského preukazu. Portál nie je prepojený s Policajným zborom SR ani Ministerstvom vnútra SR.
            </p>

            <div class="flex flex-wrap items-center gap-2.5 pt-1">
              @if (!pwa.isStandalone()) {
                <button
                  type="button"
                  (click)="installRequested.emit()"
                  class="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E0D5] bg-[#FBF9F5] px-3 py-1.5 text-xs font-semibold text-[#0F1D36] transition-colors hover:border-[#0F1D36]"
                >
                  <mat-icon class="text-[15px] text-[#B45309]">install_mobile</mat-icon>
                  <span>Nainštalovať aplikáciu (PWA)</span>
                </button>
              } @else {
                <span class="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#166534]">
                  <mat-icon class="text-[15px]">verified</mat-icon>
                  <span>Spustené ako aplikácia</span>
                </span>
              }

              <a
                routerLink="/druhy-start"
                fragment="banery"
                class="inline-flex items-center gap-1 text-xs font-semibold text-[#B45309] hover:text-[#92400E] hover:underline underline-offset-4"
              >
                <mat-icon class="text-[15px]">collections</mat-icon>
                <span>Media Kit & banery</span>
              </a>
            </div>
          </div>

          <!-- Column 2: Key Application Sections (3 cols) -->
          <div class="lg:col-span-3">
            <div class="text-xs font-semibold uppercase tracking-wider text-[#0F1D36]">
              Nástroje a sekcie
            </div>
            <ul class="mt-3 space-y-2">
              <li>
                <a routerLink="/kalkulacka" class="hover:text-[#0F1D36] hover:underline underline-offset-4">
                  Kalkulačka vrátenia vodičáku
                </a>
              </li>
              <li>
                <a routerLink="/alkohol-kalkulacka" class="hover:text-[#0F1D36] hover:underline underline-offset-4">
                  Kalkulačka zostatkového alkoholu
                </a>
              </li>
              <li>
                <a routerLink="/dokumenty" class="hover:text-[#0F1D36] hover:underline underline-offset-4">
                  Generátor žiadostí a odvolaní (9–19 €)
                </a>
              </li>
              <li>
                <a routerLink="/odbornici" class="hover:text-[#0F1D36] hover:underline underline-offset-4">
                  Katalóg odborníkov & Advokáti
                </a>
              </li>
              <li>
                <a routerLink="/sluzby" class="hover:text-[#0F1D36] hover:underline underline-offset-4">
                  Kompletný servis (49–99 €)
                </a>
              </li>
              <li>
                <a routerLink="/poradna" class="hover:text-[#0F1D36] hover:underline underline-offset-4">
                  SEO poradňa a sprievodcovia
                </a>
              </li>
              <li>
                <a routerLink="/riesenia" class="hover:text-[#0F1D36] hover:underline underline-offset-4">
                  Testery & náhradná doprava (P2)
                </a>
              </li>
              <li>
                <a routerLink="/druhy-start" class="hover:text-[#0F1D36] hover:underline underline-offset-4">
                  Projekt Druhý štart za volantom
                </a>
              </li>
            </ul>
          </div>

          <!-- Column 3: About, Contact & Legal Notice Links (2.5 -> 2 cols) -->
          <div class="lg:col-span-2">
            <div class="text-xs font-semibold uppercase tracking-wider text-[#0F1D36]">
              Informácie
            </div>
            <ul class="mt-3 space-y-2">
              <li>
                <button
                  type="button"
                  (click)="openSection('about')"
                  class="inline-flex items-center gap-1.5 text-left font-medium text-slate-600 hover:text-[#0F1D36] hover:underline underline-offset-4"
                >
                  <mat-icon class="text-[14px] text-[#B45309]">info</mat-icon>
                  <span>O portáli (About)</span>
                </button>
              </li>
              <li>
                <button
                  type="button"
                  (click)="openSection('contact')"
                  class="inline-flex items-center gap-1.5 text-left font-medium text-slate-600 hover:text-[#0F1D36] hover:underline underline-offset-4"
                >
                  <mat-icon class="text-[14px] text-[#B45309]">mail</mat-icon>
                  <span>Kontakt (Contact)</span>
                </button>
              </li>
              <li>
                <button
                  type="button"
                  (click)="openSection('legal')"
                  class="inline-flex items-center gap-1.5 text-left font-medium text-slate-600 hover:text-[#0F1D36] hover:underline underline-offset-4"
                >
                  <mat-icon class="text-[14px] text-[#B45309]">gavel</mat-icon>
                  <span>Právne upozornenie (Legal Notice)</span>
                </button>
              </li>
              <li>
                <button
                  type="button"
                  (click)="openSection('privacy')"
                  class="inline-flex items-center gap-1.5 text-left font-medium text-slate-600 hover:text-[#0F1D36] hover:underline underline-offset-4"
                >
                  <mat-icon class="text-[14px] text-[#B45309]">shield</mat-icon>
                  <span>Ochrana súkromia & GDPR</span>
                </button>
              </li>
              <li>
                <a
                  routerLink="/moj-pripad"
                  class="inline-flex items-center gap-1.5 font-medium text-slate-600 hover:text-[#0F1D36] hover:underline underline-offset-4"
                >
                  <mat-icon class="text-[14px] text-[#0F1D36]">folder_special</mat-icon>
                  <span>Môj prípad</span>
                </a>
              </li>
              <li>
                <a
                  routerLink="/druhy-start"
                  fragment="banery"
                  class="inline-flex items-center gap-1.5 font-medium text-slate-600 hover:text-[#0F1D36] hover:underline underline-offset-4"
                >
                  <mat-icon class="text-[14px] text-[#0F1D36]">download</mat-icon>
                  <span>Logo a banery</span>
                </a>
              </li>
            </ul>
          </div>

          <!-- Column 4: Social Media Handles & Direct Desk Contact (3 cols) -->
          <div class="lg:col-span-3 space-y-4">
            <div>
              <div class="text-xs font-semibold uppercase tracking-wider text-[#0F1D36]">
                Sociálne siete a kontakt
              </div>
              <p class="mt-1.5 text-[11px] leading-relaxed text-slate-500">
                Sledujte legislatívne novinky pre vodičov a preventívnu kampaň Druhý štart:
              </p>
            </div>

            <!-- Social Media Handles List -->
            <ul class="space-y-2" aria-label="Profily na sociálnych sieťach">
              @for (soc of socialHandles; track soc.id) {
                <li>
                  <a
                    [href]="soc.url"
                    target="_blank"
                    rel="noopener noreferrer"
                    [attr.aria-label]="soc.ariaLabel"
                    class="flex items-center justify-between gap-2 rounded-lg border border-[#E5E0D5] bg-[#FBF9F5] px-3 py-1.5 transition-colors hover:border-[#0F1D36] hover:bg-white group"
                  >
                    <span class="inline-flex items-center gap-2 font-medium text-[#0F1D36]">
                      <svg
                        viewBox="0 0 24 24"
                        width="14"
                        height="14"
                        fill="currentColor"
                        aria-hidden="true"
                        class="text-[#0F1D36] transition-colors group-hover:text-[#B45309] shrink-0"
                      >
                        <path [attr.d]="soc.svgPath" />
                      </svg>
                      <span>{{ soc.platform }}</span>
                    </span>
                    <span class="font-mono-tabular text-[11px] text-slate-500 group-hover:text-[#B45309]">
                      {{ soc.handle }}
                    </span>
                  </a>
                </li>
              }
            </ul>

            <!-- Quick Editorial Contact Card -->
            <div class="rounded-lg border border-[#E5E0D5] bg-[#FBF9F5] p-3 text-[11px]">
              <div class="flex items-center justify-between gap-2">
                <span class="font-semibold text-[#0F1D36]">Redakcia & podpora:</span>
                <span class="font-mono-tabular text-slate-500">Po–Pi 08:00–17:00</span>
              </div>
              <button
                type="button"
                (click)="copyEmail('info@zadrzanyvodicak.sk')"
                class="mt-1 inline-flex items-center gap-1 font-mono-tabular font-semibold text-[#B45309] hover:text-[#92400E]"
              >
                <mat-icon class="text-[14px]">content_copy</mat-icon>
                <span>info&#64;zadrzanyvodicak.sk</span>
              </button>
            </div>
          </div>
        </div>

        <!-- Expandable Interactive Panel for About / Contact / Legal Notice / Privacy -->
        @if (activeSection()) {
          <div
            role="region"
            aria-live="polite"
            class="mt-8 rounded-xl border border-[#0F1D36]/20 bg-[#FBF9F5] p-5 sm:p-6 shadow-xs"
          >
            <div class="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E0D5] pb-3.5">
              <div class="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  (click)="openSection('about')"
                  [class]="
                    activeSection() === 'about'
                      ? 'rounded-md bg-[#0F1D36] px-3 py-1.5 text-xs font-semibold text-white'
                      : 'rounded-md bg-white px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-[#0F1D36]'
                  "
                >
                  O portáli (About)
                </button>
                <button
                  type="button"
                  (click)="openSection('contact')"
                  [class]="
                    activeSection() === 'contact'
                      ? 'rounded-md bg-[#0F1D36] px-3 py-1.5 text-xs font-semibold text-white'
                      : 'rounded-md bg-white px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-[#0F1D36]'
                  "
                >
                  Kontakt (Contact)
                </button>
                <button
                  type="button"
                  (click)="openSection('legal')"
                  [class]="
                    activeSection() === 'legal'
                      ? 'rounded-md bg-[#0F1D36] px-3 py-1.5 text-xs font-semibold text-white'
                      : 'rounded-md bg-white px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-[#0F1D36]'
                  "
                >
                  Právne upozornenie (Legal Notice)
                </button>
                <button
                  type="button"
                  (click)="openSection('privacy')"
                  [class]="
                    activeSection() === 'privacy'
                      ? 'rounded-md bg-[#0F1D36] px-3 py-1.5 text-xs font-semibold text-white'
                      : 'rounded-md bg-white px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-[#0F1D36]'
                  "
                >
                  Ochrana súkromia & GDPR
                </button>
              </div>

              <button
                type="button"
                (click)="closeSection()"
                class="inline-flex items-center gap-1 rounded-md border border-[#E5E0D5] bg-white px-2.5 py-1 text-xs font-semibold text-slate-600 hover:text-[#0F1D36]"
              >
                <mat-icon class="text-[15px]">close</mat-icon>
                <span>Zavrieť</span>
              </button>
            </div>

            @switch (activeSection()) {
              @case ('about') {
                <div class="mt-4 grid grid-cols-1 gap-6 md:grid-cols-12">
                  <div class="md:col-span-7 space-y-2">
                    <div class="text-xs font-semibold uppercase tracking-wider text-[#B45309]">
                      O portáli zadrzanyvodicak.sk (About)
                    </div>
                    <h3 class="font-serif-editorial text-lg font-semibold text-[#0F1D36]">
                      Nezávislý slovenský sprievodca od prvého dňa po zadržaní vodičského preukazu
                    </h3>
                    <p class="leading-relaxed text-slate-600">
                      Platforma <strong>zadrzanyvodicak.sk</strong> vznikla s cieľom vniesť prehľadnosť, zákonnú presnosť a ľudskú dôstojnosť do stresovej situácie po zadržaní vodičského preukazu. Spájame bezplatnú diagnostiku lehôt, prípravu administratívnych podaní, overený katalóg dopravných advokátov a psychológov a verejnoprospešnú iniciatívu <em>Druhý štart za volantom</em>.
                    </p>
                  </div>
                  <div class="md:col-span-5 rounded-lg border border-[#E5E0D5] bg-white p-4 space-y-2">
                    <div class="font-semibold text-[#0F1D36]">Tri piliere našej práce:</div>
                    <ul class="space-y-1.5 text-slate-600">
                      <li><strong>1. Presnosť podľa práva SR:</strong> Zákon č. 8/2009 Z. z., zákon č. 372/1990 Zb. a Trestný zákon č. 300/2005 Z. z.</li>
                      <li><strong>2. Bez falošných sľubov:</strong> Nikdy nesľubujeme zaručené vrátenie preukazu mimo zákonného rámca.</li>
                      <li><strong>3. Súkromie na prvom mieste:</strong> Lokálny režim bez registrácie alebo šifrovaná synchronizácia v cloude.</li>
                    </ul>
                  </div>
                </div>
              }
              @case ('contact') {
                <div class="mt-4 grid grid-cols-1 gap-6 md:grid-cols-12">
                  <div class="md:col-span-6 space-y-2">
                    <div class="text-xs font-semibold uppercase tracking-wider text-[#B45309]">
                      Kontaktné údaje (Contact)
                    </div>
                    <h3 class="font-serif-editorial text-lg font-semibold text-[#0F1D36]">
                      Spojte sa s koordináciou portálu alebo partnerskou sieťou
                    </h3>
                    <p class="leading-relaxed text-slate-600">
                      Pre otázky k fungovaniu portálu, Kompletnému servisu (49–99 €) alebo zapojeniu vašej advokátskej kancelárie či psychologickej ambulancie do katalógu nás kontaktujte e-mailom alebo cez formulár v sekcii Odborníci.
                    </p>
                    <div class="pt-2 flex flex-wrap gap-2">
                      <a
                        routerLink="/odbornici"
                        (click)="closeSection()"
                        class="inline-flex items-center gap-1.5 rounded-lg bg-[#0F1D36] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#182B4D]"
                      >
                        <mat-icon class="text-[15px]">handshake</mat-icon>
                        <span>Advokátsky matching</span>
                      </a>
                      <a
                        routerLink="/sluzby"
                        (click)="closeSection()"
                        class="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E0D5] bg-white px-3.5 py-2 text-xs font-semibold text-[#0F1D36] hover:border-[#0F1D36]"
                      >
                        <mat-icon class="text-[15px]">support_agent</mat-icon>
                        <span>Kompletný servis</span>
                      </a>
                    </div>
                  </div>
                  <div class="md:col-span-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div class="rounded-lg border border-[#E5E0D5] bg-white p-3.5">
                      <div class="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Všeobecná podpora</div>
                      <div class="mt-1 font-mono-tabular font-semibold text-[#0F1D36]">info&#64;zadrzanyvodicak.sk</div>
                      <div class="mt-1 text-[11px] text-slate-500">Odpovedáme v pracovných dňoch do 24 h</div>
                    </div>
                    <div class="rounded-lg border border-[#E5E0D5] bg-white p-3.5">
                      <div class="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Pre advokátov a psychológov</div>
                      <div class="mt-1 font-mono-tabular font-semibold text-[#0F1D36]">partneri&#64;zadrzanyvodicak.sk</div>
                      <div class="mt-1 text-[11px] text-slate-500">Overenie registrácie SAK / SKP / SLK</div>
                    </div>
                  </div>
                </div>
              }
              @case ('legal') {
                <div class="mt-4 space-y-2">
                  <div class="text-xs font-semibold uppercase tracking-wider text-[#B45309]">
                    Právne upozornenie a vymedzenie služieb (Legal Notice)
                  </div>
                  <h3 class="font-serif-editorial text-lg font-semibold text-[#0F1D36]">
                    Rozdiel medzi informatívnym výpočtom, administratívnym vzorom a advokátskou službou
                  </h3>
                  <p class="leading-relaxed text-slate-600">
                    Výstupy kalkulačky vrátenia vodičského preukazu, kalkulačky zostatkového alkoholu, sprievodcov v SEO poradni a všeobecné administratívne vzory majú informatívny a podporný charakter podľa zákona č. 8/2009 Z. z. o cestnej premávke, zákona č. 372/1990 Zb. o priestupkoch a zákona č. 300/2005 Z. z. (Trestný zákon). Samotná prevádzka portálu <strong>zadrzanyvodicak.sk</strong> nepredstavuje poskytovanie právnych služieb podľa zákona č. 586/2003 Z. z. o advokácii. Individuálne právne poradenstvo, kontrolu odvolaní a obhajobu v trestnom konaní (§ 289 TZ) poskytujú výlučne nezávislí advokáti zapísaní v Slovenskej advokátskej komore (SAK).
                  </p>
                </div>
              }
              @case ('privacy') {
                <div class="mt-4 space-y-2">
                  <div class="text-xs font-semibold uppercase tracking-wider text-[#B45309]">
                    Ochrana súkromia a spracúvanie údajov (GDPR)
                  </div>
                  <h3 class="font-serif-editorial text-lg font-semibold text-[#0F1D36]">
                    Lokálny režim v prehliadači a voliteľná synchronizácia cez Firebase Firestore
                  </h3>
                  <p class="leading-relaxed text-slate-600">
                    Portál uplatňuje princíp minimalizácie údajov. Všetky výpočty v kalkulačkách a pracovná časová os v module <strong>Môj prípad</strong> fungujú predvolene lokálne vo vašom zariadení (LocalStorage) bez nutnosti registrácie a môžete ich kedykoľvek jedným kliknutím vymazať alebo exportovať do JSON. Ak sa dobrovoľne prihlásite účtom Google alebo odošlete kvalifikovaný dopyt na odborníka, údaje sú prenášané šifrovane a uložené v zabezpečenej databáze Google Cloud / Firebase Firestore s prísnymi pravidlami prístupu viazanými na váš účet.
                  </p>
                </div>
              }
            }
          </div>
        }

        <!-- Bottom Legal & Copyright Bar -->
        <div class="mt-8 flex flex-col justify-between gap-3 border-t border-[#E5E0D5] pt-6 text-[11px] text-slate-500 sm:flex-row sm:items-center">
          <div class="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span class="font-semibold text-[#0F1D36]">© 2026 zadrzanyvodicak.sk</span>
            <span aria-hidden="true">·</span>
            <span>Všetky práva vyhradené</span>
            <span aria-hidden="true">·</span>
            <span>Legislatívny rámec SR (2026)</span>
          </div>

          <div class="flex flex-wrap items-center gap-3">
            <button
              type="button"
              (click)="openSection('about')"
              class="hover:text-[#0F1D36] underline-offset-4 hover:underline"
            >
              O portáli
            </button>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              (click)="openSection('contact')"
              class="hover:text-[#0F1D36] underline-offset-4 hover:underline"
            >
              Kontakt
            </button>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              (click)="openSection('legal')"
              class="hover:text-[#0F1D36] underline-offset-4 hover:underline"
            >
              Právne upozornenie
            </button>
            <span aria-hidden="true">·</span>
            <a
              routerLink="/admin"
              class="text-slate-500 hover:text-[#0F1D36] underline-offset-4 hover:underline"
            >
              Správa dopytov (Admin)
            </a>
          </div>
        </div>
      </div>
    </footer>
  `,
})
export class AppFooter {
  readonly pwa = inject(PwaService);
  private readonly caseState = inject(CaseState);

  readonly installRequested = output<void>();
  readonly socialHandles = SOCIAL_HANDLES;
  readonly activeSection = signal<FooterInfoSection | null>(null);

  openSection(section: FooterInfoSection): void {
    this.activeSection.update((curr) => (curr === section ? null : section));
  }

  closeSection(): void {
    this.activeSection.set(null);
  }

  copyEmail(email: string): void {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(email);
      this.caseState.showNotification(`E-mailová adresa ${email} bola skopírovaná do schránky.`);
    }
  }
}
