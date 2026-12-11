import { Injectable, PLATFORM_ID, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import {
  AtRiskItem, DashboardStats, ExpiryBucket, Hero, Overview, TopIngredient, WasteWeek,
} from '../models/stats.model';
import { SessionService } from './session.service';

const API_URL = 'http://localhost:8081/api';
const NOT_LOGGED_IN = 'You are not logged in.';

/** All calls to the /stats endpoints of the Spring Boot API */
@Injectable({ providedIn: 'root' })
export class StatsService {
  private http = inject(HttpClient);
  private session = inject(SessionService);
  private platformId = inject(PLATFORM_ID);

  stats = signal<DashboardStats | null>(null);
  loading = signal(false);
  error = signal<string | null>(null);

  // ---------- Dashboard state ----------
  /** GET /stats/dashboard: loads everything in one call and fills the signals */
  load(): void {
    if (!isPlatformBrowser(this.platformId)) return; // skip on the server (SSR)

    if (this.session.getUserId() === null) {
      this.error.set(NOT_LOGGED_IN);
      return;
    }

    this.loading.set(true);
    this.error.set(null);
    this.getDashboard().subscribe({
      next: data => {
        this.stats.set(data);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Could not load your dashboard.');
        this.loading.set(false);
      },
    });
  }

  // ---------- API calls ----------
  getDashboard(): Observable<DashboardStats> {
    return this.get<DashboardStats>('dashboard');
  }

  getHero(): Observable<Hero> {
    return this.get<Hero>('hero');
  }

  getOverview(): Observable<Overview> {
    return this.get<Overview>('overview');
  }

  getExpiryTimeline(days = 7): Observable<ExpiryBucket[]> {
    return this.get<ExpiryBucket[]>('expiry-timeline', { days });
  }

  getAtRiskItems(limit = 5): Observable<AtRiskItem[]> {
    return this.get<AtRiskItem[]>('at-risk', { limit });
  }

  getWasteTrend(weeks = 6): Observable<WasteWeek[]> {
    return this.get<WasteWeek[]>('waste-trend', { weeks });
  }

  getTopIngredients(limit = 5): Observable<TopIngredient[]> {
    return this.get<TopIngredient[]>('top-ingredients', { limit });
  }

  getTotalRecipes(): Observable<number> {
    return this.get<number>('recipes');
  }

  // ---------- Helper ----------
  /** Adds the connected user's id to every request */
  private get<T>(path: string, params: Record<string, string | number> = {}): Observable<T> {
    const userId = this.session.getUserId();
    if (userId === null) return throwError(() => new Error(NOT_LOGGED_IN));

    return this.http.get<T>(`${API_URL}/stats/${path}`, { params: { userId, ...params } });
  }
}