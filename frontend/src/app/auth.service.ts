import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { Router } from '@angular/router';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private apiUrl =
  'https://zubqh3tqz9.execute-api.us-east-1.amazonaws.com/dev/login';

  constructor(private http: HttpClient, private router: Router) { }

  login(email: string, password: string): Observable<boolean> {
    return this.http.post<{ message: string }>(
      this.apiUrl,
      { email, password }
    ).pipe(
      map(() => true)
    );
  }

  logout() {
    this.router.navigate(['/login']);
  }
}