import { DOCUMENT, ViewportScroller } from '@angular/common';
import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  template: '<router-outlet />',
})
export class App {
  constructor() {
    // Keep anchored sections clear of the sticky top bar, which is taller on phones.
    const doc = inject(DOCUMENT);
    inject(ViewportScroller).setOffset(() => {
      const bar = doc.querySelector('.topbar');
      return [0, bar ? bar.getBoundingClientRect().height + 8 : 80];
    });
  }
}
