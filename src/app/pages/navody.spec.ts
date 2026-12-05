import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { NavodyPage } from './navody';
import { GENERATED_GUIDES } from '../core/generated-guides';
import { LEGAL_GUIDES } from '../core/seo-content';

describe('NavodyPage (katalóg)', () => {
  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [NavodyPage],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('obsahuje interaktívne návody aj články', () => {
    const fixture = TestBed.createComponent(NavodyPage);
    fixture.detectChanges();
    const items = fixture.componentInstance.items;
    expect(items.some((i) => i.source === 'navod' && i.link[0] === '/navody')).toBe(true);
    expect(items.some((i) => i.source === 'clanok' && i.link[0] === '/poradna')).toBe(true);
    expect(items.length).toBe(GENERATED_GUIDES.length + LEGAL_GUIDES.length);
  });

  it('filter podľa kategórie a vyhľadávanie zužujú výsledok', () => {
    const fixture = TestBed.createComponent(NavodyPage);
    fixture.detectChanges();
    const page = fixture.componentInstance;
    const total = page.filteredItems().length;
    page.selectedCategory.set('alkohol');
    const alkohol = page.filteredItems();
    expect(alkohol.length).toBeGreaterThan(0);
    expect(alkohol.length).toBeLessThan(total);
    expect(alkohol.every((i) => i.category === 'alkohol')).toBe(true);
    page.selectedCategory.set('all');
    page.searchQuery.set('psychotest');
    expect(page.filteredItems().every((i) => `${i.title} ${i.description}`.toLowerCase().includes('psychotest'))).toBe(true);
  });

  it('progressOf číta localStorage a vracia null bez progresu', () => {
    const fixture = TestBed.createComponent(NavodyPage);
    fixture.detectChanges();
    const page = fixture.componentInstance;
    const slug = GENERATED_GUIDES[0].slug;
    expect(page.progressOf(slug)).toBeNull();
    localStorage.setItem('zv:navod-progress', JSON.stringify({ [slug]: { done: 2, total: 6 } }));
    expect(page.progressOf(slug)).toEqual({ done: 2, total: 6 });
    localStorage.setItem('zv:navod-progress', JSON.stringify({ [slug]: { done: 6, total: 6 } }));
    expect(page.progressOf(slug)).toBeNull();
  });
});
