import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { User } from '../models/user.model';

@Injectable({ providedIn: 'root' })
export class UserService {
  private http = inject(HttpClient);
  private readonly baseUrl = 'http://localhost:8081/api/users';

  register(user: User): Observable<User> {
    return this.http.post<User>(this.baseUrl, user);
  }

  getById(id: number): Observable<User> {
    return this.http.get<User>(`${this.baseUrl}/${id}`);
  }

  login(email: string, password: string): Observable<Record<string, any>> {
    return this.http
      .post<Record<string, any>>(`${this.baseUrl}/login`, { email, password })
      .pipe(tap((res) => localStorage.setItem('token', res['token'])));
  }
}