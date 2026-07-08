import { Component, OnInit, ChangeDetectorRef, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { EmployeeService } from '../../services/employee';

@Component({
  selector: 'app-employee-profile',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, FormsModule, MatIconModule, MatSnackBarModule],
  templateUrl: './employee-profile.html',
  styleUrls: ['./employee-profile.scss']
})
export class EmployeeProfileComponent implements OnInit {
  userProfile: any = null;
  editing: boolean = false;
  phoneInput: string = '';
  saved: boolean = false;
  initials: string = 'EE';
  isLoading: boolean = true;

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
    this.cdr.markForCheck();
    this.employeeService.getProfile().subscribe({
      next: (profile: any) => {
        this.userProfile = profile;
        this.phoneInput = profile.phone || '';
        this.initials = profile.name
          ? profile.name.split(' ').map((n: string) => n[0]).join('').slice(0, 2).toUpperCase()
          : 'EE';
        this.isLoading = false;
        this.cdr.markForCheck();
      },
      error: (err) => {
        console.error('Error fetching profile:', err);
        this.snackBar.open('Could not load profile information.', 'Close', { duration: 3000 });
        this.isLoading = false;
        this.cdr.markForCheck();
      }
    });
  }

  toggleEdit(): void {
    this.editing = !this.editing;
    if (!this.editing && this.userProfile) {
      this.phoneInput = this.userProfile.phone || '';
    }
  }

  saveChanges(): void {
    this.employeeService.updateProfile(this.phoneInput).subscribe({
      next: (response: any) => {
        this.userProfile = response.user;
        this.editing = false;
        this.saved = true;
        this.snackBar.open('Profile updated successfully.', 'Close', { duration: 3000 });
        setTimeout(() => {
          this.saved = false;
          this.cdr.markForCheck();
        }, 2000);
        this.cdr.markForCheck();
      },
      error: (err) => {
        console.error('Error updating profile:', err);
        this.snackBar.open(err.error?.message || 'Could not update profile.', 'Close', { duration: 3000 });
      }
    });
  }
}
