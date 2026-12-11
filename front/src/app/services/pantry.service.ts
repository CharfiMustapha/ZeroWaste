import { Injectable, PLATFORM_ID, computed, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, map, of, switchMap, tap } from 'rxjs';
import {
  FoodForm, FoodItem, FoodItemDto, FoodPriorityApi, Priority, PRIORITIES,
} from '../models/food-item.model';
import { SessionService } from './session.service';

const API_URL = 'http://localhost:8081/api';

/** Display order: urgent first, wasted always last */
const PRIORITY_ORDER: Record<Priority, number> = {
  urgent: 0, high: 1, medium: 2, low: 3, wasted: 4,
};

@Injectable({ providedIn: 'root' })
export class PantryService {
  private http = inject(HttpClient);
  private session = inject(SessionService);
  private platformId = inject(PLATFORM_ID);

  private items = signal<FoodItem[]>([]);
  loading = signal(false);
  error = signal<string | null>(null);

  /** urgent -> high -> medium -> low -> wasted, then closest expiry first */
  sortedItems = computed(() =>
    [...this.items()].sort(
      (a, b) =>
        PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority] || a.daysLeft - b.daysLeft
    )
  );
  urgentCount = computed(() => this.items().filter(i => i.priority === 'urgent').length);
  highCount = computed(() => this.items().filter(i => i.priority === 'high').length);
  mediumCount = computed(() => this.items().filter(i => i.priority === 'medium').length);
  lowCount = computed(() => this.items().filter(i => i.priority === 'low').length);
  wastedCount = computed(() => this.items().filter(i => i.priority === 'wasted').length);

  // ---------- API ----------
  load(): void {
    if (!isPlatformBrowser(this.platformId)) return; // skip on the server (SSR)

    const userId = this.session.getUserId();
    if (userId === null) {
      this.error.set('You are not logged in.');
      return;
    }
    this.loading.set(true);
    this.error.set(null);
    this.http.get<FoodItemDto[]>(`${API_URL}/fooditems/user/${userId}`).subscribe({
      next: list => {
        this.items.set(list.map(d => this.toModel(d)));
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Could not load your pantry.');
        this.loading.set(false);
      },
    });
  }

  /** Priority is never sent: the AI analysis assigns it right after the item is created */
  addItem(form: FoodForm): Observable<FoodItem[]> {
    const body = this.toDto(form);
    return this.http.post<FoodItemDto>(`${API_URL}/fooditems`, body).pipe(
      tap(d => this.items.update(list => [...list, this.toModel(d)])),
      switchMap(() => this.refreshPriorities())
    );
  }

  /** Name, quantity, unit and date can change; the current priority is sent back unchanged */
  updateItem(id: number, form: FoodForm): Observable<FoodItem[]> {
    const current = this.items().find(i => i.id === id);
    const body: FoodItemDto = {
      ...this.toDto(form),
      id,
      priority: current ? (current.priority.toUpperCase() as FoodPriorityApi) : undefined,
    };
    return this.http.put<FoodItemDto>(`${API_URL}/fooditems/${id}`, body).pipe(
      tap(d => this.items.update(list => list.map(i => (i.id === id ? this.toModel(d) : i)))),
      switchMap(() => this.refreshPriorities())
    );
  }

  deleteItem(id: number): Observable<void> {
    return this.http.delete<void>(`${API_URL}/fooditems/${id}`).pipe(
      tap(() => this.items.update(list => list.filter(i => i.id !== id)))
    );
  }

  /** POST /food-priority/analyze/{userId} -> items with refreshed priorities */
  analyze(): Observable<FoodItem[]> {
    const userId = this.requireUserId();
    return this.http.post<FoodItemDto[]>(`${API_URL}/food-priority/analyze/${userId}`, {}).pipe(
      map(list => list.map(d => this.toModel(d))),
      tap(list => this.items.set(list))
    );
  }

  /** After add/update the backend priority is stale, so re-run the analysis (falls back silently) */
  private refreshPriorities(): Observable<FoodItem[]> {
    return this.analyze().pipe(catchError(() => of(this.items())));
  }

  // ---------- Helpers ----------
  private requireUserId(): number {
    const id = this.session.getUserId();
    if (id === null) throw new Error('User not logged in');
    return id;
  }

  private toDto(form: FoodForm): FoodItemDto {
    return {
      name: form.name.trim(),
      quantity: form.quantity,
      unit: form.unit,
      expirationDate: form.expirationDate,
      user: { id: this.requireUserId() },
    };
  }

  private toModel(d: FoodItemDto): FoodItem {
    const daysLeft = this.daysUntil(d.expirationDate);
    const fromApi = d.priority?.toString().toLowerCase() as Priority | undefined;
    return {
      id: d.id!,
      name: d.name,
      quantity: d.quantity,
      unit: d.unit,
      expirationDate: d.expirationDate,
      daysLeft,
      priority: fromApi && PRIORITIES.includes(fromApi) ? fromApi : this.priorityFromDays(daysLeft),
    };
  }

  /** Fallback only, used when the API returns no priority */
  priorityFromDays(days: number): Priority {
    if (days < 0) return 'wasted';
    if (days <= 1) return 'urgent';
    if (days <= 3) return 'high';
    if (days <= 7) return 'medium';
    return 'low';
  }

  daysUntil(dateStr: string): number {
    if (!dateStr) return 0;
    const [y, m, d] = dateStr.split('-').map(Number);
    const target = new Date(y, m - 1, d);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return Math.round((target.getTime() - today.getTime()) / 86_400_000);
  }

  dateFromDays(days: number): string {
    const d = new Date();
    d.setDate(d.getDate() + days);
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${d.getFullYear()}-${mm}-${dd}`;
  }
}