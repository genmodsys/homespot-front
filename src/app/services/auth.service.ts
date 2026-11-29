import { HttpClient } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { map, catchError, of, Observable, tap } from "rxjs";
import { BehaviorSubject } from 'rxjs';
import { environment } from "../../environments/environment";

@Injectable({ providedIn: 'root' })
export class AuthService {

  public static baseUrl: string = environment.backendUrl;
  
  private authError: string | null = null;

  private authErrorSubject = new BehaviorSubject<string | null>(null);

  authError$ = this.authErrorSubject.asObservable();

  constructor(private http: HttpClient) {
    AuthService.baseUrl = environment.backendUrl;

  }

  // auth.service.ts
  checkAuth(): Observable<boolean> {
    this.authErrorSubject.next(null); // Reset the error state before checking auth

    return this.http
      .get<{ loggedIn: boolean }>(
        `${AuthService.baseUrl}/auth/status`
        // ,{ withCredentials: true }
      )
      .pipe(
        tap(value => {
        }),
        map(response => response.loggedIn),
        catchError(error => {
          console.error('Error checking auth status:', error);

          if (error.status === 0) {
            this.authError =
              `Backend nicht erreichbar (${AuthService.baseUrl}). ` +
              'Bitte prüfen, ob die richtige IP-Adresse eingestellt ist.';

            this.authErrorSubject.next(this.authError);
          } else if (error.status === 401) {
            this.authError = 'Nicht eingeloggt. Bitte einloggen.';
            this.authErrorSubject.next(this.authError);
          } else {
            this.authError = `Fehler beim Abrufen des Auth-Status: ${error.message}`;
            this.authErrorSubject.next(this.authError);
          }
          console.log('checkAuth() error:', error);
          return of(false);
        })
      );
  }

  redirectToLogin(): void {
    this.authErrorSubject.next(this.authError);
  }
}