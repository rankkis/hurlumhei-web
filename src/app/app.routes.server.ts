import { RenderMode, ServerRoute } from '@angular/ssr';

/** Every page is prerendered to static HTML for GitHub Pages. */
export const serverRoutes: ServerRoute[] = [
  { path: '', renderMode: RenderMode.Prerender },
  { path: 'en', renderMode: RenderMode.Prerender },
  { path: 'people/**', renderMode: RenderMode.Prerender },
  { path: 'en/people/**', renderMode: RenderMode.Prerender },
  { path: 'lahti-day-16-3-2027', renderMode: RenderMode.Prerender },
  { path: '**', renderMode: RenderMode.Client },
];
