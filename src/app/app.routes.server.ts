import { RenderMode, ServerRoute } from '@angular/ssr';
import { SEO_GUIDE_SLUGS } from './core/seo-content';
import { GENERATED_GUIDES } from './core/generated-guides';
import { BLOG_SEED_SLUGS } from './core/blog-seed';

export const serverRoutes: ServerRoute[] = [
  {
    path: 'blog/:slug',
    renderMode: RenderMode.Prerender,
    async getPrerenderParams() {
      return BLOG_SEED_SLUGS.map((slug) => ({ slug }));
    },
  },
  {
    path: 'navody/:slug',
    renderMode: RenderMode.Prerender,
    async getPrerenderParams() {
      return GENERATED_GUIDES.map((g) => ({ slug: g.slug }));
    },
  },
  {
    path: 'poradna/:slug',
    renderMode: RenderMode.Prerender,
    async getPrerenderParams() {
      return SEO_GUIDE_SLUGS.map((slug) => ({ slug }));
    },
  },
  {
    path: '**',
    renderMode: RenderMode.Prerender,
  },
];
