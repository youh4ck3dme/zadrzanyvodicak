import { DOCUMENT } from '@angular/common';
import { inject, Injectable } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';

export interface SeoPageConfig {
  title: string;
  description: string;
  jsonLd?: Record<string, unknown>;
}

const JSON_LD_SCRIPT_ID = 'zadrzanyvodicak-jsonld';

@Injectable({
  providedIn: 'root',
})
export class SeoMeta {
  private readonly titleService = inject(Title);
  private readonly metaService = inject(Meta);
  private readonly document = inject(DOCUMENT);

  updatePageMeta(config: SeoPageConfig): void {
    this.titleService.setTitle(config.title);
    this.metaService.updateTag({ name: 'description', content: config.description });
    this.metaService.updateTag({ property: 'og:title', content: config.title });
    this.metaService.updateTag({ property: 'og:description', content: config.description });
    this.metaService.updateTag({ name: 'twitter:title', content: config.title });
    this.metaService.updateTag({ name: 'twitter:description', content: config.description });

    this.setJsonLd(config.jsonLd ?? null);
  }

  private setJsonLd(payload: Record<string, unknown> | null): void {
    const head = this.document.head;
    if (!head) {
      return;
    }
    const existing = this.document.getElementById(JSON_LD_SCRIPT_ID);
    if (existing) {
      existing.remove();
    }
    if (!payload) {
      return;
    }
    const script = this.document.createElement('script');
    script.id = JSON_LD_SCRIPT_ID;
    script.type = 'application/ld+json';
    script.textContent = JSON.stringify(payload);
    head.appendChild(script);
  }
}
