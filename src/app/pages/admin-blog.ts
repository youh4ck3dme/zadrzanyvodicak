import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { BlogService, BlogStatus } from '../core/blog';
import { FirebaseService } from '../core/firebase.service';
import { SeoMeta } from '../core/seo-meta';

@Component({
  selector: 'app-admin-blog',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, ReactiveFormsModule, MatIconModule],
  template: `
    <div class="mx-auto max-w-[1100px] px-4 py-8 sm:px-6">
      <a routerLink="/admin" class="text-xs font-semibold text-[#B45309] hover:underline">← Späť do admina</a>
      <h1 class="mt-3 font-serif-editorial text-2xl font-semibold text-[#0F1D36]">Správa blogu</h1>

      @if (!firebase.isAdmin()) {
        <p class="mt-4 text-sm text-slate-600">Na správu článkov potrebujete admin oprávnenie.</p>
      } @else {
        <div class="mt-6 grid gap-6 lg:grid-cols-2">
          <section class="rounded-xl border border-[#E5E0D5] bg-white p-5">
            <h2 class="text-sm font-semibold text-[#0F1D36]">{{ editingSlug() ? 'Upraviť článok' : 'Nový článok' }}</h2>
            <form [formGroup]="form" (ngSubmit)="save()" class="mt-4 space-y-3">
              <input formControlName="title" placeholder="Titul" class="w-full rounded-lg border border-[#E5E0D5] px-3 py-2 text-sm" />
              <input formControlName="slug" placeholder="slug-url" class="w-full rounded-lg border border-[#E5E0D5] px-3 py-2 text-sm" />
              <textarea formControlName="excerpt" placeholder="Krátky popis" rows="2" class="w-full rounded-lg border border-[#E5E0D5] px-3 py-2 text-sm"></textarea>
              <textarea formControlName="content" placeholder="Obsah (markdown)" rows="6" class="w-full rounded-lg border border-[#E5E0D5] px-3 py-2 text-sm"></textarea>
              <div class="grid grid-cols-2 gap-3">
                <select formControlName="categoryId" class="rounded-lg border border-[#E5E0D5] px-3 py-2 text-sm">
                  @for (c of blog.categories; track c.id) {
                    <option [value]="c.id">{{ c.name }}</option>
                  }
                </select>
                <select formControlName="status" class="rounded-lg border border-[#E5E0D5] px-3 py-2 text-sm">
                  @for (s of statuses; track s) {
                    <option [value]="s">{{ s }}</option>
                  }
                </select>
              </div>
              <input formControlName="seoDescription" placeholder="SEO popis" class="w-full rounded-lg border border-[#E5E0D5] px-3 py-2 text-sm" />
              <label class="flex items-center gap-2 text-sm text-slate-600">
                <input type="checkbox" formControlName="noindex" /> noindex
              </label>
              <div class="flex gap-2">
                <button type="submit" class="rounded-lg bg-[#B45309] px-4 py-2 text-sm font-semibold text-white hover:bg-[#92400E]">
                  {{ editingSlug() ? 'Uložiť zmeny' : 'Vytvoriť draft' }}
                </button>
                @if (editingSlug()) {
                  <button type="button" (click)="resetForm()" class="rounded-lg border border-[#E5E0D5] px-4 py-2 text-sm font-semibold text-slate-600">Zrušiť</button>
                }
              </div>
              @if (message()) {
                <p class="text-xs font-semibold text-[#B45309]">{{ message() }}</p>
              }
            </form>
          </section>

          <section class="rounded-xl border border-[#E5E0D5] bg-white p-5">
            <h2 class="text-sm font-semibold text-[#0F1D36]">Články ({{ blog.articles().length }})</h2>
            <ul class="mt-3 divide-y divide-[#E5E0D5]/60">
              @for (a of blog.articles(); track a.slug) {
                <li class="flex items-center justify-between gap-3 py-2.5">
                  <div>
                    <p class="text-sm font-semibold text-[#0F1D36]">{{ a.title }}</p>
                    <p class="text-xs text-slate-500">/blog/{{ a.slug }} · {{ a.status }}</p>
                  </div>
                  <div class="flex shrink-0 gap-1.5">
                    <button type="button" (click)="edit(a.slug)" class="rounded-lg border border-[#E5E0D5] px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:border-[#B45309]/50">Upraviť</button>
                    <button type="button" (click)="remove(a.slug)" class="rounded-lg border border-red-200 px-2.5 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50">Zmazať</button>
                  </div>
                </li>
              }
            </ul>
          </section>
        </div>
      }
    </div>
  `,
})
export class AdminBlogPage {
  readonly blog = inject(BlogService);
  readonly firebase = inject(FirebaseService);
  private readonly seoMeta = inject(SeoMeta);

