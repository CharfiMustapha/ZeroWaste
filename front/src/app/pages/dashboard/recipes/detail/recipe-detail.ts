import { Component, signal, computed, inject, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import {
  LucideAngularModule,
  ArrowLeft, Trash2, Timer, Users, Salad, ListOrdered, Sparkles, CookingPot,
  ChefHat, X, TriangleAlert, CircleCheck, UtensilsCrossed, LoaderCircle,
} from 'lucide-angular';
import { RecipeService } from '../../../../services/recipe.service';
import { Recipe, imageSrc, parseSteps } from '../../../../models/recipe.model';
import { UNIT_LABELS, FoodUnit } from '../../../../models/food-item.model';
import { DashboardSidebar } from '../../../../components/dashboard-sidebar/dashboard-sidebar';
import { DashboardMobileTopbar } from '../../../../components/dashboard-mobile-topbar/dashboard-mobile-topbar';

@Component({
  selector: 'app-recipe-detail',
  imports: [LucideAngularModule, DashboardSidebar, DashboardMobileTopbar],
  templateUrl: './recipe-detail.html',
  styleUrl: './recipe-detail.css',
})
export class RecipeDetailPage implements OnInit {
  private recipeService = inject(RecipeService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  mobileOpen = signal(false);
  loading = signal(true);
  notFound = signal(false);
  recipe = signal<Recipe | null>(null);

  showDeleteModal = signal(false);
  deleting = signal(false);

  cooking = signal(false);
  cookMessage = signal<{ type: 'success' | 'error'; text: string } | null>(null);

  steps = computed(() => parseSteps(this.recipe()?.instructions));
  image = computed(() => imageSrc(this.recipe()?.image));

  icons = {
    back: ArrowLeft, trash: Trash2, timer: Timer, users: Users, salad: Salad,
    steps: ListOrdered, sparkles: Sparkles, pot: CookingPot, chef: ChefHat,
    close: X, alert: TriangleAlert, success: CircleCheck, empty: UtensilsCrossed,
    loader: LoaderCircle,
  };

  ngOnInit() {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (!Number.isFinite(id) || id <= 0) {
      this.notFound.set(true);
      this.loading.set(false);
      return;
    }

    this.recipeService.getById(id).subscribe({
      next: r => { this.recipe.set(r); this.loading.set(false); },
      error: () => { this.notFound.set(true); this.loading.set(false); },
    });
  }

  unitLabel(u: FoodUnit) { return UNIT_LABELS[u] ?? u; }

  openMobile() { this.mobileOpen.set(true); }
  closeMobile() { this.mobileOpen.set(false); }

  goBack() {
    this.router.navigate(['/dashboard/recipes']);
  }

  // ---------- Cook ----------
  cook() {
    const r = this.recipe();
    if (!r || this.cooking()) return;

    this.cooking.set(true);
    this.cookMessage.set(null);
    this.recipeService.cook(r.id).subscribe({
      next: msg => {
        this.cooking.set(false);
        this.cookMessage.set({ type: 'success', text: msg || 'Recipe cooked. Your pantry has been updated.' });
      },
      error: err => {
        this.cooking.set(false);
        this.cookMessage.set({
          type: 'error',
          text: this.recipeService.messageFrom(
            err,
            'Could not cook this recipe. Check that your pantry has enough ingredients.'
          ),
        });
      },
    });
  }

  // ---------- Delete ----------
  confirmDelete() { this.showDeleteModal.set(true); }
  cancelDelete() { this.showDeleteModal.set(false); }

  executeDelete() {
    const r = this.recipe();
    if (!r) return;

    this.deleting.set(true);
    this.recipeService.delete(r.id).subscribe({
      next: () => {
        this.deleting.set(false);
        this.showDeleteModal.set(false);
        this.goBack();
      },
      error: () => {
        this.deleting.set(false);
        this.showDeleteModal.set(false);
        this.cookMessage.set({ type: 'error', text: 'Could not delete the recipe.' });
      },
    });
  }
}