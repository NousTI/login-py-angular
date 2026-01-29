import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Auth } from '../../services/auth';
import Swal from 'sweetalert2';

type ViewMode = 'login' | 'register' | 'recovery';

@Component({
  selector: 'app-login',
  imports: [FormsModule, CommonModule],
  templateUrl: './login.html',
  styleUrl: './login.css',
})

export class Login {
  viewMode: ViewMode = 'login';
  message: string = '';

  username: string = '';
  password: string = '';

  regUsername: string = '';
  regEmail: string = '';
  regPassword: string = '';

  recoveryEmail: string = '';

  constructor(private auth: Auth) {}

  login() {
    if (!this.username || !this.password) {
      Swal.fire('Error', 'Usuario y contraseña son requeridos', 'error');
      return;
    }

    this.auth.login(this.username, this.password).subscribe(
      (response: any) => {
        if (response.success) {
          Swal.fire('¡Éxito!', response.message, 'success');
        } else {
          Swal.fire('Error', response.message, 'error');
        }
        this.username = '';
        this.password = '';
      },
      (error) => {
        Swal.fire('Error de conexión', 'No se pudo conectar al servidor', 'error');
      }
    );
  }

  register() {
    if (!this.regUsername || !this.regEmail || !this.regPassword) {
      Swal.fire('Error', 'Usuario, email y contraseña son requeridos', 'error');
      return;
    }

    this.auth.register(this.regUsername, this.regEmail, this.regPassword).subscribe(
      (response: any) => {
        if (response.success) {
          Swal.fire('¡Éxito!', response.message, 'success');
          this.viewMode = 'login';
        } else {
          Swal.fire('Error', response.message, 'error');
        }
        this.regUsername = '';
        this.regEmail = '';
        this.regPassword = '';
      },
      (error) => {
        Swal.fire('Error de conexión', 'No se pudo conectar al servidor', 'error');
      }
    );
  }

  recoverPassword() {
    if (!this.recoveryEmail) {
      Swal.fire('Error', 'El email es requerido', 'error');
      return;
    }

    this.auth.recoverPassword(this.recoveryEmail).subscribe(
      (response: any) => {
        if (response.success) {
          Swal.fire('¡Éxito!', response.message, 'success');
          this.viewMode = 'login';
        } else {
          Swal.fire('Error', response.message, 'error');
        }
        this.recoveryEmail = '';
      },
      (error) => {
        Swal.fire('Error de conexión', 'No se pudo conectar al servidor', 'error');
      }
    );
  }

  switchMode(mode: ViewMode) {
    this.viewMode = mode;
    this.message = '';
  }
}