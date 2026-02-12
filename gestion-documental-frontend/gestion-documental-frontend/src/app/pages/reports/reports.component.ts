import { Component, OnInit } from '@angular/core';
import { ProjectService } from '../../services/project.service';
import { AuthService } from '../../services/auth.service';
import { ChartData, ChartType } from 'chart.js';

interface StatsSummary {
  totalProjects: number;
  activos: number;
  inactivos: number;
  enCooperacion: number;
}

@Component({
  selector: 'app-reports',
  templateUrl: './reports.component.html',
  styleUrls: ['./reports.component.css']
})
export class ReportsComponent implements OnInit {
  statsLoading = true;
  statsError: string | null = null;
  summary: StatsSummary = {
    totalProjects: 0,
    activos: 0,
    inactivos: 0,
    enCooperacion: 0
  };

  /* Gráfico circular: por tipo (IT, I+D, IT+I+D) */
  pieChartType: ChartType = 'pie';
  pieChartData: ChartData<'pie', number[], string> = {
    labels: ['IT', 'I+D', 'IT+I+D'],
    datasets: [{ data: [0, 0, 0], backgroundColor: ['#3949ab', '#5c6bc0', '#7986cb'] }]
  };

  /* Gráfico de barras: por calificación */
  barChartType: ChartType = 'bar';
  barChartData: ChartData<'bar', number[], string> = {
    labels: ['Baja', 'Media', 'Alta'],
    datasets: [{
      label: 'Proyectos',
      data: [0, 0, 0],
      backgroundColor: ['#ef5350', '#ffa726', '#66bb6a']
    }]
  };
  barChartOptions = {
    responsive: true,
    maintainAspectRatio: true,
    scales: {
      y: { beginAtZero: true, ticks: { stepSize: 1 } }
    }
  };

  /* Resumen numérico (tabla) */
  resumenTipo: { label: string; valor: number }[] = [];
  resumenCalificacion: { label: string; valor: number }[] = [];

  constructor(
    private projectService: ProjectService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.loadStats();
  }

  private loadStats(): void {
    this.statsLoading = true;
    this.statsError = null;
    this.projectService.getStats().subscribe({
      next: (stats: Record<string, number>) => {
        this.statsLoading = false;
        const total = Number(stats['totalProjects']) || 0;
        const activos = Number(stats['activos']) || 0;
        this.summary = {
          totalProjects: total,
          activos,
          inactivos: Math.max(0, total - activos),
          enCooperacion: Number(stats['enCooperacion']) || 0
        };
        /* Pie: por tipo */
        this.pieChartData = {
          labels: ['IT', 'I+D', 'IT+I+D'],
          datasets: [{
            data: [
              Number(stats['projectsIT']) || 0,
              Number(stats['projectsID']) || 0,
              Number(stats['projectsITID']) || 0
            ],
            backgroundColor: ['#3949ab', '#5c6bc0', '#7986cb']
          }]
        };
        /* Bar: por calificación */
        this.barChartData = {
          labels: ['Baja', 'Media', 'Alta'],
          datasets: [{
            label: 'Proyectos',
            data: [
              Number(stats['calificacionBaja']) || 0,
              Number(stats['calificacionMedia']) || 0,
              Number(stats['calificacionAlta']) || 0
            ],
            backgroundColor: ['#ef5350', '#ffa726', '#66bb6a']
          }]
        };
        /* Tablas de resumen */
        this.resumenTipo = [
          { label: 'IT', valor: Number(stats['projectsIT']) || 0 },
          { label: 'I+D', valor: Number(stats['projectsID']) || 0 },
          { label: 'IT+I+D', valor: Number(stats['projectsITID']) || 0 }
        ];
        this.resumenCalificacion = [
          { label: 'Baja', valor: Number(stats['calificacionBaja']) || 0 },
          { label: 'Media', valor: Number(stats['calificacionMedia']) || 0 },
          { label: 'Alta', valor: Number(stats['calificacionAlta']) || 0 }
        ];
      },
      error: () => {
        this.statsLoading = false;
        this.statsError = 'No se pudieron cargar las estadísticas. Compruebe que tiene permiso (ADMIN o AUDITOR).';
      }
    });
  }
}
