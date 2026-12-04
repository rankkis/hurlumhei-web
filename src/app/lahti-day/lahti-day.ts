import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { EMAIL, PHONE, PHONE_HREF } from '../content';

/** Path of the page. It is not linked from anywhere: only people with the URL find it. */
export const LAHTI_DAY_PATH = 'lahti-day-16-3-2027';

/**
 * Background photos of the page, in public/img/lahti-day. Leave a value empty until the photo
 * exists: the block then shows a dark placeholder instead.
 */
const PHOTOS = {
  hero: 'lahti.webp',
  morning: 'malski.webp',
  lunch: 'lunch.webp',
  transfer: '',
  dinner: '',
  game: '',
  evening: '',
};

/** Private invitation and program for Lahti Day 16.3.2027, hosted with Moose Solutions. */
@Component({
  selector: 'app-lahti-day',
  templateUrl: './lahti-day.html',
  styleUrl: './lahti-day.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LahtiDay {
  protected readonly email = EMAIL;
  protected readonly phone = PHONE;
  protected readonly phoneHref = PHONE_HREF;
  protected readonly ticketUrl =
    'https://www.lippu.fi/event/pelicans-runkosarja-2026-2027-wemasto-areena-22041243/';

  constructor() {
    inject(Title).setTitle('Lahti Day 16.3.2027 · Hurlumhei × Moose Solutions');
    const meta = inject(Meta);
    // Keep the page out of search engines and link previews.
    meta.updateTag({ name: 'robots', content: 'noindex, nofollow, noarchive, nosnippet' });
    meta.updateTag({ name: 'description', content: 'Yksityinen kutsu.' });
  }

  /** CSS background for a photo block, or nothing for the placeholder. */
  protected photo(key: keyof typeof PHOTOS): string | null {
    const file = PHOTOS[key];
    return file ? `url('/img/lahti-day/${file}')` : null;
  }
}
