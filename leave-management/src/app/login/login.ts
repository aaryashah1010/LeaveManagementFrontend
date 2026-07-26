import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatIconModule } from '@angular/material/icon';

import { environment } from '../../environments/environment';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatSnackBarModule,
    MatIconModule,
    RouterModule
  ],
  templateUrl: './login.html',
  styleUrls: ['./login.scss']
})
export class LoginComponent {
  loginForm: FormGroup;
  passwordForm: FormGroup;
  selectedRole: string = 'Employee'; // Default role
  hidePassword = true; // For the password toggle
  requirePasswordChange = false;
  tempUserId: number | null = null;

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private http: HttpClient,
    private snackBar: MatSnackBar
  ) {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', Validators.required]
    });
    this.passwordForm = this.fb.group({
      newPassword: ['', [Validators.required, Validators.minLength(8)]],
      confirmPassword: ['', Validators.required]
    }, { validators: this.passwordMatchValidator });
  }

  passwordMatchValidator(g: FormGroup) {
    return g.get('newPassword')?.value === g.get('confirmPassword')?.value
      ? null : { mismatch: true };
  }

  setRole(role: string) {
    this.selectedRole = role;
  }

  togglePasswordVisibility() {
    this.hidePassword = !this.hidePassword;
  }

  onSubmit() {
    if (this.loginForm.valid) {
      this.http.post(`${environment.apiUrl}/auth/login`, this.loginForm.value)
        .subscribe({
          next: (response: any) => {
            if (response.requirePasswordChange) {
              this.requirePasswordChange = true;
              this.tempUserId = response.userId;
              this.snackBar.open('Please set a new password to continue', 'Close', { duration: 3000 });
              return;
            }

            console.log('Raw API Response:', response);

            const extractedRole = response.role || (response.user ? response.user.role : '') || '';
            const userObjToSave = response.user || {};
            userObjToSave.role = extractedRole;

            localStorage.setItem('token', response.token);
            localStorage.setItem('user', JSON.stringify(userObjToSave));
            
            const userRole = extractedRole.toLowerCase();
            if (userRole === 'manager') {
              this.router.navigate(['/manager-dashboard']);
            } else if (userRole === 'hr' || userRole === 'admin') {
              this.router.navigate(['/hr/dashboard']);
            } else {
              this.router.navigate(['/dashboard']);
            }
          },
          error: (err: any) => {
            console.error('Login failed', err);
            this.snackBar.open('Invalid email or password', 'Close', {
              duration: 3000,
              horizontalPosition: 'center',
              verticalPosition: 'bottom',
            });
          }
        });
    }
  }

  submitNewPassword() {
    if (this.passwordForm.valid && this.tempUserId) {
      const payload = {
        userId: this.tempUserId,
        newPassword: this.passwordForm.value.newPassword
      };

      this.http.post(`${environment.apiUrl}/auth/set-password`, payload)
        .subscribe({
          next: (response: any) => {
            console.log('Raw API Response (Set Password):', response);

            const extractedRole = response.role || (response.user ? response.user.role : '') || '';
            const userObjToSave = response.user || {};
            userObjToSave.role = extractedRole;

            localStorage.setItem('token', response.token);
            localStorage.setItem('user', JSON.stringify(userObjToSave));

            this.snackBar.open('Password updated successfully', 'Close', { duration: 3000 });

            const userRole = extractedRole.toLowerCase();
            if (userRole === 'manager') {
              this.router.navigate(['/manager-dashboard']);
            } else if (userRole === 'hr' || userRole === 'admin') {
              this.router.navigate(['/hr/dashboard']);
            } else {
              this.router.navigate(['/dashboard']);
            }
          },
          error: (err: any) => {
            console.error('Failed to set password', err);
            this.snackBar.open('Failed to set new password', 'Close', { duration: 3000 });
          }
        });
    }
  }
}