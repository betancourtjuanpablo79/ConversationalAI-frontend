import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./features/chat/components/chat.component').then(m => m.ChatComponent)
  },
  {
    path: '**',
    redirectTo: ''
  }
];
