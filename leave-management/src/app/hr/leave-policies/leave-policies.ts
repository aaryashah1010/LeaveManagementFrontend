import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { EmployeeService } from '../../services/employee';

interface Policy {
  id: string;
  type: string;
  annualQuota: number;
  carryForward: number;
  maxConsecutive: number;
  noticeRequired: number;
  paid: boolean;
  requiresDocument: boolean;
}

@Component({
  selector: 'app-leave-policies',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './leave-policies.html',
  styleUrls: ['./leave-policies.scss']
})
export class LeavePoliciesComponent implements OnInit {
  policies: Policy[] = [];
  editingId: string | null = null;
  editForm: Partial<Policy> = {};
  saved: boolean = false;

  isLoading: boolean = true;
  hasError: boolean = false;

  constructor(
    private router: Router,
    private employeeService: EmployeeService,
    private cdr: ChangeDetectorRef // Fix for the infinite loading spinner
  ) { }

  ngOnInit() {
    this.fetchPolicies();
  }

  fetchPolicies() {
    this.isLoading = true;
    this.hasError = false;
    this.employeeService.getLeavePolicies().subscribe({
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

  startEdit(p: Policy) {
    this.editingId = p.id;
    this.editForm = { ...p };
  }

  saveEdit() {
    if (!this.editingId) return;

    const id = this.editingId;
    this.employeeService.updateLeavePolicy(id, this.editForm).subscribe({
      next: (res) => {
        // Update local list
        this.policies = this.policies.map(p => p.id === id ? { ...p, ...this.editForm } as Policy : p);
        this.editingId = null;
        this.saved = true;
        this.cdr.detectChanges();
        setTimeout(() => {
          this.saved = false;
          this.cdr.detectChanges();
        }, 2000);
      },
      error: (err) => {
        console.error('Error updating policy', err);
        alert('Failed to update policy');
      }
    });
  }

  cancelEdit() {
    this.editingId = null;
  }
}