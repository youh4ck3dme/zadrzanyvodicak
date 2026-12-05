import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { NavodDetailPage, renderMarkdown } from './navod-detail';
import { GENERATED_GUIDES } from '../core/generated-guides';

describe('renderMarkdown', () => {
  it('escapuje HTML (XSS)', () => {
    const html = renderMarkdown('<script>alert(1)</script>');
    expect(html).not.toContain('<script>');
    expect(html).toContain('&lt;script&gt;');
  });

  it('renderuje nadpisy, odrážky a odkazy', () => {
    const html = renderMarkdown('## Krok 1\n\n- bod A\n- bod B\n\nPozri [kalkulačku](/kalkulacka) a **dôležité**');
    expect(html).toContain('<h2>Krok 1</h2>');
    expect(html).toContain('<ul>');
    expect(html).toContain('<li>bod A</li>');
    expect(html).toContain('<a href="/kalkulacka">kalkulačku</a>');
    expect(html).toContain('<strong>dôležité</strong>');
  });
});

describe('NavodDetailPage', () => {
  const slug = GENERATED_GUIDES[0].slug;

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [NavodDetailPage],
      providers: [
        provideRouter([]),
        { provide: ActivatedRoute, useValue: { snapshot: { paramMap: convertToParamMap({ slug }) } } },
      ],
    }).compileComponents();
  });

  it('načíta návod podľa slug a rozdelí ho na kroky', () => {
    const fixture = TestBed.createComponent(NavodDetailPage);
    fixture.detectChanges();
    const page = fixture.componentInstance;
    expect(page.guide()?.slug).toBe(slug);
    expect(page.steps().length).toBeGreaterThanOrEqual(3);
    expect(page.steps()[0].heading.length).toBeGreaterThan(0);
  });

  it('toggleStep ukladá postup do localStorage a mení doneSteps', () => {
    const fixture = TestBed.createComponent(NavodDetailPage);
    fixture.detectChanges();
    const page = fixture.componentInstance;
    page.toggleStep(0);
    expect(page.doneSteps().has(0)).toBe(true);
    const raw = JSON.parse(localStorage.getItem('zv:navod-progress') ?? '{}');
    expect(raw[slug]).toContain(0);
    page.toggleStep(0);
    expect(page.doneSteps().has(0)).toBe(false);
  });

  it('neznámy slug vráti null guide', async () => {
    TestBed.resetTestingModule();
    await TestBed.configureTestingModule({
      imports: [NavodDetailPage],
      providers: [
        provideRouter([]),
        { provide: ActivatedRoute, useValue: { snapshot: { paramMap: convertToParamMap({ slug: 'neexistuje' }) } } },
      ],
    }).compileComponents();
    const fixture = TestBed.createComponent(NavodDetailPage);
    fixture.detectChanges();
    expect(fixture.componentInstance.guide()).toBeNull();
  });
});
