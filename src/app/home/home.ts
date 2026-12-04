import { DOCUMENT, ViewportScroller } from '@angular/common';
import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  input,
  signal,
} from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { RouterLink } from '@angular/router';
import {
  BUSINESS_ID,
  COMPANY,
  CONTENT,
  EINVOICE,
  EMAIL,
  GITHUB,
  Lang,
  PERSON,
  PERSON_SLUG,
  personPath,
  PHONE,
  PHONE_HREF,
  SITE_URL,
} from '../content';

/** Current month as MM/YYYY. */
function monthStamp(date = new Date()): string {
  return String(date.getMonth() + 1).padStart(2, '0') + '/' + date.getFullYear();
}

@Component({
  selector: 'app-home',
  imports: [RouterLink],
  templateUrl: './home.html',
  styleUrl: './home.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Home {
  /** Bound from the route data. */
  readonly lang = input<Lang>('fi');
  /** Slug from the route data when opened through a person deep link. */
  readonly person = input<string>();

  protected readonly t = computed(() => CONTENT[this.lang()]);
  protected readonly fi = CONTENT.fi;
  protected readonly en = CONTENT.en;

  protected readonly email = EMAIL;
  protected readonly phone = PHONE;
  protected readonly phoneHref = PHONE_HREF;
  protected readonly github = GITHUB;
  protected readonly businessId = BUSINESS_ID;
  protected readonly company = COMPANY;
  protected readonly einvoice = EINVOICE;
  /** Which tab of the company card is showing. */
  protected readonly companyTab = signal<'info' | 'einvoice'>('info');
  protected readonly personName = PERSON;
  protected readonly personSlug = PERSON_SLUG;
  /** Deep link to the person card in the current language, plus both language versions. */
  protected readonly personHref = computed(() => personPath(this.t()));
  protected readonly fiHref = computed(() => (this.person() ? personPath(this.fi) : this.fi.path));
  protected readonly enHref = computed(() => (this.person() ? personPath(this.en) : this.en.path));

  /** Arrow-key navigation between the company card tabs. */
  protected switchCompanyTab(tab: 'info' | 'einvoice'): void {
    this.companyTab.set(tab);
    this.document.getElementById('company-tab-' + tab)?.focus();
  }
  protected readonly linkCopied = signal(false);
  /** The page is prerendered at build time, so the month and year are refreshed in the browser. */
  protected readonly month = signal(monthStamp());
  protected readonly year = signal(new Date().getFullYear());
  protected readonly cvOpen = signal(false);
  private copiedTimer?: ReturnType<typeof setTimeout>;

  private readonly document = inject(DOCUMENT);
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);
  private readonly scroller = inject(ViewportScroller);

  constructor() {
    effect(() => this.applyHead());
    // A person deep link opens the CV, also in the prerendered HTML.
    effect(() => {
      if (this.person()) {
        this.cvOpen.set(true);
      }
    });
    afterNextRender(() => {
      this.month.set(monthStamp());
      this.year.set(new Date().getFullYear());
      const slug = this.person();
      if (slug) {
        // Wait for the router's own scroll to the top before scrolling to the card.
        setTimeout(() => this.scroller.scrollToAnchor(slug));
      }
    });
  }

  /** Copies the deep link to the clipboard; without clipboard access the link just opens. */
  protected copyPersonLink(event: MouseEvent): void {
    const clipboard = this.document.defaultView?.navigator.clipboard;
    if (!clipboard || event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) {
      return;
    }
    event.preventDefault();
    clipboard.writeText(SITE_URL + this.personHref()).then(
      () => {
        this.linkCopied.set(true);
        clearTimeout(this.copiedTimer);
        this.copiedTimer = setTimeout(() => this.linkCopied.set(false), 2000);
      },
      () => this.document.defaultView?.location.assign(this.personHref()),
    );
  }

  /** Opens the CV and scrolls to the person card; modified clicks follow the deep link. */
  protected openCv(event: MouseEvent): void {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) {
      return;
    }
    event.preventDefault();
    this.cvOpen.set(true);
    this.scroller.scrollToAnchor(this.personSlug);
  }

  protected toggleCv(): void {
    this.cvOpen.update((open) => !open);
  }

  private applyHead(): void {
    const t = this.t();
    const doc = this.document;
    const url = SITE_URL + (this.person() ? personPath(t) : t.path === '/' ? '/' : t.path);

    doc.documentElement.lang = t.lang;
    this.title.setTitle(t.meta.title);
    this.meta.updateTag({ name: 'description', content: t.meta.description });
    this.meta.updateTag({ property: 'og:title', content: t.meta.title });
    this.meta.updateTag({ property: 'og:description', content: t.meta.description });
    this.meta.updateTag({ property: 'og:url', content: url });
    this.meta.updateTag({ property: 'og:type', content: 'website' });
    this.meta.updateTag({ property: 'og:image', content: SITE_URL + '/img/jarkko.webp' });
    this.meta.updateTag({ property: 'og:locale', content: t.lang === 'fi' ? 'fi_FI' : 'en_GB' });

    this.setLink('canonical', url);
    this.setLink('alternate', SITE_URL + '/', 'fi');
    this.setLink('alternate', SITE_URL + '/en', 'en');
    this.setLink('alternate', SITE_URL + '/', 'x-default');
  }

  private setLink(rel: string, href: string, hreflang?: string): void {
    const head = this.document.head;
    const selector = hreflang ? `link[rel="${rel}"][hreflang="${hreflang}"]` : `link[rel="${rel}"]`;
    let link = head.querySelector<HTMLLinkElement>(selector);
    if (!link) {
      link = this.document.createElement('link');
      link.rel = rel;
      if (hreflang) {
        link.hreflang = hreflang;
      }
      head.appendChild(link);
    }
    link.href = href;
  }
}
