import { Component, signal, inject } from '@angular/core';
import { RouterLink, Router } from '@angular/router';
import { FormsModule, NgForm } from '@angular/forms';
import { UserService } from '../../services/user.service';

@Component({
  selector: 'app-register',
  imports: [RouterLink, FormsModule],
  templateUrl: './register.html',
  styleUrl: './register.css',
})
export class RegisterPage {
  fullName = '';
  email = '';
  password = '';

  showPassword = signal(false);
  submitted = signal(false);
  loading = signal(false);
  errorMessage = signal('');

  private router = inject(Router);
  private userService = inject(UserService);

  togglePassword() {
    this.showPassword.update((v) => !v);
  }

  onSubmit(form: NgForm) {
    this.submitted.set(true);
    this.errorMessage.set('');
    if (form.invalid) return;

    this.loading.set(true);
    this.userService
      .register({ fullName: this.fullName, email: this.email, password: this.password })
      .subscribe({
        next: () => {
          this.loading.set(false);
          this.router.navigate(['/login']);
        },
        error: () => {
          this.loading.set(false);
          this.errorMessage.set('Could not create your account. Please try again.');
        },
      });
  }
}