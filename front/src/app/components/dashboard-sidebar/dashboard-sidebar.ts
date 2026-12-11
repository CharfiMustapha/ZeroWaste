import { Component, signal, computed, Input, output, OnInit, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, Router } from '@angular/router';
import { SessionService } from '../../services/session.service'; // adjust path

@Component({
  selector: 'app-dashboard-sidebar',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './dashboard-sidebar.html',
  styleUrl: './dashboard-sidebar.css',
})
export class DashboardSidebar implements OnInit {
  private router = inject(Router);
  private session = inject(SessionService);

  @Input() mobileOpen = false;
  navClose = output<void>();

  fullName = signal('');
  email = signal('');

  initials = computed(() => {
    const parts = this.fullName().trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return '?';
    return parts.slice(0, 2).map((p) => p[0]).join('').toUpperCase();
  });

  ngOnInit() {
    this.fullName.set(this.session.getFullName());
    this.email.set(this.session.getEmail());
  }

  logout() {
    this.session.clear();
    this.router.navigate(['/']);
  }
}