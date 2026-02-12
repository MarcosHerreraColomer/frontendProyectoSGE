import { Injectable } from '@angular/core';
import { CanActivate, Router } from '@angular/router';
import { AuthService } from './services/auth.service';

/**
 * Guard que solo permite acceso a usuarios con permiso de modificar proyectos (ADMIN, ESCRITURA).
 * Usar en rutas /project/new y /project/edit/:id para redirigir LECTURA y AUDITOR a /projects.
 */
@Injectable({
  providedIn: 'root'
})
export class CanModifyProjectsGuard implements CanActivate {
  constructor(private authService: AuthService, private router: Router) {}

  canActivate(): boolean {
    if (this.authService.canModifyProjects()) {
      return true;
    }
    this.router.navigate(['/projects']);
    return false;
  }
}

/**
 * Guard que solo permite acceso a usuarios con rol ADMIN.
 * Usar en ruta /users para redirigir no-admin al menú principal.
 */
@Injectable({
  providedIn: 'root'
})
export class AdminGuard implements CanActivate {
  constructor(private authService: AuthService, private router: Router) {}

  canActivate(): boolean {
    if (this.authService.isAdmin()) {
      return true;
    }
    this.router.navigate(['/menu-principal']);
    return false;
  }
}
