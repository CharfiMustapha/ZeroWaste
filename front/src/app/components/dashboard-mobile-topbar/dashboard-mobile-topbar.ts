import { Component, Input, output } from '@angular/core';

@Component({
  selector: 'app-dashboard-mobile-topbar',
  template: `
    <div class="mobile-topbar">
      <button class="menu-btn" (click)="menuOpen.emit()" aria-label="Open menu">
        <span></span><span></span><span></span>
      </button>
      <span class="mobile-title">{{ title }}</span>
    </div>
  `,
  styles: [`
    .mobile-topbar {
      display: none;
      align-items: center;
      gap: 16px;
      padding: 16px 20px;
      background: var(--white);
      border-bottom: 1px solid var(--neutral-200);
      position: sticky;
      top: 0;
      z-index: 50;
    }
    .menu-btn {
      display: flex; flex-direction: column; gap: 5px;
      background: none; border: none; cursor: pointer; padding: 6px;
    }
    .menu-btn span {
      width: 22px; height: 2px;
      background: var(--neutral-800); border-radius: 2px;
    }
    .mobile-title { font-weight: 700; font-size: 1.1rem; }
    @media (max-width: 768px) {
      .mobile-topbar { display: flex; }
    }
  `],
})
export class DashboardMobileTopbar {
  @Input() title = 'Dashboard';
  menuOpen = output<void>();
}
