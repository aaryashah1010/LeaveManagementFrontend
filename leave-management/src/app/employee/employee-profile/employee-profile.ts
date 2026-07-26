import { Component, OnInit, ChangeDetectorRef, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar'; // Added missing imports
import { EmployeeService } from '../../services/employee';
import { LeaveBalanceService, LeaveBalance } from '../../services/leave-balance.service';

@Component({
  selector: 'app-employee-profile',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, FormsModule, MatIconModule, MatSnackBarModule],
  templateUrl: './employee-profile.html',
  styleUrls: ['./employee-profile.scss']
})
export class EmployeeProfileComponent implements OnInit {
  currentUser: any = null;
  myBalances: LeaveBalance[] = [];
  editing: boolean = false;
  phoneInput: string = '';
  saved: boolean = false;
  initials: string = 'EE';
  isLoading: boolean = true;

  // FIX: Added the missing "constructor(" keyword
  constructor(
    private employeeService: EmployeeService,
    private leaveBalanceService: LeaveBalanceService,
    private snackBar: MatSnackBar,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit(): void {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      this.currentUser = JSON.parse(storedUser);
      this.initials = this.currentUser.name
        ? this.currentUser.name.split(' ').map((n: string) => n[0]).join('').slice(0, 2).toUpperCase()
        : 'EE';
    }
    this.loadProfile();
    this.loadBalances();
  }

  loadBalances(): void {
    this.leaveBalanceService.getMyBalances().subscribe({
      next: (balances) => {
        this.myBalances = balances;
        this.cdr.markForCheck();
      },
      error: (err) => console.error('Error fetching balances:', err)
    });
  }

  loadProfile(): void {
    this.isLoading = true;
    this.cdr.markForCheck();
    this.employeeService.getProfile().subscribe({
      next: (profile: any) => {
        // If API returns profile data, merge it or use it. We'll prioritize profile data if it exists.
        if (profile) {
          this.currentUser = { ...this.currentUser, ...profile };
          this.phoneInput = profile.phone || this.currentUser.phone || '';
          this.initials = this.currentUser.name
            ? this.currentUser.name.split(' ').map((n: string) => n[0]).join('').slice(0, 2).toUpperCase()
            : 'EE';
        }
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
    if (!this.editing) {
      this.phoneInput = this.currentUser?.phone || '';
    }
  }

  saveProfile(): void {
    if (this.phoneInput.trim() === '') {
      this.snackBar.open('Phone number cannot be empty', 'Close', { duration: 3000 });
      return;
    }

    this.employeeService.updateProfile({ phone: this.phoneInput }).subscribe({
      next: (res: any) => {
        if (this.currentUser) {
          this.currentUser.phone = this.phoneInput;
        }
        this.saved = true;
        this.snackBar.open('Profile updated successfully.', 'Close', { duration: 3000 });
        setTimeout(() => {
          this.saved = false;
          this.cdr.markForCheck();
        }, 2000);
        this.editing = false;
        this.cdr.markForCheck();
      },
      error: (err) => {
        console.error('Error updating profile:', err);
        this.snackBar.open(err.error?.message || 'Could not update profile.', 'Close', { duration: 3000 });
      }
    });
  }
} 