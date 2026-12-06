import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { SeoMeta } from '../core/seo-meta';
import { BlogService } from '../core/blog';

const PAGE_SIZE = 6;

@Component({
  selector: 'app-blog',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, MatIconModule],
  template: `
    <div class="mx-auto max-w-[1200px] px-4 py-8 sm:px-6 sm:py-12">
      <div class="border-b border-[#E5E0D5] pb-6">
        <div class="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-600">
          <span class="font-semibold text-[#B45309]">Blog</span>
          <span aria-hidden="true">·</span>
          <span>Odborné články k zadržanému vodičskému preukazu</span>
        </div>
        <h1 class="mt-3 font-serif-editorial text-3xl font-semibold tracking-tight text-[#0F1D36] sm:text-4xl">
          Blog o zadržaní vodičáku
        </h1>
        <p class="mt-3 max-w-3xl text-sm leading-relaxed text-slate-600 sm:text-base">
          Praktické návody, právne vysvetlenia a odpovede na najčastejšie otázky po zadržaní vodičského preukazu.
        </p>
        <div class="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">
          <label class="relative w-full sm:max-w-sm">
            <mat-icon class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[18px] text-slate-400">search</mat-icon>
            <input
              type="search"
              [value]="query()"
              (input)="query.set($any($event.target).value)"
              placeholder="Hľadať v článkoch…"
              class="w-full rounded-lg border border-[#E5E0D5] bg-white py-2.5 pl-9 pr-3 text-sm text-[#0F1D36] placeholder:text-slate-400 focus:border-[#B45309] focus:outline-none"
            />
          </label>
          <div class="flex flex-wrap gap-2">
            <button
              type="button"
              (click)="categoryFilter.set('all')"
              class="rounded-full border px-3.5 py-1.5 text-xs font-semibold"
              [class]="categoryFilter() === 'all' ? 'border-[#B45309] bg-[#B45309] text-white' : 'border-[#E5E0D5] bg-white text-slate-600 hover:border-[#B45309]/50'"
            >
              Všetko
            </button>
            @for (c of blog.categories; track c.id) {
              <button
                type="button"
                (click)="categoryFilter.set(c.id)"
                class="rounded-full border px-3.5 py-1.5 text-xs font-semibold"
                [class]="categoryFilter() === c.id ? 'border-[#B45309] bg-[#B45309] text-white' : 'border-[#E5E0D5] bg-white text-slate-600 hover:border-[#B45309]/50'"
              >
                {{ c.name }}
              </button>
            }
          </div>
        </div>
      </div>

      @if (featured(); as f) {
        <a [routerLink]="['/blog', f.slug]" class="group mt-8 grid overflow-hidden rounded-xl border border-[#E5E0D5] bg-white shadow-xs transition-shadow hover:shadow-md lg:grid-cols-2">
          <img [src]="f.coverImage" [alt]="f.title" class="h-56 w-full object-cover lg:h-full" loading="eager" />
          <div class="flex flex-col justify-center p-6">
            <span class="text-[11px] font-semibold uppercase tracking-wider text-[#B45309]">Odporúčané</span>
            <h2 class="mt-2 font-serif-editorial text-2xl font-semibold text-[#0F1D36] group-hover:text-[#B45309]">{{ f.title }}</h2>
            <p class="mt-2 text-sm leading-relaxed text-slate-600">{{ f.excerpt }}</p>
            <span class="mt-4 text-xs text-slate-500">{{ f.publishedAt }} · {{ f.readingTimeMinutes }} min čítania</span>
          </div>
        </a>
      }

      <div class="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        @for (a of pageItems(); track a.slug) {
          <a [routerLink]="['/blog', a.slug]" class="group flex flex-col justify-between rounded-xl border border-[#E5E0D5] bg-white p-5 shadow-xs transition-shadow hover:shadow-md">
            <div>
              <span class="text-[11px] font-semibold uppercase tracking-wider text-slate-500">{{ categoryName(a) }}</span>
              <h2 class="mt-2 font-serif-editorial text-lg font-semibold leading-snug text-[#0F1D36] group-hover:text-[#B45309]">{{ a.title }}</h2>
              <p class="mt-2 line-clamp-3 text-sm leading-relaxed text-slate-600">{{ a.excerpt }}</p>
            </div>
            <div class="mt-4 border-t border-[#E5E0D5] pt-3 text-xs text-slate-500">
              {{ a.publishedAt }} · aktualizované {{ a.updatedAt }} · {{ a.readingTimeMinutes }} min
            </div>
          </a>
        } @empty {
          <p class="col-span-full text-sm text-slate-500">Nič sa nenašlo.</p>
        }
      </div>

      @if (pageCount() > 1) {
        <div class="mt-8 flex items-center justify-center gap-2">
          @for (p of pages(); track p) {
            <button
              type="button"
              (click)="page.set(p)"
              class="rounded-lg border px-3 py-1.5 text-xs font-semibold"
              [class]="page() === p ? 'border-[#B45309] bg-[#B45309] text-white' : 'border-[#E5E0D5] bg-white text-slate-600'"
            >
              {{ p + 1 }}
            </button>
          }
        </div>
      }
    </div>
  `,
})
export class BlogPage {
  private readonly seoMeta = inject(SeoMeta);
  readonly blog = inject(BlogService);

  readonly query = signal('');
  readonly categoryFilter = signal('all');
  readonly page = signal(0);

  readonly filtered = computed(() => {
    const q = this.query().trim().toLowerCase();
    const cat = this.categoryFilter();
    return this.blog.published().filter((a) => {
      if (cat !== 'all' && a.categoryId !== cat) return false;
      if (!q) return true;
      return `${a.title} ${a.excerpt}`.toLowerCase().includes(q);
    });
  });

  readonly featured = computed(() => this.filtered()[0]);
  readonly pageCount = computed(() => Math.max(1, Math.ceil(this.filtered().length / PAGE_SIZE)));
  readonly pages = computed(() => Array.from({ length: this.pageCount() }, (_, i) => i));
  readonly pageItems = computed(() => {
    const start = this.page() * PAGE_SIZE;
    return this.filtered().slice(start, start + PAGE_SIZE);
  });

  constructor() {
    this.seoMeta.updatePageMeta({
      title: 'Blog o zadržaní vodičského preukazu — zadrzanyvodicak.sk',
      description:
        'Odborné články a návody k zadržanému vodičskému preukazu: alkohol, priestupky, správne konanie, vrátenie preukazu a právne poradenstvo.',
      canonicalPath: '/blog',
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'Blog',
        name: 'Blog o zadržaní vodičského preukazu',
        blogPost: this.blog.published().map((a) => ({
          '@type': 'BlogPosting',
          headline: a.title,
          datePublished: a.publishedAt,
        })),
      },
    });
  }

  categoryName(a: { categoryId: string }): string {
    return this.blog.categoryOf(a as never)?.name ?? '';
  }
}
