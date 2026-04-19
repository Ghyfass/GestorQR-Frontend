import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth-guard';
import { rolGuard } from './core/guards/rol-guard';

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () => import('./pages/login/login').then(m => m.LoginComponent)
  },
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () => import('./shared/layout/layout').then(m => m.LayoutComponent),
    children: [
      {
        path: 'dashboard',
        canActivate: [rolGuard],
        loadComponent: () => import('./pages/dashboard/dashboard').then(m => m.DashboardComponent)
      },
      {
        path: 'inventario',
        loadComponent: () => import('./pages/inventario/inventario').then(m => m.InventarioComponent)
      },
      {
        path: 'categorias',
        canActivate: [rolGuard],
        loadComponent: () => import('./pages/categorias/categorias').then(m => m.CategoriasComponent)
      },
      {
        path: 'usuarios',
        canActivate: [rolGuard],
        loadComponent: () => import('./pages/usuarios/usuarios').then(m => m.UsuariosComponent)
      },
      {
        path: 'historial',
        canActivate: [rolGuard],
        loadComponent: () => import('./pages/historial/historial').then(m => m.HistorialComponent)
      },
      {
        path: 'scan',
        loadComponent: () => import('./pages/scan/scan').then(m => m.ScanComponent)
      },
      {
        path: '',
        redirectTo: 'inventario',
        pathMatch: 'full'
      }
    ]
  },
  {
    path: '**',
    redirectTo: 'login'
  }
];
