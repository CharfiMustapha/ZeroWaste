import { Injectable, PLATFORM_ID, computed, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Observable, finalize, of, tap, throwError } from 'rxjs';
import { Recipe } from '../models/recipe.model';
import { SessionService } from './session.service';

const API_URL = 'http://localhost:8081/api';
const NOT_LOGGED_IN = 'You are not logged in.';

/** One service for the recipes list page AND the recipe detail page */
@Injectable({ providedIn: 'root' })
export class RecipeService {
  private http = inject(HttpClient);
  private session = inject(SessionService);
  private platformId = inject(PLATFORM_ID);

  recipes = signal<Recipe[]>([]);
  loading = signal(false);
  generating = signal(false);
  error = signal<string | null>(null);

  totalRecipes = computed(() => this.recipes().length);
  totalIngredients = computed(() =>
    this.recipes().reduce((sum, r) => sum + (r.ingredients?.length ?? 0), 0)
  );

  // ---------- List ----------
  /** GET /recipes/user/{userId} */
  load(): void {
    if (!isPlatformBrowser(this.platformId)) return; // skip on the server (SSR)

    const userId = this.session.getUserId();
    if (userId === null) {
      this.error.set(NOT_LOGGED_IN);
      return;
    }

    this.loading.set(true);
    this.error.set(null);
    this.http.get<Recipe[]>(`${API_URL}/recipes/user/${userId}`).subscribe({
      next: list => {
        this.recipes.set([...list].sort((a, b) => b.id - a.id)); // newest first
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Could not load your recipes.');
        this.loading.set(false);
      },
    });
  }

  // ---------- Detail ----------
  /** Uses the loaded list when possible, otherwise GET /recipes/{id} */
  getById(id: number): Observable<Recipe> {
    const cached = this.recipes().find(r => r.id === id);
    if (cached) return of(cached);
    return this.http.get<Recipe>(`${API_URL}/recipes/${id}`);
  }

  // ---------- Actions ----------
  /** POST /generate/{userId}: the AI agent creates a recipe from the user's pantry */
  generate(): Observable<Recipe> {
    const userId = this.session.getUserId();
    if (userId === null) {
      this.error.set(NOT_LOGGED_IN);
      return throwError(() => new Error(NOT_LOGGED_IN));
    }

    this.generating.set(true);
    this.error.set(null);
    return this.http.post<Recipe>(`${API_URL}/generate/${userId}`, {}).pipe(
      tap({
        next: recipe => this.recipes.update(list => [recipe, ...list]),
        error: () =>
          this.error.set('Could not generate a recipe. Make sure your pantry has items and try again.'),
      }),
      finalize(() => this.generating.set(false))
    );
  }

  /** DELETE /recipes/{id} */
  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${API_URL}/recipes/${id}`).pipe(
      tap(() => this.recipes.update(list => list.filter(r => r.id !== id)))
    );
  }

  /** POST /recipes/{recipeId}/cook/{userId}: returns a plain text message */
  cook(recipeId: number): Observable<string> {
    const userId = this.session.getUserId();
    if (userId === null) return throwError(() => new Error(NOT_LOGGED_IN));

    return this.http.post(`${API_URL}/recipes/${recipeId}/cook/${userId}`, {}, { responseType: 'text' });
  }

  /** Extracts a readable message from an HTTP error */
  messageFrom(err: unknown, fallback: string): string {
    const body = (err as { error?: unknown })?.error;
    if (typeof body === 'string' && body.length > 0 && body.length < 200) return body;
    const msg = (body as { message?: unknown } | null)?.message;
    if (typeof msg === 'string' && msg) return msg;
    return fallback;
  }
}