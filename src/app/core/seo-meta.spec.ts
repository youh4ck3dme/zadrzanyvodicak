import { TestBed } from '@angular/core/testing';
import { Meta, Title } from '@angular/platform-browser';
import { SeoMeta } from './seo-meta';

describe('SeoMeta', () => {
  let service: SeoMeta;
  let title: Title;
  let meta: Meta;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(SeoMeta);
    title = TestBed.inject(Title);
    meta = TestBed.inject(Meta);
  });

  it('nastaví title a description', () => {
    service.updatePageMeta({ title: 'Test title', description: 'Test description' });
    expect(title.getTitle()).toBe('Test title');
    expect(meta.getTag('name="description"')?.content).toBe('Test description');
  });

  it('canonical ide na kanonickú doménu vorkei.com', () => {
    service.updatePageMeta({ title: 't', description: 'd', canonicalPath: '/kalkulacka' });
    const canonical = document.head.querySelector('link[rel="canonical"]') as HTMLLinkElement;
    expect(canonical.href).toBe('https://zadrzanyvodicak.vorkei.com/kalkulacka');
  });

  it('robots noindex pre admin', () => {
    service.updatePageMeta({ title: 't', description: 'd', robots: 'noindex, nofollow' });
    expect(meta.getTag('name="robots"')?.content).toBe('noindex, nofollow');
  });

  it('default robots je index, follow', () => {
    service.updatePageMeta({ title: 't', description: 'd' });
    expect(meta.getTag('name="robots"')?.content).toBe('index, follow');
  });

  it('og:image sa skladá z kanonickej domény', () => {
    service.updatePageMeta({ title: 't', description: 'd', ogImagePath: '/banners/x.png' });
    expect(meta.getTag('property="og:image"')?.content).toBe(
      'https://zadrzanyvodicak.vorkei.com/banners/x.png',
    );
  });
});
