import { Injectable, computed, inject, signal } from '@angular/core';
import { LEGAL_GUIDES } from './seo-content';

export type BlogStatus = 'draft' | 'review' | 'scheduled' | 'published' | 'archived';

export interface BlogCategory {
  id: string;
  name: string;
  slug: string;
  description: string;
}

export interface BlogArticle {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string; // markdown
  coverImage: string;
  author: string;
  categoryId: string;
  status: BlogStatus;
  publishedAt: string; // YYYY-MM-DD
  updatedAt: string;
  readingTimeMinutes: number;
  seoTitle: string;
  seoDescription: string;
  ogImage: string;
  noindex: boolean;
}

export const BLOG_CATEGORIES: BlogCategory[] = [
  { id: 'zadrzanie-vp', name: 'Zadržanie vodičského preukazu', slug: 'zadrzanie-vodicskeho-preukazu', description: 'Všetko o zadržaní vodičského preukazu.' },
  { id: 'priestupky', name: 'Dopravné priestupky', slug: 'dopravne-priestupky', description: 'Priestupky v cestnej premávke a správne konanie.' },
  { id: 'alkohol', name: 'Alkohol za volantom', slug: 'alkohol-za-volantom', description: 'Alkohol, § 289 TZ a meranie.' },
  { id: 'spravne-konanie', name: 'Správne konanie', slug: 'spravne-konanie', description: 'Postupy a lehôty v konaní.' },
  { id: 'vrátenie-vp', name: 'Vrátenie vodičského preukazu', slug: 'vracenie-vodicskeho-preukazu', description: 'Ako a kedy získať preukaz späť.' },
  { id: 'pravne-poradenstvo', name: 'Právne poradenstvo', slug: 'pravne-poradenstvo', description: 'Odvolania, rozhodnutia a právna pomoc.' },
  { id: 'faq', name: 'Otázky a odpovede', slug: 'otazky-a-odpovede', description: 'Najčastejšie otázky vodičov.' },
];

const CATEGORY_BY_ARTICLE: Record<string, string> = {
  'alkohol-za-volantom-pod-1-promile': 'alkohol',
  'trestny-cin-289-alkohol-nad-1-promile': 'alkohol',
  'zostatkovy-alkohol-rano-po-oslave': 'alkohol',
  'nezaplatena-blokova-pokuta-71': 'priestupky',
  'tri-zavazne-priestupky-za-12-mesiacov': 'priestupky',
  'exekucne-zadrzanie-vodicskeho-preukazu': 'priestupky',
  'vratenie-vodicaku-po-polovici-zakazu': 'vrátenie-vp',
  'psychotesty-a-odborne-poradenstvo': 'spravne-konanie',
};

function toArticle(g: (typeof LEGAL_GUIDES)[number]): BlogArticle {
  return {
    id: g.slug,
    title: g.title,
    slug: g.slug,
    excerpt: g.metaDescription,
    content: g.sections.map((s) => `## ${s.heading}\n\n${s.paragraphs.join('\n\n')}`).join('\n\n'),
    coverImage: '/banners/og-zadrzanyvodicak.png',
    author: 'Redakcia zadrzanyvodicak.sk',
    categoryId: CATEGORY_BY_ARTICLE[g.slug] ?? 'zadrzanie-vp',
    status: 'published',
    publishedAt: '2026-01-05',
    updatedAt: '2026-12-05',
    readingTimeMinutes: g.readTimeMinutes,
    seoTitle: `${g.title} — zadrzanyvodicak.sk`,
    seoDescription: g.metaDescription,
    ogImage: 'https://zadrzanyvodicak.vorkei.com/banners/og-zadrzanyvodicak.png',
    noindex: false,
  };
}

@Injectable({ providedIn: 'root' })
export class BlogService {
  private readonly allArticles = signal<BlogArticle[]>(LEGAL_GUIDES.map(toArticle));

  readonly articles = computed(() => this.allArticles());
  readonly published = computed(() =>
    this.allArticles().filter((a) => a.status === 'published'),
  );
  readonly categories = BLOG_CATEGORIES;

  getBySlug(slug: string): BlogArticle | undefined {
    return this.allArticles().find((a) => a.slug === slug);
  }

  publishedBySlug(slug: string): BlogArticle | undefined {
    const a = this.getBySlug(slug);
    return a?.status === 'published' ? a : undefined;
  }

  categoryOf(article: BlogArticle): BlogCategory | undefined {
    return this.categories.find((c) => c.id === article.categoryId);
  }

  related(article: BlogArticle, limit = 3): BlogArticle[] {
    return this.published()
      .filter((a) => a.slug !== article.slug && a.categoryId === article.categoryId)
      .concat(this.published().filter((a) => a.slug !== article.slug))
      .slice(0, limit);
  }

  // Admin CRUD (lokálne úložisko; Firestore hook zavedieme neskôr)
  create(article: Omit<BlogArticle, 'id'>): BlogArticle {
    const id = article.slug;
    const created = { ...article, id };
    this.allArticles.update((list) => [...list, created]);
    return created;
  }

  update(slug: string, patch: Partial<BlogArticle>): void {
    this.allArticles.update((list) =>
      list.map((a) => (a.slug === slug ? { ...a, ...patch, id: a.slug } : a)),
    );
  }

  remove(slug: string): void {
    this.allArticles.update((list) => list.filter((a) => a.slug !== slug));
  }
}
