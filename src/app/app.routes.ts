import { Routes } from '@angular/router';
import { PERSON_SLUG } from './content';
import { Home } from './home/home';
import { LAHTI_DAY_PATH, LahtiDay } from './lahti-day/lahti-day';

export const routes: Routes = [
  { path: '', component: Home, data: { lang: 'fi' } },
  { path: 'en', component: Home, data: { lang: 'en' } },
  // Deep links to a person card: scrolls to it with the CV open.
  { path: `people/${PERSON_SLUG}`, component: Home, data: { lang: 'fi', person: PERSON_SLUG } },
  { path: `en/people/${PERSON_SLUG}`, component: Home, data: { lang: 'en', person: PERSON_SLUG } },
  // Private event page: reachable only through its direct URL, never linked or indexed.
  { path: LAHTI_DAY_PATH, component: LahtiDay },
  { path: '**', redirectTo: '' },
];
