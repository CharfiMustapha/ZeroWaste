import { Routes } from '@angular/router';
import { HomePage } from './pages/home/home';
import { LoginPage } from './pages/login/login';
import { RegisterPage } from './pages/register/register';
import { DashboardPage } from './pages/dashboard/dashboard';
import { PantryPage } from './pages/dashboard/pantry/pantry';
import { RecipesPage } from './pages/dashboard/recipes/recipes';
import { RecipeDetailPage } from './pages/dashboard/recipes/detail/recipe-detail';

export const HOME_ROUTES: Routes = [
  { path: '', component: HomePage, title: 'ZeroWaste — Reduce Food Waste' },
  { path: 'login', component: LoginPage, title: 'Login' },
  { path: 'register', component: RegisterPage, title: 'Get Started' },
  { path: 'dashboard', component: DashboardPage, title: 'Dashboard' },
  { path: 'dashboard/pantry', component: PantryPage, title: 'My Pantry' },
  { path: 'dashboard/recipes', component: RecipesPage, title: 'Recipes' },
  { path: 'dashboard/recipes/:id', component: RecipeDetailPage, title: 'Recipe Details' },
  { path: '**', redirectTo: '' },
];
