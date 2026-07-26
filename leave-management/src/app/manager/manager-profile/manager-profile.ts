import { Component, OnInit, ChangeDetectorRef, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { EmployeeService } from '../../services/employee';

@Component({
  selector: 'app-manager-profile',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, FormsModule, MatIconModule, MatSnackBarModule],
  templateUrl: './manager-profile.html',
  styleUrls: ['./manager-profile.scss']
})
export class ManagerProfileComponent implements OnInit {

  profile: any = null;
  isEditing = false;
  editPhone = '';
  isLoading = true;
  initials = '';

  constructor(
    private employeeService: EmployeeService,
    private snackBar: MatSnackBar,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadProfile();
  }

  loadProfile(): void {
    this.isLoading = true;
    this.employeeService.getProfile().subscribe({
      next: (data: any) => {
        this.profile = data;
        this.editPhone = data.phone || '';
        
        const nameParts = data.name ? data.name.split(' ') : ['?'];
        this.initials = nameParts.length > 1 
              ? nameParts[0][0] + nameParts[nameParts.length - 1][0] 
              : nameParts[0][0];
        this.initials = this.initials.toUpperCase();

        this.isLoading = false;
        this.cdr.markForCheck();
      },
      error: (err: any) => {
        console.error('Failed to load profile', err);
        this.snackBar.open('Error loading profile', 'Close', { duration: 3000 });
        this.isLoading = false;
        this.cdr.markForCheck();
      }
    });
  }

  toggleEdit(): void {
    this.isEditing = !this.isEditing;
    if (this.isEditing && this.profile) {
      this.editPhone = this.profile.phone || '';
    }
    this.cdr.markForCheck();
  }

  saveProfile(): void {
    if (!this.editPhone || this.editPhone.trim() === '') {
      this.snackBar.open('Phone number cannot be empty', 'Close', { duration: 3000 });
      return;
    }

    this.employeeService.updateProfile({ phone: this.editPhone }).subscribe({
      next: (res: any) => {
        this.snackBar.open('Profile updated successfully', 'Close', { duration: 3000 });
        this.profile.phone = this.editPhone;
        this.isEditing = false;
        this.cdr.markForCheck();
      },
      error: (err: any) => {
        console.error('Failed to update profile', err);
        this.snackBar.open('Error updating profile', 'Close', { duration: 3000 });
      }
    });
  }
}
