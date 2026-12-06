import { ChangeDetectionStrategy, Component, computed, effect, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { SeoMeta } from '../core/seo-meta';
import { BlogService } from '../core/blog';
import { renderMarkdown } from './navod-detail';

@Component({
  selector: 'app-blog-detail',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, MatIconModule],
  template: `
    <div class="mx-auto max-w-[860px] px-4 py-8 sm:px-6 sm:py-12">
      @if (article(); as a) {
        <nav class="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-600" aria-label="Breadcrumb">
          <a routerLink="/" class="hover:underline">Domov</a>
          <span aria-hidden="true">/</span>
          <a routerLink="/blog" class="font-semibold text-[#B45309] hover:underline">Blog</a>
          <span aria-hidden="true">/</span>
          <span>{{ a.title }}</span>
        </nav>

        <h1 class="mt-3 font-serif-editorial text-3xl font-semibold tracking-tight text-[#0F1D36] sm:text-4xl">
          {{ a.title }}
        </h1>
        <div class="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
          <span>{{ a.author }}</span>
          <span aria-hidden="true">·</span>
          <span>Publikované {{ a.publishedAt }}</span>
          <span aria-hidden="true">·</span>
          <span>Aktualizované {{ a.updatedAt }}</span>
          <span aria-hidden="true">·</span>
          <span>{{ a.readingTimeMinutes }} min čítania</span>
        </div>

        <img [src]="a.coverImage" [alt]="a.title" class="mt-6 w-full rounded-xl border border-[#E5E0D5] object-cover" />

        @if (toc().length > 0) {
          <nav class="mt-6 rounded-xl border border-[#E5E0D5] bg-[#FBF9F5] p-5" aria-label="Obsah článku">
            <span class="text-xs font-semibold uppercase tracking-wider text-slate-500">Obsah</span>
            <ul class="mt-2 list-disc pl-5 text-sm text-[#0F1D36]">
              @for (h of toc(); track h) {
                <li class="mt-1">{{ h }}</li>
              }
            </ul>
          </nav>
        }

        <article class="mt-8 space-y-4 text-sm leading-relaxed text-slate-700 [&_h2]:mt-6 [&_h2]:font-serif-editorial [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:text-[#0F1D36] [&_p]:mt-2 [&_ul]:mt-2 [&_ul]:list-disc [&_ul]:pl-5 [&_a]:text-[#B45309] [&_a]:underline" [innerHTML]="bodyHtml()"></article>

        @if (related().length > 0) {
          <section class="mt-10 border-t border-[#E5E0D5] pt-6">
            <h2 class="font-serif-editorial text-xl font-semibold text-[#0F1D36]">Súvisiace články</h2>
            <div class="mt-4 grid gap-4 sm:grid-cols-3">
              @for (r of related(); track r.slug) {
                <a [routerLink]="['/blog', r.slug]" class="rounded-lg border border-[#E5E0D5] bg-white p-4 text-sm font-semibold text-[#0F1D36] hover:text-[#B45309]">
                  {{ r.title }}
                </a>
              }
            </div>
          </section>
        }

        <div class="mt-8 rounded-xl border border-[#B45309]/30 bg-[#B45309]/5 p-5">
          <p class="text-sm font-semibold text-[#0F1D36]">Potrebujete pomôcť s konaním po zadržaní vodičáku?</p>
          <a routerLink="/kalkulacka" class="mt-2 inline-flex items-center gap-2 text-sm font-semibold text-[#B45309] hover:underline">
            <mat-icon class="text-[18px]">calculate</mat-icon>
            Spustiť bezplatnú kalkulačku lehôt a pokút
          </a>
        </div>
      } @else {
        <h1 class="font-serif-editorial text-3xl font-semibold text-[#0F1D36]">Článok sa nenašiel</h1>
        <p class="mt-3 text-sm text-slate-600">
          Tento článok neexistuje alebo nie je publikovaný.
          <a routerLink="/blog" class="font-semibold text-[#B45309] hover:underline">Prejdite na blog</a>.
        </p>
      }
    </div>
  `,
})
export class BlogDetailPage {
  private readonly route = inject(ActivatedRoute);
  private readonly seoMeta = inject(SeoMeta);
  private readonly blog = inject(BlogService);

  readonly article = computed(() => {
    const slug = this.route.snapshot.paramMap.get('slug') ?? '';
    return this.blog.publishedBySlug(slug);
  });

  readonly toc = computed(() => {
    const a = this.article();
    if (!a) return [];
    return a.content.split('\n').filter((l) => l.startsWith('## ')).map((l) => l.slice(3).trim());
  });

  readonly bodyHtml = computed(() => {
    const a = this.article();
    return a ? renderMarkdown(a.content) : '';
  });

  readonly related = computed(() => {
    const a = this.article();
    return a ? this.blog.related(a) : [];
  });

  constructor() {
    effect(() => {
      const a = this.article();
      if (a) {
        this.seoMeta.updatePageMeta({
          title: a.seoTitle,
          description: a.seoDescription,
          canonicalPath: `/blog/${a.slug}`,
          robots: a.noindex ? 'noindex, nofollow' : 'index, follow',
          jsonLd: {
            '@context': 'https://schema.org',
            '@graph': [
              {
                '@type': 'Article',
                headline: a.title,
                description: a.excerpt,
                image: a.ogImage,
                datePublished: a.publishedAt,
                dateModified: a.updatedAt,
                author: { '@type': 'Organization', name: a.author },
              },
              {
                '@type': 'BreadcrumbList',
                itemListElement: [
                  { '@type': 'ListItem', position: 1, name: 'Domov', item: 'https://zadrzanyvodicak.vorkei.com/' },
                  { '@type': 'ListItem', position: 2, name: 'Blog', item: 'https://zadrzanyvodicak.vorkei.com/blog' },
                  { '@type': 'ListItem', position: 3, name: a.title, item: `https://zadrzanyvodicak.vorkei.com/blog/${a.slug}` },
                ],
              },
            ],
          },
        });
      }
    });
  }
}
