import { TestBed } from '@angular/core/testing';
import { BlogService } from './blog';
import { LEGAL_GUIDES } from './seo-content';

describe('BlogService', () => {
  let service: BlogService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(BlogService);
  });

  it('seed obsahuje všetkých 8 publikovaných článkov', () => {
    expect(service.published().length).toBe(LEGAL_GUIDES.length);
    expect(service.articles().every((a) => a.status === 'published')).toBe(true);
  });

  it('slugy sú unikátne a SEO polia sú vyplnené', () => {
    const slugs = service.articles().map((a) => a.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const a of service.articles()) {
      expect(a.seoTitle.length).toBeGreaterThan(10);
      expect(a.seoDescription.length).toBeGreaterThan(20);
      expect(a.seoDescription).not.toContain('zadrzanyvodicak.vorkei.com'); // meta popis bez URL
    }
  });

  it('publishedBySlug skrýva nepublikované (draft)', () => {
    service.create({
      title: 'Draft test',
      slug: 'draft-test',
      excerpt: 'x',
      content: 'obsah',
      coverImage: '',
      author: 'a',
      categoryId: 'faq',
      status: 'draft',
      publishedAt: '2026-12-05',
      updatedAt: '2026-12-05',
      readingTimeMinutes: 1,
      seoTitle: 't',
      seoDescription: 'd',
      ogImage: '',
      noindex: false,
    });
    expect(service.getBySlug('draft-test')).toBeTruthy();
    expect(service.publishedBySlug('draft-test')).toBeUndefined();
    expect(service.published().some((a) => a.slug === 'draft-test')).toBe(false);
  });

  it('update mení status a publishedBySlug ho vidí až po publish', () => {
    service.create({
      title: 'Draft test', slug: 'draft-test', excerpt: 'x', content: 'obsah', coverImage: '',
      author: 'a', categoryId: 'faq', status: 'draft', publishedAt: '2026-12-05', updatedAt: '2026-12-05',
      readingTimeMinutes: 1, seoTitle: 't', seoDescription: 'd', ogImage: '', noindex: false,
    });
    expect(service.publishedBySlug('draft-test')).toBeUndefined();
    service.update('draft-test', { status: 'published' });
    expect(service.publishedBySlug('draft-test')?.status).toBe('published');
    service.remove('draft-test');
    expect(service.getBySlug('draft-test')).toBeUndefined();
  });

  it('related vracia iné články, max limit', () => {
    const a = service.published()[0];
    const rel = service.related(a, 3);
    expect(rel.length).toBeLessThanOrEqual(3);
    expect(rel.some((r) => r.slug === a.slug)).toBe(false);
  });
});
