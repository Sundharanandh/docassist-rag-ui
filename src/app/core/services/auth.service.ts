import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';

export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  accessToken: string;
  tokenType: string;
  expiresIn: number;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly accessToken = signal<string | null>(null);
  private readonly username = signal<string>('');
  readonly currentUser = this.username.asReadonly();
  login(request: LoginRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(
      '/api/auth/login',
      request
    ).pipe(
      tap(response => {
        this.accessToken.set(response.accessToken);
        this.username.set(request.username);
      })
    );
  }

  getToken(): string | null {
    return this.accessToken();
  }

  isLoggedIn(): boolean {
    return !!this.accessToken();
  }

  logout(): void {
    this.accessToken.set(null);
    this.username.set('');
    this.router.navigate(['/login']);
  }
}