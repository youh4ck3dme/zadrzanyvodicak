import { LEGAL_GUIDES, SEO_GUIDE_SLUGS } from './seo-content';

describe('LEGAL_GUIDES (dáta poradne)', () => {
  it('obsahuje 8 sprievodcov s unikátnymi slugmi', () => {
    expect(LEGAL_GUIDES.length).toBe(8);
    const slugs = LEGAL_GUIDES.map((g) => g.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    expect([...slugs].sort()).toEqual([...SEO_GUIDE_SLUGS].sort());
  });

  it('každý sprievodca má kompletné SEO dáta', () => {
    const categories = ['alkohol', 'lehoty', 'psychotesty', 'pokuty'];
    for (const g of LEGAL_GUIDES) {
      expect(g.title.length).toBeGreaterThan(10);
      expect(g.metaDescription.length).toBeGreaterThan(50);
      expect(g.metaDescription.length).toBeLessThanOrEqual(200);
      expect(categories).toContain(g.category);
      expect(g.sections.length).toBeGreaterThan(0);
      expect(g.faqs.length).toBeGreaterThan(0);
      expect(g.updatedLabel).toMatch(/\d{4}/);
    }
  });
});
