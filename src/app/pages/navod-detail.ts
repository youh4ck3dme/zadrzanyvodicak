import { ChangeDetectionStrategy, Component, computed, effect, inject, PLATFORM_ID, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { SeoMeta } from '../core/seo-meta';
import { GENERATED_GUIDES } from '../core/generated-guides';

const PROGRESS_KEY = 'zv:navod-progress';

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderInline(escaped: string): string {
  return escaped
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, '<a href="$2">$1</a>');
}

export function renderMarkdown(md: string): string {
  const lines = escapeHtml(md).split('\n');
  const html: string[] = [];
  let listOpen = false;
  const closeList = () => {
    if (listOpen) {
      html.push('</ul>');
      listOpen = false;
    }
  };
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) {
      closeList();
      continue;
    }
    if (trimmed.startsWith('### ')) {
      closeList();
      html.push(`<h3>${renderInline(trimmed.slice(4))}</h3>`);
    } else if (trimmed.startsWith('## ')) {
      closeList();
      html.push(`<h2>${renderInline(trimmed.slice(3))}</h2>`);
    } else if (trimmed.startsWith('# ')) {
      closeList();
      html.push(`<h1>${renderInline(trimmed.slice(2))}</h1>`);
    } else if (trimmed.startsWith('- ')) {
      if (!listOpen) {
        html.push('<ul>');
        listOpen = true;
      }
      html.push(`<li>${renderInline(trimmed.slice(2))}</li>`);
    } else {
      closeList();
      html.push(`<p>${renderInline(trimmed)}</p>`);
    }
  }
  closeList();
  return html.join('\n');
}

@Component({
  selector: 'app-navod-detail',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, MatIconModule],
  template: `
    <div class="mx-auto max-w-[860px] px-4 py-8 sm:px-6 sm:py-12">
      @if (guide(); as g) {
        <nav class="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-600">
          <a routerLink="/navody" class="font-semibold text-[#B45309] hover:underline">Návody</a>
          <span aria-hidden="true">·</span>
          <span>{{ g.categoryLabel }}</span>
          <span aria-hidden="true">·</span>
          <span>{{ g.readTimeMinutes }} min čítania · aktualizované {{ g.updatedAt }}</span>
        </nav>
        <h1 class="mt-3 font-serif-editorial text-3xl font-semibold tracking-tight text-[#0F1D36] sm:text-4xl">
          {{ g.title }}
        </h1>
        <p class="mt-3 max-w-3xl text-sm leading-relaxed text-slate-600 sm:text-base">{{ g.description }}</p>

        @if (progress(); as p) {
          <div class="mt-5 rounded-lg border border-[#B45309]/30 bg-[#B45309]/5 px-4 py-3 text-sm text-[#0F1D36]">
            Postup: <strong>{{ p.done }}/{{ p.total }} krokov hotových</strong> — pokračujte nižšie.
          </div>
        }

        <article class="zv-navod-body mt-8 space-y-6">
          @for (step of steps(); track $index) {
            <section
              [id]="'krok-' + ($index + 1)"
              class="rounded-xl border bg-white p-5 shadow-xs"
              [class]="doneSteps().has($index) ? 'border-[#B45309]/50' : 'border-[#E5E0D5]'"
            >
              <div class="flex items-start justify-between gap-4">
                <h2 class="font-serif-editorial text-xl font-semibold text-[#0F1D36]">
                  Krok {{ $index + 1 }}: {{ step.heading }}
                </h2>
                <button
                  type="button"
                  (click)="toggleStep($index)"
                  class="inline-flex shrink-0 items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors"
                  [class]="doneSteps().has($index)
                    ? 'border-[#B45309] bg-[#B45309] text-white'
                    : 'border-[#E5E0D5] bg-white text-slate-600 hover:border-[#B45309]/50'"
                >
                  <mat-icon class="text-[15px]">{{ doneSteps().has($index) ? 'check_circle' : 'radio_button_unchecked' }}</mat-icon>
                  {{ doneSteps().has($index) ? 'Hotové' : 'Označiť ako hotové' }}
                </button>
              </div>
              <div class="mt-3 text-sm leading-relaxed text-slate-700 [&_h3]:mt-4 [&_h3]:font-semibold [&_h3]:text-[#0F1D36] [&_p]:mt-2 [&_ul]:mt-2 [&_ul]:list-disc [&_ul]:pl-5 [&_li]:mt-1 [&_a]:text-[#B45309] [&_a]:underline" [innerHTML]="step.html"></div>
            </section>
          }
        </article>

        <div class="mt-8 flex flex-col gap-3 sm:flex-row">
          <a routerLink="/kalkulacka" class="inline-flex items-center justify-center gap-2 rounded-lg bg-[#B45309] px-5 py-3 text-sm font-semibold text-white hover:bg-[#92400E]">
            <mat-icon class="text-[18px]">calculate</mat-icon>
            <span>Spočítať lehotu a pokutu v kalkulačke</span>
          </a>
          <a routerLink="/navody" class="inline-flex items-center justify-center gap-2 rounded-lg border border-[#0F1D36]/20 bg-white px-5 py-3 text-sm font-semibold text-[#0F1D36] hover:bg-stone-100">
            <span>Ďalšie návody</span>
          </a>
        </div>
      } @else {
        <h1 class="font-serif-editorial text-3xl font-semibold text-[#0F1D36]">Návod sa nenašiel</h1>
        <p class="mt-3 text-sm text-slate-600">
          Tento interaktívny návod neexistuje alebo bol odstránený.
          <a routerLink="/navody" class="font-semibold text-[#B45309] hover:underline">Prejdite na katalóg návodov</a>.
        </p>
      }
    </div>
  `,
})
export class NavodDetailPage {
  private readonly route = inject(ActivatedRoute);
  private readonly seoMeta = inject(SeoMeta);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly isBrowser = isPlatformBrowser(this.platformId);

