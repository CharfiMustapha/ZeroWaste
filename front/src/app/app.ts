import { Component, inject } from '@angular/core';
import { RouterOutlet, Router } from '@angular/router';
import { Footer } from './components/footer/footer';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Footer],
  template: `
    <main class="app-main">
      <router-outlet />
    </main>
    @if (showFooter()) {
      <app-footer />
    }
  `,
})
export class App {
  private router = inject(Router);

  showFooter() {
    const url = this.router.url;
    return !(
      url.startsWith('/dashboard') ||
      url.startsWith('/login') ||
      url.startsWith('/register')
    );
  }
}