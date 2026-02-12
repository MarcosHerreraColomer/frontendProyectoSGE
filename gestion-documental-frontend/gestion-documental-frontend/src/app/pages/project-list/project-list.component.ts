import { Component, OnInit } from '@angular/core';
import { ProjectService } from '../../services/project.service';
import { AuthService } from '../../services/auth.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-project-list',
  templateUrl: './project-list.component.html',
  styleUrls: ['./project-list.component.css']
})
export class ProjectListComponent implements OnInit {
  projects: any[] = [];
  searchKeyword = '';
  displayedColumns: string[] = ['nombre', 'codigo', 'tipo', 'activo', 'calificacion', 'actions'];

  constructor(
    private projectService: ProjectService,
    public auth: AuthService,
    private router: Router
  ) {}

  ngOnInit() {
    this.loadProjects();
  }

  loadProjects() {
    this.projectService.getAllProjects().subscribe(projects => this.projects = projects);
  }

  search() {
    this.projectService.searchProjects(this.searchKeyword).subscribe(projects => this.projects = projects);
  }

  newProject() {
    this.router.navigate(['/project/new']);
  }

  viewProject(id: number) {
    this.router.navigate(['/project/detail', id]);
  }

  editProject(id: number) {
    this.router.navigate(['/project/edit', id]);
  }

  deleteProject(id: number) {
    this.projectService.deleteProject(id).subscribe(() => this.loadProjects());
  }
}