  readonly guide = computed(() => {
    const slug = this.route.snapshot.paramMap.get('slug') ?? '';
    return GENERATED_GUIDES.find((g) => g.slug === slug) ?? null;
  });

  readonly steps = computed(() => {
    const g = this.guide();
    if (!g) return [];
    const parts = g.body.split(/^## /m).filter((p) => p.trim().length > 0);
    return parts.map((part) => {
      const nl = part.indexOf('\n');
      const heading = (nl === -1 ? part : part.slice(0, nl)).trim();
      const rest = nl === -1 ? '' : part.slice(nl + 1).trim();
      return { heading, html: renderMarkdown(rest) };
    });
  });

  readonly doneSteps = signal<Set<number>>(new Set());

  constructor() {
    const g = this.guide();
    if (g && this.isBrowser) {
      try {
        const raw = localStorage.getItem(PROGRESS_KEY);
        const all = raw ? (JSON.parse(raw) as Record<string, number[]>) : {};
        this.doneSteps.set(new Set(all[g.slug] ?? []));
      } catch {
        this.doneSteps.set(new Set());
      }
    }
    effect(() => {
      const g = this.guide();
      if (g) {
        this.seoMeta.updatePageMeta({
          title: `${g.title} — zadrzanyvodicak.sk`,
          description: g.description,
          canonicalPath: `/navody/${g.slug}`,
          jsonLd: {
            '@context': 'https://schema.org',
            '@type': 'HowTo',
            name: g.title,
            description: g.description,
            step: this.steps().map((s, i) => ({
              '@type': 'HowToStep',
              position: i + 1,
              name: s.heading,
            })),
          },
        });
      }
    });
  }

  readonly progress = computed(() => {
    const total = this.steps().length;
    const done = this.doneSteps().size;
    return total > 0 ? { done, total } : null;
  });

  toggleStep(index: number): void {
    const g = this.guide();
    if (!g || !this.isBrowser) return;
    try {
      const raw = localStorage.getItem(PROGRESS_KEY);
      const all = raw ? (JSON.parse(raw) as Record<string, number[]>) : {};
      const done = new Set(all[g.slug] ?? []);
      if (done.has(index)) {
        done.delete(index);
      } else {
        done.add(index);
      }
      all[g.slug] = [...done].sort((a, b) => a - b);
      localStorage.setItem(PROGRESS_KEY, JSON.stringify(all));
      this.doneSteps.set(new Set(all[g.slug]));
    } catch {
      // localStorage nedostupný — ignorovať
    }
  }
}
