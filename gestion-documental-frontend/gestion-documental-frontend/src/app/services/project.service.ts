import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ProjectService {
  private readonly baseUrl = `${environment.apiBaseUrl}/projects`;

  constructor(private http: HttpClient) {}

  getAllProjects(): Observable<any[]> {
    return this.http.get<any[]>(this.baseUrl);
  }

  getProjectById(id: number): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/${id}`);
  }

  searchProjects(keyword: string): Observable<any[]> {
    const params = new HttpParams().set('keyword', keyword ?? '');
    return this.http.get<any[]>(`${this.baseUrl}/search`, { params });
  }

  /** Crear proyecto con JSON (sin archivos). Evita multipart y posibles 403. */
  createProjectJson(project: any): Observable<any> {
    return this.http.post<any>(this.baseUrl, project, {
      headers: { 'Content-Type': 'application/json' },
      withCredentials: true
    });
  }

  createProject(formData: FormData): Observable<any> {
    return this.http.post<any>(this.baseUrl, formData, { withCredentials: true });
  }

  updateProject(id: number, project: any): Observable<any> {
    return this.http.put<any>(`${this.baseUrl}/${id}`, project);
  }

  deleteProject(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }

  getStats(): Observable<Record<string, number>> {
    return this.http.get<Record<string, number>>(`${this.baseUrl}/stats`);
  }

  getProjectDocuments(projectId: number): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/${projectId}/documents`);
  }

  uploadDocumentsToProject(projectId: number, formData: FormData): Observable<void> {
    return this.http.post<void>(`${this.baseUrl}/${projectId}/documents`, formData);
  }

  downloadDocument(fileId: string, fileName: string): Observable<Blob> {
    return this.http.get(`${this.baseUrl}/documents/${fileId}/download`, {
      responseType: 'blob'
    });
  }
}
