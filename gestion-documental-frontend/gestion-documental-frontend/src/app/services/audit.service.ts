import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface AuditLog {
  id: string;
  action: string;
  userId: number;
  timestamp: string;
  details: string;
}

export interface AuditPage {
  content: AuditLog[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}

@Injectable({
  providedIn: 'root'
})
export class AuditService {
  private readonly baseUrl = `${environment.apiBaseUrl}/admin/audit`;

  constructor(private http: HttpClient) {}

  getAuditLogs(page = 0, size = 50): Observable<AuditPage> {
    return this.http.get<AuditPage>(`${this.baseUrl}?page=${page}&size=${size}`);
  }
}