  readonly statuses: BlogStatus[] = ['draft', 'review', 'scheduled', 'published', 'archived'];
  readonly editingSlug = signal<string | null>(null);
  readonly message = signal<string | null>(null);

  readonly form = new FormGroup({
    title: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    slug: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.pattern(/^[a-z0-9-]+$/)] }),
    excerpt: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    content: new FormControl('', { nonNullable: true }),
    categoryId: new FormControl('zadrzanie-vp', { nonNullable: true }),
    status: new FormControl<BlogStatus>('draft', { nonNullable: true }),
    seoDescription: new FormControl('', { nonNullable: true }),
    noindex: new FormControl(false, { nonNullable: true }),
  });

  constructor() {
    this.seoMeta.updatePageMeta({
      title: 'Správa blogu — zadrzanyvodicak.sk',
      description: 'Administračný modul blogu.',
      canonicalPath: '/admin/blog',
      robots: 'noindex, nofollow',
    });
  }

  edit(slug: string): void {
    const a = this.blog.getBySlug(slug);
    if (!a) return;
    this.editingSlug.set(slug);
    this.form.setValue({
      title: a.title,
      slug: a.slug,
      excerpt: a.excerpt,
      content: a.content,
      categoryId: a.categoryId,
      status: a.status,
      seoDescription: a.seoDescription,
      noindex: a.noindex,
    });
  }

  save(): void {
    if (this.form.invalid) {
      this.message.set('Vyplňte titul, slug (a-z0-9-) a popis.');
      return;
    }
    const v = this.form.getRawValue();
    const editing = this.editingSlug();
    if (editing) {
      this.blog.update(editing, {
        title: v.title,
        excerpt: v.excerpt,
        content: v.content,
        categoryId: v.categoryId,
        status: v.status,
        seoDescription: v.seoDescription || v.excerpt,
        seoTitle: `${v.title} — zadrzanyvodicak.sk`,
        noindex: v.noindex,
        updatedAt: new Date().toISOString().slice(0, 10),
      });
      this.message.set('Článok aktualizovaný.');
    } else {
      this.blog.create({
        title: v.title,
        slug: v.slug,
        excerpt: v.excerpt,
        content: v.content,
        coverImage: '/banners/og-zadrzanyvodicak.png',
        author: 'Redakcia zadrzanyvodicak.sk',
        categoryId: v.categoryId,
        status: v.status,
        publishedAt: new Date().toISOString().slice(0, 10),
        updatedAt: new Date().toISOString().slice(0, 10),
        readingTimeMinutes: Math.max(1, Math.round(v.content.split(/\s+/).length / 200)),
        seoTitle: `${v.title} — zadrzanyvodicak.sk`,
        seoDescription: v.seoDescription || v.excerpt,
        ogImage: 'https://zadrzanyvodicak.vorkei.com/banners/og-zadrzanyvodicak.png',
        noindex: v.noindex,
      });
      this.message.set('Článok vytvorený.');
    }
    this.resetForm();
  }

  remove(slug: string): void {
    if (confirm(`Zmazať článok /blog/${slug}?`)) {
      this.blog.remove(slug);
    }
  }

  resetForm(): void {
    this.editingSlug.set(null);
    this.form.reset({ categoryId: 'zadrzanie-vp', status: 'draft', noindex: false });
  }
}
