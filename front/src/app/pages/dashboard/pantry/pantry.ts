import { Component, signal, computed, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import {
  LucideAngularModule,
  Plus, Package, PackageX, Flame, Zap, Clock, Leaf, Pencil, Trash2, X,
  Target, ChefHat, Sparkles, Apple, TriangleAlert, LoaderCircle,
} from 'lucide-angular';
import { PantryService } from '../../../services/pantry.service';
import {
  FoodItem, FoodUnit, Priority, FOOD_UNITS, UNIT_LABELS,
} from '../../../models/food-item.model';
import { DashboardSidebar } from '../../../components/dashboard-sidebar/dashboard-sidebar';
import { DashboardMobileTopbar } from '../../../components/dashboard-mobile-topbar/dashboard-mobile-topbar';

type FilterPriority = Priority | 'all';

/** Route of your recipe agent page: change it to your real route */
const RECIPE_AGENT_ROUTE = '/dashboard/recipes';

interface AiRec {
  icon: any;
  title: string;
  description: string;
  priority: Priority;
  /** When set, the card shows a button that opens the recipe agent with these items */
  recipeItems?: string[];
}

@Component({
  selector: 'app-pantry',
  imports: [FormsModule, LucideAngularModule, DashboardSidebar, DashboardMobileTopbar],
  templateUrl: './pantry.html',
  styleUrl: './pantry.css',
})
export class PantryPage implements OnInit {
  pantry = inject(PantryService);
  private router = inject(Router);

  mobileOpen = signal(false);
  filter = signal<FilterPriority>('all');

  units = FOOD_UNITS;

  icons = {
    plus: Plus, package: Package, wasted: PackageX, flame: Flame, zap: Zap,
    clock: Clock, leaf: Leaf, pencil: Pencil, trash: Trash2, close: X,
    target: Target, chef: ChefHat, sparkles: Sparkles, apple: Apple,
    alert: TriangleAlert, loader: LoaderCircle,
  };

  private priorityIcons: Record<Priority, any> = {
    wasted: PackageX, urgent: Flame, high: Zap, medium: Clock, low: Leaf,
  };

  // Modal state
  showModal = signal(false);
  saving = signal(false);
  editingId = signal<number | null>(null);
  formName = '';
  formQty = 1;
  formUnit: FoodUnit = 'PIECES';
  formDate = '';

  // Delete state
  deleteTarget = signal<FoodItem | null>(null);

  // AI state
  showAI = signal(false);
  aiLoading = signal(false);
  aiRecommendations = signal<AiRec[]>([]);

  filteredItems = computed(() => {
    const f = this.filter();
    const items = this.pantry.sortedItems();
    return f === 'all' ? items : items.filter(i => i.priority === f);
  });

  ngOnInit() {
    this.pantry.load();
  }

  // Template helpers
  priorityIcon(p: Priority) { return this.priorityIcons[p]; }
  unitLabel(u: FoodUnit) { return UNIT_LABELS[u] ?? u; }

  openMobile() { this.mobileOpen.set(true); }
  closeMobile() { this.mobileOpen.set(false); }

  // ---------- Add / Edit (priority is never set here: the AI assigns it) ----------
  openAddModal() {
    this.editingId.set(null);
    this.formName = '';
    this.formQty = 1;
    this.formUnit = 'PIECES';
    this.formDate = this.pantry.dateFromDays(3);
    this.showModal.set(true);
  }

  openEditModal(item: FoodItem) {
    this.editingId.set(item.id);
    this.formName = item.name;
    this.formQty = item.quantity;
    this.formUnit = item.unit;
    this.formDate = item.expirationDate;
    this.showModal.set(true);
  }

  closeModal() {
    this.showModal.set(false);
    this.editingId.set(null);
  }

  saveItem() {
    if (!this.formName.trim() || !(this.formQty > 0) || !this.formDate) return;

    const form = {
      name: this.formName,
      quantity: this.formQty,
      unit: this.formUnit,
      expirationDate: this.formDate,
    };
    const id = this.editingId();
    const request$ = id !== null ? this.pantry.updateItem(id, form) : this.pantry.addItem(form);

    this.saving.set(true);
    request$.subscribe({
      next: () => { this.saving.set(false); this.closeModal(); },
      error: () => { this.saving.set(false); this.pantry.error.set('Could not save the item.'); },
    });
  }

  // ---------- Delete ----------
  confirmDelete(item: FoodItem) { this.deleteTarget.set(item); }
  cancelDelete() { this.deleteTarget.set(null); }

  executeDelete() {
    const target = this.deleteTarget();
    if (!target) return;
    this.pantry.deleteItem(target.id).subscribe({
      next: () => this.deleteTarget.set(null),
      error: () => {
        this.deleteTarget.set(null);
        this.pantry.error.set('Could not delete the item.');
      },
    });
  }

  // ---------- AI ----------
  runAIAnalysis() {
    this.showAI.set(true);
    this.aiLoading.set(true);
    this.aiRecommendations.set([]);

    this.pantry.analyze().subscribe({
      next: () => { this.aiLoading.set(false); this.generateRecommendations(); },
      error: () => {
        this.aiLoading.set(false);
        this.pantry.error.set('AI analysis failed. Showing local suggestions.');
        this.generateRecommendations();
      },
    });
  }

  closeAI() { this.showAI.set(false); }

  /** Opens the recipe agent page with the selected items as ingredients */
  goToRecipeAgent(items: string[]) {
    this.closeAI();
    this.router.navigate([RECIPE_AGENT_ROUTE], {
      queryParams: { ingredients: items.join(',') },
    });
  }

  private generateRecommendations() {
    const items = this.pantry.sortedItems();
    const by = (p: Priority) => items.filter(i => i.priority === p).map(i => i.name);
    const wasted = by('wasted');
    const urgent = by('urgent');
    const high = by('high');

    const recs: AiRec[] = [];

    // What to take off (already expired)
    if (wasted.length) {
      recs.push({
        icon: Trash2,
        title: `Take off ${wasted.join(', ')}`,
        description: `${wasted.length} item(s) are expired. Remove them from your pantry.`,
        priority: 'wasted',
      });
    }

    // What to use quickly
    if (urgent.length) {
      recs.push({
        icon: Flame,
        title: `Use ${urgent.join(', ')} quickly`,
        description: 'These items expire today or tomorrow. Use them first to avoid waste.',
        priority: 'urgent',
      });
    }

    // High priority -> recipe agent
    if (high.length) {
      recs.push({
        icon: Zap,
        title: `Cook with ${high.join(', ')}`,
        description: 'These items expire within 3 days. Let our recipe agent generate a recipe with them.',
        priority: 'high',
        recipeItems: high,
      });
    }

    this.aiRecommendations.set(recs);
  }
}