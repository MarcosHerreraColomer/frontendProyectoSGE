import { Injectable } from '@angular/core';
import { HttpInterceptor, HttpRequest, HttpHandler, HttpEvent } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from './services/auth.service';

@Injectable()
export class AuthInterceptor implements HttpInterceptor {
  constructor(private auth: AuthService) {}

  intercept(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    const token = this.auth.getToken();
    const isAuthRequest = request.url.includes('/auth/login') || request.url.includes('/auth/register');
    if (token && !isAuthRequest) {
      let headers = request.headers.set('Authorization', `Bearer ${token}`);
      // Si el body es FormData, no enviar Content-Type para que el navegador ponga multipart/form-data con boundary
      if (request.body instanceof FormData) {
        headers = headers.delete('Content-Type');
      }
      request = request.clone({ headers, withCredentials: true });
    } else if (!isAuthRequest && !token) {
      console.warn('[AuthInterceptor] Petición a', request.url, 'sin JWT (no hay token en localStorage). Posible 403.');
    }
    return next.handle(request);
  }
}
