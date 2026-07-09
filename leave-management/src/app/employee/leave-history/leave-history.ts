import { Component, OnInit, Output, EventEmitter, ChangeDetectorRef, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { LeaveService } from '../../services/leave';

@Component({
  selector: 'app-leave-history',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, FormsModule, MatIconModule, MatSnackBarModule],
  templateUrl: './leave-history.html',
  styleUrls: ['./leave-history.scss']
})
export class LeaveHistoryComponent implements OnInit {

  @Output() cancelSuccess = new EventEmitter<void>();

  allLeaves: any[] = [];
  filteredLeaves: any[] = [];

  searchTerm: string = '';
  activeFilter: string = 'All';

  filters = ['All', 'Pending', 'Approved', 'Rejected'];

  isLoading: boolean = true;

  constructor(
    private leaveService: LeaveService,
    private snackBar: MatSnackBar,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadLeaves();
  }

  loadLeaves(): void {
    this.isLoading = true;
    this.cdr.markForCheck();
    this.leaveService.getMyLeaves().subscribe({
      next: (data: any[]) => {
        // Map raw DB rows to a clean shape, newest first (API already orders by created_at DESC)
        this.allLeaves = data.map((row: any) => ({
          id: row.id,
          leaveType: row.leaveType,
          startDate: row.startDate,
          endDate: row.endDate,
          days: parseInt(row.days) || 0,
          appliedDate: row.appliedDate,
          status: row.status || 'Pending',
          statusClass: (row.status || 'Pending').toLowerCase(),
          managerComment: row.managerComment || null
        }));
        this.applyFilters();
        this.isLoading = false;
        // Notify Angular to re-check this component after the async HTTP callback
        this.cdr.markForCheck();
      },
      error: () => {
        this.snackBar.open('Could not load leave history.', 'Close', { duration: 3000 });
        this.isLoading = false;
        this.cdr.markForCheck();
      }
    });
  }

  setFilter(filter: string): void {
    this.activeFilter = filter;
    this.applyFilters();
  }

  onSearch(): void {
    this.applyFilters();
  }

  applyFilters(): void {
    let result = [...this.allLeaves];

    // Filter by status
    if (this.activeFilter !== 'All') {
      result = result.filter(l => l.status === this.activeFilter);
    }

    // Search by leave type (case-insensitive)
    const term = this.searchTerm.trim().toLowerCase();
    if (term) {
      result = result.filter(l => l.leaveType.toLowerCase().includes(term));
    }

    this.filteredLeaves = result;
  }

  cancelLeave(id: number): void {
    if (!confirm('Are you sure you want to cancel this leave request?')) {
      return;
    }

    this.leaveService.cancelLeave(id).subscribe({
      next: () => {
        this.snackBar.open('Leave cancelled successfully!', 'Close', { duration: 3000 });
        // Reload this list
        this.loadLeaves();
        // Notify parent to refresh dashboard stats
        this.cancelSuccess.emit();
      },
      error: (err) => {
        const msg = err.error?.message || 'Unable to cancel leave.';
        this.snackBar.open(msg, 'Close', { duration: 4000 });
      }
    });
  }
}
