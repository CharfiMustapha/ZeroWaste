import { Component, signal, inject, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import {
  LucideAngularModule,
  ChefHat, Sparkles, Salad, CookingPot, Trash2, X, TriangleAlert, LoaderCircle, CircleCheck,
} from 'lucide-angular';
import { RecipeService } from '../../../services/recipe.service';
import { Recipe } from '../../../models/recipe.model';
import { RecipeCard } from '../../../components/recipe-card/recipe-card';
import { DashboardSidebar } from '../../../components/dashboard-sidebar/dashboard-sidebar';
import { DashboardMobileTopbar } from '../../../components/dashboard-mobile-topbar/dashboard-mobile-topbar';

@Component({
  selector: 'app-recipes',
  imports: [LucideAngularModule, RecipeCard, DashboardSidebar, DashboardMobileTopbar],
  templateUrl: './recipes.html',
  styleUrl: './recipes.css',
})
export class RecipesPage implements OnInit {
  recipeService = inject(RecipeService);
  private router = inject(Router);

  mobileOpen = signal(false);

  // Delete state
  deleteTarget = signal<Recipe | null>(null);
  deleting = signal(false);

  // Cook state
  cookingId = signal<number | null>(null);
  cookMessage = signal<{ type: 'success' | 'error'; text: string } | null>(null);

  icons = {
    chef: ChefHat, sparkles: Sparkles, salad: Salad, pot: CookingPot,
    trash: Trash2, close: X, alert: TriangleAlert, loader: LoaderCircle,
    success: CircleCheck,
  };

  ngOnInit() {
    this.recipeService.load();
  }

  openMobile() { this.mobileOpen.set(true); }
  closeMobile() { this.mobileOpen.set(false); }

  // ---------- Generate ----------
  generateNewRecipe() {
    if (this.recipeService.generating()) return;
    this.cookMessage.set(null);
    this.recipeService.generate().subscribe({
      error: () => { /* the service already sets the error banner */ },
    });
  }

  // ---------- Cook ----------
  cook(recipe: Recipe) {
    if (this.cookingId() !== null) return;

    this.cookingId.set(recipe.id);
    this.cookMessage.set(null);
    this.recipeService.cook(recipe.id).subscribe({
      next: msg => {
        this.cookingId.set(null);
        this.cookMessage.set({
          type: 'success',
          text: msg || `${recipe.name} cooked. Your pantry has been updated.`,
        });
      },
      error: err => {
        this.cookingId.set(null);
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
  confirmDelete(recipe: Recipe) { this.deleteTarget.set(recipe); }
  cancelDelete() { this.deleteTarget.set(null); }

  executeDelete() {
    const target = this.deleteTarget();
    if (!target) return;

    this.deleting.set(true);
    this.recipeService.delete(target.id).subscribe({
      next: () => { this.deleting.set(false); this.deleteTarget.set(null); },
      error: () => {
        this.deleting.set(false);
        this.deleteTarget.set(null);
        this.recipeService.error.set('Could not delete the recipe.');
      },
    });
  }

  // ---------- Details ----------
  viewDetails(recipe: Recipe) {
    this.router.navigate(['/dashboard/recipes', recipe.id]);
  }
}