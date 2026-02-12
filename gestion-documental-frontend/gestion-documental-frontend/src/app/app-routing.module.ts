import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { LoginComponent } from './pages/login/login.component';
import { MenuPrincipalComponent } from './pages/menu-principal/menu-principal.component';
import { ProjectListComponent } from './pages/project-list/project-list.component';
import { ProjectFormComponent } from './pages/project-form/project-form.component';
import { ProjectDetailComponent } from './pages/project-detail/project-detail.component';
import { ReportsComponent } from './pages/reports/reports.component';
import { UserListComponent } from './pages/user-list/user-list.component';
import { AuditComponent } from './pages/audit/audit.component';
import { AuthGuard } from './auth-guard';
import { CanModifyProjectsGuard, AdminGuard } from './role-guard';

const routes: Routes = [
  { path: 'login', component: LoginComponent },
  { path: 'menu-principal', component: MenuPrincipalComponent, canActivate: [AuthGuard] },
  { path: 'projects', component: ProjectListComponent, canActivate: [AuthGuard] },
  { path: 'project/new', component: ProjectFormComponent, canActivate: [AuthGuard, CanModifyProjectsGuard] },
  { path: 'project/edit/:id', component: ProjectFormComponent, canActivate: [AuthGuard, CanModifyProjectsGuard] },
  { path: 'project/detail/:id', component: ProjectDetailComponent, canActivate: [AuthGuard] },
  { path: 'reports', component: ReportsComponent, canActivate: [AuthGuard] },
  { path: 'audit', component: AuditComponent, canActivate: [AuthGuard, AdminGuard] },
  { path: 'users', component: UserListComponent, canActivate: [AuthGuard, AdminGuard] },
  { path: '', redirectTo: '/login', pathMatch: 'full' }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }