import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, tap, catchError, map } from 'rxjs';
import { environment } from '../../environments/environment';
import { throwError } from 'rxjs';

const JWT_STORAGE_KEY = 'jwt';

export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  token?: string;
  jwt?: string;
  access_token?: string;
  accessToken?: string;
  data?: { token?: string; jwt?: string; access_token?: string };
}

export interface RegisterRequest {
  username: string;
  password: string;
  email: string;
  role: { name: string };  // Enum from backend: 'ADMIN', 'LECTURA', etc.
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly baseUrl = `${environment.apiBaseUrl}/auth`;

  constructor(private http: HttpClient) {}

  /**
   * Extrae el JWT del body de la respuesta (varios formatos habituales del backend).
   */
  private getTokenFromBody(body: any): string | null {
    if (body == null) return null;
    if (typeof body === 'string' && body.length > 0) return body.trim();
    if (typeof body !== 'object') return null;
    const t =
      body.token ??
      body.jwt ??
      body.access_token ??
      body.accessToken ??
      body.data?.token ??
      body.data?.jwt ??
      body.data?.access_token ??
      body.data?.accessToken ??
      this.findTokenInObject(body);
    return typeof t === 'string' ? t : null;
  }

  /** Busca cualquier propiedad cuyo nombre contenga 'token' o 'jwt' (recursivo, 1 nivel). */
  private findTokenInObject(obj: Record<string, unknown>, depth = 0): string | null {
    if (depth > 1) return null;
    for (const [key, value] of Object.entries(obj)) {
      const k = key.toLowerCase();
      if ((k.includes('token') || k.includes('jwt')) && typeof value === 'string' && value.length > 0) {
        const trimmed = value.trim();
        if (trimmed.startsWith('eyJ')) return trimmed; // JWT suele empezar por eyJ
        return trimmed;
      }
      if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
        const found = this.findTokenInObject(value as Record<string, unknown>, depth + 1);
        if (found) return found;
      }
    }
    return null;
  }

  /**
   * Extrae el JWT de las cabeceras de respuesta (p. ej. Authorization o X-Auth-Token).
   */
  private getTokenFromHeaders(headers: HttpHeaders): string | null {
    const auth = headers.get('Authorization') || headers.get('authorization');
    if (auth && auth.startsWith('Bearer ')) return auth.slice(7).trim();
    const xAuth = headers.get('X-Auth-Token') || headers.get('x-auth-token');
    if (xAuth) return xAuth.trim();
    return null;
  }

  /**
   * Realiza login y guarda JWT en localStorage.
   * Acepta token en body (token, jwt, access_token, data.token) o en cabeceras de respuesta.
   */
  login(payload: LoginRequest): Observable<LoginResponse> {
    return this.http
      .post<LoginResponse>(`${this.baseUrl}/login`, payload, { observe: 'response' })
      .pipe(
        tap(res => {
          const token =
            this.getTokenFromBody(res.body) ?? this.getTokenFromHeaders(res.headers);
          if (token) {
            localStorage.setItem(JWT_STORAGE_KEY, token);
            if (!environment.production) {
              console.log('[AuthService] Token JWT guardado correctamente.');
            }
          } else {
            console.warn('[AuthService] Login OK pero no se encontró token. Body:', res.body, 'Headers (auth):', res.headers.get('Authorization') || res.headers.get('X-Auth-Token') || '(ninguno)');
          }
        }),
        map(res => res.body as LoginResponse),
        catchError(error => {
          console.error('Error en login', error);
          return throwError(() => new Error('Error en autenticación'));
        })
      );
  }

  /**
   * Devuelve el JWT guardado (para el interceptor y guards).
   */
  getToken(): string | null {
    return localStorage.getItem(JWT_STORAGE_KEY);
  }

  /**
   * Realiza registro de usuario (público).
   * @param user Objeto con username, password, email, role.
   * @returns Observable con user creado.
   */
  register(user: RegisterRequest): Observable<any> {
    return this.http.post(`${this.baseUrl}/register`, user).pipe(
      catchError(error => {
        console.error('Error en registro', error);
        return throwError(() => new Error('Error en registro'));
      })
    );
  }

  /**
   * Elimina JWT de localStorage.
   */
  logout(): void {
    localStorage.removeItem(JWT_STORAGE_KEY);
  }

  /**
   * Verifica si hay JWT en localStorage (logeado).
   */
  isLoggedIn(): boolean {
    return !!this.getToken();
  }

  /**
   * Devuelve el rol del usuario actual desde el JWT (payload).
   */
  getRole(): string | null {
    const token = this.getToken();
    if (!token) return null;
    try {
      const payload = token.split('.')[1];
      if (!payload) return null;
      const decoded = JSON.parse(atob(payload));
      return decoded.role ?? null;
    } catch {
      return null;
    }
  }

  /**
   * Indica si el usuario actual tiene rol ADMIN.
   */
  isAdmin(): boolean {
    return this.getRole() === 'ADMIN';
  }

  /**
   * Indica si el usuario puede crear/editar/eliminar proyectos o subir documentos.
   * Solo ADMIN y ESCRITURA; LECTURA y AUDITOR no pueden modificar.
   */
  canModifyProjects(): boolean {
    const role = this.getRole();
    return role === 'ADMIN' || role === 'ESCRITURA';
  }
}