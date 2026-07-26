import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { LeavePolicyService, LeavePolicy } from '../../services/leave-policy';

@Component({
  selector: 'app-leave-policies',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, MatIconModule],
  templateUrl: './leave-policies.html',
  styleUrls: ['./leave-policies.scss']
})
export class LeavePoliciesComponent implements OnInit {
  policies: LeavePolicy[] = [];
  editingId: string | null = null;
  editForm: Partial<LeavePolicy> = {};
  isAdding: boolean = false;
  saved: boolean = false;
  userRole: string = '';

  get isAdminOrHR(): boolean {
    return this.userRole === 'HR' || this.userRole === 'Admin';
  }

  isLoading: boolean = true;
  hasError: boolean = false;

  constructor(
    private router: Router,
    private leavePolicyService: LeavePolicyService,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit() {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      try {
        const user = JSON.parse(storedUser);
        this.userRole = user.role;
      } catch (e) {
        console.error('Error parsing user from localStorage', e);
      }
    }
    this.fetchPolicies();
  }

  fetchPolicies() {
    this.isLoading = true;
    this.hasError = false;
    this.leavePolicyService.getLeavePolicies().subscribe({
      next: (data) => {
        this.policies = data || [];
        this.isLoading = false;
        this.cdr.detectChanges(); // Force UI update
      },
      error: (err) => {
        console.error('Error fetching policies', err);
        this.hasError = true;
        this.isLoading = false;
        this.cdr.detectChanges(); // Force UI update
      }
    });
  }

  startEdit(p: LeavePolicy) {
    this.isAdding = false;
    this.editingId = p.id;
    this.editForm = { ...p };
  }

  startAdd() {
    this.editingId = null;
    this.isAdding = true;
    this.editForm = {
      type: '',
      annualQuota: 0,
      carryForward: 0,
      maxConsecutive: 0,
      noticeRequired: 0,
      paid: true,
      requiresDocument: false
    };
  }

  savePolicy() {
    if (this.isAdding) {
      this.leavePolicyService.addLeavePolicy(this.editForm).subscribe({
        next: (newPolicy) => {
          this.policies.push(newPolicy);
          this.isAdding = false;
          this.saved = true;
          this.cdr.detectChanges();
          setTimeout(() => { this.saved = false; this.cdr.detectChanges(); }, 2000);
        },
        error: (err) => {
          console.error('Error adding policy', err);
          alert('Failed to add policy');
        }
      });
    } else if (this.editingId) {
      this.leavePolicyService.updateLeavePolicy(this.editingId, this.editForm).subscribe({
        next: (res) => {
          this.policies = this.policies.map(p => p.id === this.editingId ? { ...p, ...this.editForm } as LeavePolicy : p);
          this.editingId = null;
          this.saved = true;
          this.cdr.detectChanges();
          setTimeout(() => { this.saved = false; this.cdr.detectChanges(); }, 2000);
        },
        error: (err) => {
          console.error('Error updating policy', err);
          alert('Failed to update policy');
        }
      });
    }
  }

  deletePolicy(id: string) {
    if (confirm('Are you sure you want to delete this policy?')) {
      this.leavePolicyService.deleteLeavePolicy(id).subscribe({
        next: () => {
          this.policies = this.policies.filter(p => p.id !== id);
          this.cdr.detectChanges();
        },
        error: (err) => {
          console.error('Error deleting policy', err);
          alert('Failed to delete policy');
        }
      });
    }
  }

  cancelEdit() {
    this.editingId = null;
    this.isAdding = false;
  }
}