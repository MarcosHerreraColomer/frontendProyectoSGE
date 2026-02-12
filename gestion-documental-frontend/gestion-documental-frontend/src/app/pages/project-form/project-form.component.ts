import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ProjectService } from '../../services/project.service';

@Component({
  selector: 'app-project-form',
  templateUrl: './project-form.component.html',
  styleUrls: ['./project-form.component.css']
})
export class ProjectFormComponent implements OnInit {
  project: any = { keywords: [], tipo: 'IT', activo: true };
  files: File[] = [];
  isEdit = false;
  newKeyword = '';
  errorMessage: string | null = null;
  saving = false;

  constructor(
    private projectService: ProjectService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEdit = true;
      this.projectService.getProjectById(+id).subscribe(project => {
        this.project = project;
        if (!Array.isArray(this.project.keywords)) this.project.keywords = [];
      });
    }
  }

  addKeyword() {
    const word = (this.newKeyword || '').trim();
    if (!word) return;
    if (!Array.isArray(this.project.keywords)) this.project.keywords = [];
    if (!this.project.keywords.includes(word)) {
      this.project.keywords = [...this.project.keywords, word];
    }
    this.newKeyword = '';
  }

  removeKeyword(index: number) {
    if (!Array.isArray(this.project.keywords)) return;
    this.project.keywords = this.project.keywords.filter((_: string, i: number) => i !== index);
  }

  onFileChange(event: Event) {
    const input = event.target as HTMLInputElement;
    const fileList = input.files;
    this.files = fileList ? Array.from(fileList) : [];
  }

  save() {
    this.errorMessage = null;
    this.saving = true;
    if (this.isEdit) {
      this.projectService.updateProject(this.project.id, this.project).subscribe({
        next: () => this.router.navigate(['/projects']),
        error: (err) => {
          this.saving = false;
          this.errorMessage = err.status === 403
            ? 'No tienes permiso para editar proyectos (requiere rol ESCRITURA o ADMIN).'
            : (err.error?.message || err.message || 'Error al guardar.');
        }
      });
    } else {
      const handleError = (err: any) => {
        this.saving = false;
        this.errorMessage = err.status === 403
          ? 'No tienes permiso para crear proyectos (requiere rol ESCRITURA o ADMIN). Inicia sesión con un usuario que tenga ese rol.'
          : (err.error?.message || err.message || 'Error al crear el proyecto.');
      };
      this.projectService.createProjectJson(this.project).subscribe({
        next: (created) => {
          const hasFiles = this.files && this.files.length > 0;
          if (hasFiles && created?.id) {
            const formData = new FormData();
            this.files.forEach(file => formData.append('files', file));
            this.projectService.uploadDocumentsToProject(created.id, formData).subscribe({
              next: () => this.router.navigate(['/projects']),
              error: handleError
            });
          } else {
            this.router.navigate(['/projects']);
          }
        },
        error: handleError
      });
    }
  }

  cancel() {
    this.router.navigate(['/projects']);
  }
}
