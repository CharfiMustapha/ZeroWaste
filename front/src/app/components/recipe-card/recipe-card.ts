import { Component, Input, output } from '@angular/core';
import {
  LucideAngularModule,
  ChefHat, Eye, Check, Trash2, LoaderCircle, Timer, Users, Salad,
} from 'lucide-angular';
import { Recipe, imageSrc } from '../../models/recipe.model';

@Component({
  selector: 'app-recipe-card',
  imports: [LucideAngularModule],
  templateUrl: './recipe-card.html',
  styleUrl: './recipe-card.css',
})
export class RecipeCard {
  private _recipe!: Recipe;

  @Input({ required: true })
  set recipe(value: Recipe) {
    this._recipe = value;
    // Computed once per recipe: the base64 string is very long, so it must not be rebuilt on every change detection
    this.imageUrl = imageSrc(value.image);
  }
  get recipe(): Recipe {
    return this._recipe;
  }

  imageUrl: string | null = null;
  /** True while this recipe is being cooked (shows a spinner on the check button) */
  @Input() cooking = false;

  onDetails = output<void>();
  onCook = output<void>();
  onDelete = output<void>();

  icons = {
    chef: ChefHat, view: Eye, check: Check, trash: Trash2, loader: LoaderCircle,
    timer: Timer, users: Users, salad: Salad,
  };

  get ingredientNames(): string {
    return (this.recipe.ingredients ?? []).map(i => i.name).join(', ');
  }

  get ingredientCount(): number {
    return this.recipe.ingredients?.length ?? 0;
  }
}