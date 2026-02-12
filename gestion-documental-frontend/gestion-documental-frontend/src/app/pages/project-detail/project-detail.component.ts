import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ProjectService } from '../../services/project.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-project-detail',
  templateUrl: './project-detail.component.html',
  styleUrls: ['./project-detail.component.css']
})
export class ProjectDetailComponent implements OnInit {
  project: any = null;
  documents: any[] = [];
  selectedFiles: File[] = [];
  loading = false;
  error: string | null = null;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private projectService: ProjectService,
    public auth: AuthService
  ) {}

  ngOnInit() {
    const projectId = this.route.snapshot.params['id'];
    this.loadProject(projectId);
    this.loadDocuments(projectId);
  }

  loadProject(id: number) {
    this.loading = true;
    this.projectService.getProjectById(id).subscribe({
      next: (project) => {
        this.project = project;
        this.loading = false;
      },
      error: (error) => {
        this.error = 'Error al cargar el proyecto';
        this.loading = false;
        console.error(error);
      }
    });
  }

  loadDocuments(projectId: number) {
    this.projectService.getProjectDocuments(projectId).subscribe({
      next: (documents) => {
        this.documents = documents;
      },
      error: (error) => {
        console.error('Error al cargar documentos:', error);
      }
    });
  }

  onFileSelected(event: any) {
    this.selectedFiles = Array.from(event.target.files);
  }

  uploadFiles() {
    if (this.selectedFiles.length === 0) {
      return;
    }

    const projectId = this.project.id;
    this.loading = true;
    
    const formData = new FormData();
    this.selectedFiles.forEach(file => {
      formData.append('files', file);
    });

    this.projectService.uploadDocumentsToProject(projectId, formData).subscribe({
      next: () => {
        this.loadDocuments(projectId);
        this.selectedFiles = [];
        this.loading = false;
      },
      error: (error) => {
        this.error = 'Error al subir los archivos';
        this.loading = false;
        console.error(error);
      }
    });
  }

  downloadDocument(fileId: string, fileName: string) {
    this.projectService.downloadDocument(fileId, fileName).subscribe({
      next: (blob) => {
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = fileName;
        link.click();
        window.URL.revokeObjectURL(url);
      },
      error: (error) => {
        this.error = 'Error al descargar el archivo';
        console.error(error);
      }
    });
  }

  goBack() {
    this.router.navigate(['/projects']);
  }

  formatDate(date: string | null): string {
    if (!date) return 'N/A';
    return new Date(date).toLocaleDateString('es-ES');
  }

  formatDateTime(date: string | null): string {
    if (!date) return 'N/A';
    return new Date(date).toLocaleString('es-ES');
  }
}
