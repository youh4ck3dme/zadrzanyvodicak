import { routes } from './app.routes';

describe('app.routes', () => {
  it('všetky stránkové trasy majú title', () => {
    const pageRoutes = routes.filter((r) => r.path && r.path !== '**');
    expect(pageRoutes.length).toBeGreaterThanOrEqual(13);
    for (const r of pageRoutes) {
      expect(r.title, `trasa "${r.path}" nemá title`).toBeTruthy();
    }
  });

  it('obsahuje /navody a /navody/:slug', () => {
    const paths = routes.map((r) => r.path);
    expect(paths).toContain('navody');
    expect(paths).toContain('navody/:slug');
  });

  it('obsahuje catch-all redirect', () => {
    const wildcard = routes.find((r) => r.path === '**');
    expect(wildcard?.redirectTo).toBe('');
  });
});
