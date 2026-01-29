import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root',
})
export class Auth {
  private apiUrl = 'http://localhost:8000/api';

  constructor(private http: HttpClient) {}

  login(username: string, password: string) {
    return this.http.post(`${this.apiUrl}/login`, {
      username,
      password,
    });
  }

  register(username: string, email: string, password: string) {
    return this.http.post(`${this.apiUrl}/register`, {
      username,
      email,
      password,
    });
  }

  recoverPassword(email: string) {
    return this.http.post(`${this.apiUrl}/recover-password`, {
      email,
    });
  }
} 


