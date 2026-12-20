import { inject } from '@angular/core';

import {
  HttpInterceptorFn,
  HttpErrorResponse
} from '@angular/common/http';

import { catchError, throwError } from 'rxjs';

import { AuthService } from '../services/auth.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {

  const authService = inject(AuthService);

  const token = authService.getToken();

  // Skip login and external requests

  if (!req.url.startsWith('/api/') ||
      req.url === '/api/auth/login' ||
      !token) {

    return next(req);
  }

  // Attach JWT token

  const authenticatedRequest = req.clone({

    setHeaders: {
      Authorization: `Bearer ${token}`
    }

  });

  return next(authenticatedRequest).pipe(

    catchError((error: HttpErrorResponse) => {

      if (error.status === 401 &&
          authService.getToken() === token) {

        authService.logout();
      }

      return throwError(() => error);
    })
  );
};