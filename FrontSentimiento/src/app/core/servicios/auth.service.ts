import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  // Ajusta esta URL a la de tu backend en Django (por ejemplo, el puerto puede variar)
  private apiUrl = 'http://localhost:8000/api'; 

  constructor(private http: HttpClient) {}

  login(credentials: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/login/`, credentials);
  }

  register(userData: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/register/`, userData);
  }

  getUsuarios(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/usuarios/`);
  }

  getUsuario(id: number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/usuarios/${id}/`);
  }

  updateUsuario(id: number, data: any): Observable<any> {
    return this.http.patch<any>(`${this.apiUrl}/usuarios/${id}/`, data);
  }

  cambiarPassword(id: number, data: { password_actual: string; nueva_password: string; confirmar_password?: string }): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/usuarios/${id}/cambiar-password/`, data);
  }

  deleteUsuario(id: number): Observable<any> {
    return this.http.delete<any>(`${this.apiUrl}/usuarios/${id}/`);
  }

  eliminarCuenta(id: number, password: string): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/usuarios/${id}/eliminar-cuenta/`, { password });
  }

  uploadAvatar(file: File, idUsuario?: number): Observable<any> {
    const formData = new FormData();
    formData.append('foto', file);
    if (idUsuario) {
      formData.append('id_usuario', idUsuario.toString());
    }
    return this.http.post<any>(`${this.apiUrl}/upload-avatar/`, formData);
  }

  // Métodos para manejar el token (se guarda en sessionStorage para mayor seguridad por pestaña/sesión)
  setToken(token: string): void {
    // Verificamos window para evitar errores con Server-Side Rendering (SSR)
    if (typeof window !== 'undefined' && window.sessionStorage) {
      sessionStorage.setItem('token', token);
    }
  }

  getToken(): string | null {
    if (typeof window !== 'undefined' && window.sessionStorage) {
      return sessionStorage.getItem('token');
    }
    return null;
  }

  logout(): void {
    if (typeof window !== 'undefined') {
      const keys = ['token', 'active_username', 'user_role', 'user_id', 'user_photo', 'active_nombre'];
      keys.forEach((key) => {
        if (window.sessionStorage) sessionStorage.removeItem(key);
        if (window.localStorage) localStorage.removeItem(key);
      });
    }
  }

  isLoggedIn(): boolean {
    return this.getToken() !== null;
  }

  // Métodos de Recuperación de Contraseña con OTP
  solicitarOtpPassword(correo: string): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/solicitar-otp/`, { correo });
  }

  verificarOtpPassword(correo: string, codigo: string): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/verificar-otp/`, { correo, codigo });
  }

  restablecerPassword(data: { correo: string; codigo: string; nueva_password: string; confirmar_password: string }): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/restablecer-password/`, data);
  }
}

