import { ChangeDetectionStrategy, Component, computed, inject, PLATFORM_ID, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { SeoMeta } from '../core/seo-meta';
import { LEGAL_GUIDES } from '../core/seo-content';
import { GENERATED_GUIDES, GeneratedGuide } from '../core/generated-guides';

interface CatalogItem {
  slug: string;
  title: string;
  description: string;
  category: string;
  categoryLabel: string;
  updatedAt: string;
  readTimeMinutes: number;
  source: 'navod' | 'clanok';
  link: string[];
}

const PROGRESS_KEY = 'zv:navod-progress';

@Component({
  selector: 'app-navody',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, MatIconModule],
  template: `
    <div class="mx-auto max-w-[1200px] px-4 py-8 sm:px-6 sm:py-12">
      <div class="border-b border-[#E5E0D5] pb-6">
        <div class="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-600">
          <span class="font-semibold text-[#B45309]">Krok za krokom</span>
          <span aria-hidden="true">·</span>
          <span>Interaktívne návody aj odborné články na jednom mieste</span>
        </div>
        <h1 class="mt-3 font-serif-editorial text-3xl font-semibold tracking-tight text-[#0F1D36] sm:text-4xl">
          Návody po zadržaní vodičáku krok za krokom
        </h1>
        <p class="mt-3 max-w-3xl text-sm leading-relaxed text-slate-600 sm:text-base">
          Interaktívne návody s ukladaním postupu a kompletná poradňa k zadržaniu vodičského preukazu:
          alkohol pod aj nad 1 ‰, bloková pokuta, psychotesty, vrátanie po polovici zákazu.
        </p>
        <div class="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">
          <label class="relative w-full sm:max-w-sm">
            <mat-icon class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[18px] text-slate-400">search</mat-icon>
            <input
              type="search"
              [value]="searchQuery()"
              (input)="onSearch($event)"
              placeholder="Hľadať v návodoch…"
              class="w-full rounded-lg border border-[#E5E0D5] bg-white py-2.5 pl-9 pr-3 text-sm text-[#0F1D36] placeholder:text-slate-400 focus:border-[#B45309] focus:outline-none"
            />
          </label>
          <div class="flex flex-wrap gap-2">
            @for (cat of categories; track cat.value) {
              <button
                type="button"
                (click)="selectedCategory.set(cat.value)"
                class="rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors"
                [class]="selectedCategory() === cat.value
                  ? 'border-[#B45309] bg-[#B45309] text-white'
                  : 'border-[#E5E0D5] bg-white text-slate-600 hover:border-[#B45309]/50'"
              >
                {{ cat.label }}
              </button>
            }
          </div>
        </div>
      </div>

      <div class="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        @for (item of filteredItems(); track item.source + item.slug) {
          <a
            [routerLink]="item.link"
            class="group flex flex-col justify-between rounded-xl border border-[#E5E0D5] bg-white p-5 shadow-xs transition-shadow hover:shadow-md"
          >
            <div>
              <div class="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider">
                <span
                  class="rounded-full px-2 py-0.5"
                  [class]="item.source === 'navod' ? 'bg-[#B45309]/10 text-[#B45309]' : 'bg-[#0F1D36]/5 text-[#0F1D36]'"
                >
                  {{ item.source === 'navod' ? 'Interaktívny návod' : 'Článok' }}
                </span>
                <span class="text-slate-500">{{ item.categoryLabel }}</span>
              </div>
              <h2 class="mt-3 font-serif-editorial text-lg font-semibold leading-snug text-[#0F1D36] group-hover:text-[#B45309]">
                {{ item.title }}
              </h2>
              <p class="mt-2 text-sm leading-relaxed text-slate-600 line-clamp-3">{{ item.description }}</p>
            </div>
            <div class="mt-4 flex items-center justify-between border-t border-[#E5E0D5] pt-3 text-xs text-slate-500">
              <span>{{ item.readTimeMinutes }} min čítania · aktualizované {{ item.updatedAt }}</span>
              @if (progressOf(item.slug); as p) {
                <span class="font-semibold text-[#B45309]">Pokračovať ({{ p.done }}/{{ p.total }})</span>
              }
            </div>
          </a>
        } @empty {
          <p class="col-span-full text-sm text-slate-500">Nič sa nenašlo. Skúste zmeniť filter alebo vyhľadávanie.</p>
        }
      </div>
    </div>
  `,
})
export class NavodyPage {
  private readonly seoMeta = inject(SeoMeta);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly isBrowser = isPlatformBrowser(this.platformId);

  readonly selectedCategory = signal<string>('all');
  readonly searchQuery = signal<string>('');

  readonly categories = [
    { value: 'all', label: 'Všetko' },
    { value: 'alkohol', label: 'Alkohol & § 289 TZ' },
    { value: 'lehoty', label: 'Lehôty a konanie' },
    { value: 'psychotesty', label: 'Psychotesty' },
    { value: 'pokuty', label: 'Pokuty & § 71' },
  ];

  readonly items: CatalogItem[] = [
    ...GENERATED_GUIDES.map((g: GeneratedGuide) => ({
      slug: g.slug,
      title: g.title,
      description: g.description,
      category: g.category,
      categoryLabel: g.categoryLabel,
      updatedAt: g.updatedAt,
      readTimeMinutes: g.readTimeMinutes,
      source: 'navod' as const,
      link: ['/navody', g.slug],
    })),
    ...LEGAL_GUIDES.map((g) => ({
      slug: g.slug,
      title: g.title,
      description: g.metaDescription,
      category: g.category as string,
      categoryLabel: g.categoryLabel,
      updatedAt: g.updatedLabel,
      readTimeMinutes: g.readTimeMinutes,
      source: 'clanok' as const,
      link: ['/poradna', g.slug],
    })),
  ];

  readonly filteredItems = computed(() => {
    const q = this.searchQuery().trim().toLowerCase();
    const cat = this.selectedCategory();
    return this.items.filter((item) => {
      if (cat !== 'all' && item.category !== cat) return false;
      if (!q) return true;
      return `${item.title} ${item.description} ${item.categoryLabel}`.toLowerCase().includes(q);
    });
  });

  constructor() {
    this.seoMeta.updatePageMeta({
      title: 'Interaktívne návody krok za krokom po zadržaní vodičáku — zadrzanyvodicak.sk',
      description:
        'Katalóg interaktívnych návodov a odborných článkov po zadržaní vodičského preukazu: prvé dni, lehôty, pokuty, psychotesty a vrátanie vodičáku krok za krokom.',
      canonicalPath: '/navody',
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        name: 'Návody po zadržaní vodičáku',
        hasPart: this.items.map((i) => ({
          '@type': 'ListItem',
          name: i.title,
          description: i.description,
        })),
      },
    });
  }

  onSearch(event: Event): void {
    this.searchQuery.set((event.target as HTMLInputElement).value);
  }

  progressOf(slug: string): { done: number; total: number } | null {
    if (!this.isBrowser) return null;
    try {
      const raw = localStorage.getItem(PROGRESS_KEY);
      if (!raw) return null;
      const all = JSON.parse(raw) as Record<string, { done: number; total: number }>;
      const p = all[slug];
      return p && p.total > 0 && p.done > 0 && p.done < p.total ? p : null;
    } catch {
      return null;
    }
  }
}
