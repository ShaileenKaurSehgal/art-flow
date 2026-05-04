import { Routes } from '@angular/router';

export const routes: Routes = [
    {path: '', redirectTo: 'gallery', pathMatch: 'full'},
    {path: 'gallery', loadComponent: () => import('./features/gallery/gallery').then(m => m.Gallery)},
    {path: 'studio', loadComponent: () => import('./features/studio/studio').then(m => m.Studio)},
    {path: '**', redirectTo: 'gallery'},
];
