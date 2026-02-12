import { Component, OnInit } from '@angular/core';
import { AuditService, AuditLog } from '../../services/audit.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-audit',
  templateUrl: './audit.component.html',
  styleUrls: ['./audit.component.css']
})
export class AuditComponent implements OnInit {
  auditLogs: AuditLog[] = [];
  auditError: string | null = null;
  auditColumns: string[] = ['timestamp', 'action', 'userId', 'details'];
  loading = true;

  constructor(
    private auditService: AuditService,
    private authService: AuthService
  ) {}

  get isAdmin(): boolean {
    return this.authService.isAdmin();
  }

  ngOnInit(): void {
    if (this.isAdmin) {
      this.loadAuditLogs();
    } else {
      this.auditError = 'No tiene permisos para acceder a esta sección.';
      this.loading = false;
    }
  }

  private loadAuditLogs(): void {
    this.loading = true;
    this.auditError = null;
    this.auditService.getAuditLogs(0, 50).subscribe({
      next: (page) => {
        this.auditLogs = page.content ?? [];
        this.loading = false;
      },
      error: () => {
        this.auditError = 'No se pudo cargar la auditoría.';
        this.loading = false;
      }
    });
  }
}
