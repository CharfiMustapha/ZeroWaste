import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DashboardSidebar } from '../../components/dashboard-sidebar/dashboard-sidebar';
import { DashboardMobileTopbar } from '../../components/dashboard-mobile-topbar/dashboard-mobile-topbar';
import { Hero } from '../../models/stats.model';
import { StatsService } from '../../services/stats.service';

const CIRCUMFERENCE = 2 * Math.PI * 60;

@Component({
  selector: 'app-dashboard',
  imports: [RouterLink, DashboardSidebar, DashboardMobileTopbar],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class DashboardPage implements OnInit {
  private statsService = inject(StatsService);

  mobileOpen = signal(false);
  stats = this.statsService.stats;
  loading = this.statsService.loading;
  error = this.statsService.error;

  // ---------- Priority donut ----------
  donut = computed(() => {
    const o = this.stats()?.overview;
    const parts = [
      { key: 'urgent', label: 'Urgent', value: o?.urgent ?? 0 },
      { key: 'high', label: 'High', value: o?.high ?? 0 },
      { key: 'medium', label: 'Medium', value: o?.medium ?? 0 },
      { key: 'low', label: 'Low', value: o?.low ?? 0 },
      { key: 'wasted', label: 'Wasted', value: o?.wasted ?? 0 },
    ];
    const total = parts.reduce((sum, p) => sum + p.value, 0);
    let offset = 0;
    const segments = parts.map(p => {
      const length = total ? (p.value / total) * CIRCUMFERENCE : 0;
      const seg = { ...p, dash: `${length} ${CIRCUMFERENCE - length}`, offset: -offset };
      offset += length;
      return seg;
    });
    return { total, parts, segments };
  });

  // ---------- Expiry timeline ----------
  timeline = computed(() => {
    const list = this.stats()?.expiryTimeline ?? [];
    const max = Math.max(1, ...list.map(b => b.count));
    return list.map((b, i) => ({
      date: b.date,
      count: b.count,
      height: (b.count / max) * 110,
      tone: i < 2 ? 'urgent' : i < 4 ? 'high' : 'medium',
      label: i === 0 ? 'Today' : this.parseDate(b.date).toLocaleDateString('en-US', { weekday: 'short' }),
    }));
  });

  // ---------- Waste trend ----------
  trend = computed(() => {
    const weeks = this.stats()?.wasteTrend ?? [];
    if (!weeks.length) return null;
    const max = Math.max(1, ...weeks.map(w => w.count));
    const step = weeks.length > 1 ? 340 / (weeks.length - 1) : 0;
    const pts = weeks.map((w, i) => ({
      x: 30 + i * step,
      y: 120 - (w.count / max) * 90,
      count: w.count,
      label: this.formatDate(w.weekStart),
    }));
    return { pts, line: pts.map(p => `${p.x},${p.y}`).join(' ') };
  });

  // ---------- Most used food items ----------
  ingredients = computed(() => {
    const list = this.stats()?.topIngredients ?? [];
    const max = Math.max(1, ...list.map(i => i.recipes));
    return list.map(i => ({ ...i, pct: (i.recipes / max) * 100 }));
  });

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.statsService.load();
  }

  // ---------- Template helpers ----------
  heroMessage(h: Hero): string {
    if (h.recipesFound === 0) {
      return 'No recipe uses them yet. Generate one from the recipes page.';
    }
    return `Your recipe agent found ${h.recipesFound} ${this.plural(h.recipesFound, 'recipe', 'recipes')} that use ${h.itemsCoveredByRecipes} of them.`;
  }

  plural(n: number, one: string, many: string): string {
    return n === 1 ? one : many;
  }

  daysLabel(days: number): string {
    if (days < 0) return 'Expired';
    if (days === 0) return 'Today';
    return `${days}d left`;
  }

  unitLabel(unit: string): string {
    const units: Record<string, string> = { KG: 'kg', G: 'g', L: 'L', ML: 'ml', PIECES: 'pcs' };
    return units[unit] ?? unit;
  }

  priorityClass(priority: string): string {
    return priority.toLowerCase();
  }

  formatDate(iso: string): string {
    return this.parseDate(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  }

  private parseDate(iso: string): Date {
    const [y, m, d] = iso.split('-').map(Number);
    return new Date(y, m - 1, d);
  }

  openMobile() { this.mobileOpen.set(true); }
  closeMobile() { this.mobileOpen.set(false); }
}