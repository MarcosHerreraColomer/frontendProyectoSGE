import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { ProjectService } from '../../services/project.service';

@Component({
  selector: 'app-menu-principal',
  templateUrl: './menu-principal.component.html',
  styleUrls: ['./menu-principal.component.css']
})
export class MenuPrincipalComponent implements OnInit {
  projects: any[] = [];
  searchKeyword = '';
  displayedColumns: string[] = ['nombre', 'codigo', 'tipo', 'activo', 'calificacion', 'actions'];

  constructor(
    public auth: AuthService,
    private router: Router,
    private projectService: ProjectService
  ) {}

  ngOnInit(): void {
    this.loadProjects();
  }

  get filteredProjects(): any[] {
    const term = (this.searchKeyword || '').trim().toLowerCase();
    if (!term) return this.projects;
    return this.projects.filter(p => {
      const nombre = (p.nombre || '').toLowerCase();
      const codigo = (p.codigo || '').toLowerCase();
      const tipo = (p.tipo || '').toLowerCase();
      const keywords = Array.isArray(p.keywords)
        ? p.keywords.join(' ').toLowerCase()
        : (p.keywords || '').toString().toLowerCase();
      return (
        nombre.includes(term) ||
        codigo.includes(term) ||
        tipo.includes(term) ||
        keywords.includes(term)
      );
    });
  }

  loadProjects(): void {
    this.projectService.getAllProjects().subscribe(projects => (this.projects = projects));
  }

  logout(): void {
    this.auth.logout();
    this.router.navigate(['/login']);
  }

  newProject(): void {
    this.router.navigate(['/project/new']);
  }

  viewProject(id: number): void {
    this.router.navigate(['/project/detail', id]);
  }

  editProject(id: number): void {
    this.router.navigate(['/project/edit', id]);
  }

  deleteProject(id: number): void {
    if (confirm('¿Eliminar este proyecto?')) {
      this.projectService.deleteProject(id).subscribe(() => this.loadProjects());
    }
  }
}
