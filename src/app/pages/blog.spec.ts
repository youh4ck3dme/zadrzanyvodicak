import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { BlogPage } from './blog';
import { BlogDetailPage } from './blog-detail';
import { LEGAL_GUIDES } from '../core/seo-content';

describe('BlogPage', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BlogPage],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('zobrazuje publikované články a filtruje podľa kategórie', () => {
    const fixture = TestBed.createComponent(BlogPage);
    fixture.detectChanges();
    const page = fixture.componentInstance;
    expect(page.filtered().length).toBeGreaterThan(0);
    page.categoryFilter.set('alkohol');
    expect(page.filtered().every((a) => a.categoryId === 'alkohol')).toBe(true);
    page.categoryFilter.set('all');
    page.query.set('alkohol');
    expect(page.filtered().length).toBeGreaterThan(0);
  });

  it('paginácia nepresiahne počet strán', () => {
    const fixture = TestBed.createComponent(BlogPage);
    fixture.detectChanges();
    const page = fixture.componentInstance;
    expect(page.pageCount()).toBeGreaterThanOrEqual(1);
    expect(page.pageItems().length).toBeLessThanOrEqual(6);
  });
});

describe('BlogDetailPage', () => {
  const slug = LEGAL_GUIDES[0].slug;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BlogDetailPage],
      providers: [
        provideRouter([]),
        { provide: ActivatedRoute, useValue: { snapshot: { paramMap: convertToParamMap({ slug }) } } },
      ],
    }).compileComponents();
  });

  it('načíta publikovaný článok, TOC a related', () => {
    const fixture = TestBed.createComponent(BlogDetailPage);
    fixture.detectChanges();
    const page = fixture.componentInstance;
    expect(page.article()?.slug).toBe(slug);
    expect(page.toc().length).toBeGreaterThan(0);
    expect(page.related().length).toBeGreaterThan(0);
    expect(page.bodyHtml()).toContain('<h2>');
  });

  it('neznámy slug → article null (404 stav)', async () => {
    TestBed.resetTestingModule();
    await TestBed.configureTestingModule({
      imports: [BlogDetailPage],
      providers: [
        provideRouter([]),
        { provide: ActivatedRoute, useValue: { snapshot: { paramMap: convertToParamMap({ slug: 'neexistuje' }) } } },
      ],
    }).compileComponents();
    const fixture = TestBed.createComponent(BlogDetailPage);
    fixture.detectChanges();
    expect(fixture.componentInstance.article()).toBeUndefined();
  });
});
