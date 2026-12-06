import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./pages/home').then((m) => m.HomePage),
    title: 'zadrzanyvodicak.sk — Digitálna platforma pre vodičov po zadržaní VP',
  },
  {
    path: 'kalkulacka',
    loadComponent: () => import('./pages/calculator').then((m) => m.CalculatorPage),
    title: 'Kalkulačka vrátenia vodičáku, lehôt a nákladov — zadrzanyvodicak.sk',
  },
  {
    path: 'dokumenty',
    loadComponent: () => import('./pages/documents').then((m) => m.DocumentsPage),
    title: 'Generátor žiadostí a odvolaní do PDF (9–19 €) — zadrzanyvodicak.sk',
  },
  {
    path: 'odbornici',
    loadComponent: () => import('./pages/specialists').then((m) => m.SpecialistsPage),
    title: 'Vyhľadávač odborníkov a Advokátsky matching — zadrzanyvodicak.sk',
  },
  {
    path: 'sluzby',
    loadComponent: () => import('./pages/services').then((m) => m.ServicesPage),
    title: 'Kompletný servis pre vodičov (49–99 €) — zadrzanyvodicak.sk',
  },
  {
    path: 'druhy-start',
    loadComponent: () => import('./pages/second-start').then((m) => m.SecondStartPage),
    title: 'Druhý štart za volantom (Bezplatná pomoc a prevencia) — zadrzanyvodicak.sk',
  },
  {
    path: 'alkohol-kalkulacka',
    loadComponent: () =>
      import('./pages/alcohol-calculator').then((m) => m.AlcoholCalculatorPage),
    title: 'Kalkulačka odbúravania alkoholu (zostatkový alkohol) — zadrzanyvodicak.sk',
  },
  {
    path: 'blog',
    loadComponent: () => import('./pages/blog').then((m) => m.BlogPage),
    title: 'Blog o zadržaní vodičského preukazu — zadrzanyvodicak.sk',
  },
  {
    path: 'blog/:slug',
    loadComponent: () => import('./pages/blog-detail').then((m) => m.BlogDetailPage),
    title: 'Článok — zadrzanyvodicak.sk',
  },
  {
    path: 'navody',
    loadComponent: () => import('./pages/navody').then((m) => m.NavodyPage),
    title: 'Interaktívne návody krok za krokom — zadrzanyvodicak.sk',
  },
  {
    path: 'navody/:slug',
    loadComponent: () => import('./pages/navod-detail').then((m) => m.NavodDetailPage),
    title: 'Návod krok za krokom — zadrzanyvodicak.sk',
  },
  {
    path: 'poradna',
    loadComponent: () => import('./pages/guides').then((m) => m.GuidesPage),
    title: 'SEO poradňa a sprievodcovia po zadržaní vodičáku — zadrzanyvodicak.sk',
  },
  {
    path: 'poradna/:slug',
    loadComponent: () => import('./pages/guide-detail').then((m) => m.GuideDetailPage),
    title: 'Sprievodca vodiča — zadrzanyvodicak.sk',
  },
  {
    path: 'riesenia',
    loadComponent: () => import('./pages/solutions').then((m) => m.SolutionsPage),
    title: 'Alkohol testery, kondičné jazdy a náhradná doprava — zadrzanyvodicak.sk',
  },
  {
    path: 'moj-pripad',
    loadComponent: () => import('./pages/my-case').then((m) => m.MyCasePage),
    title: 'Môj prípad — Časová os, dokumenty a pripomienky — zadrzanyvodicak.sk',
  },
  {
    path: 'admin/blog',
    loadComponent: () => import('./pages/admin-blog').then((m) => m.AdminBlogPage),
    title: 'Správa blogu — zadrzanyvodicak.sk',
  },
  {
    path: 'admin',
    loadComponent: () => import('./pages/admin').then((m) => m.AdminPage),
    title: 'Administrácia dopytov a objednávok — zadrzanyvodicak.sk',
  },
  {
    path: '**',
    redirectTo: '',
  },
];

