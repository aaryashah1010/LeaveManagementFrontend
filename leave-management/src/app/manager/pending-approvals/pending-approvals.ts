import { FormsModule } from '@angular/forms';
import { Component, OnInit, ChangeDetectorRef } from '@angular/core'; 
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { LeaveService } from '../../services/leave';
import { environment } from '../../../environments/environment';

interface LeaveRequest {
  id: string;
  initials: string;
  name: string;
  department: string;
  leaveType: string;
  startDate: string;
  endDate: string;
  days: string;
  appliedDate: string;
  reason: string;
  aiRecommendation?: {
    status: 'APPROVE' | 'REVIEW';
    message: string;
  };
  waitingDays: string;
  showCommentBox?: boolean;
  managerComment?: string;
  employeeCode?: string;
  document_url?: string;
}

import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';

@Component({
  selector: 'app-pending-approvals',
  standalone: true,
  imports: [CommonModule, MatIconModule, FormsModule, MatSnackBarModule],
  templateUrl: './pending-approvals.html',
  styleUrls: ['./pending-approvals.scss']
})
export class PendingApprovalsComponent implements OnInit {
  requests: LeaveRequest[] = [];
  
  isLoading = true;
  searchTerm = '';
  departmentFilter = '';
  leaveTypeFilter = '';
  sortBy = 'appliedDate'; // 'appliedDate', 'startDate', 'name'
  backendBaseUrl = environment.apiUrl.replace('/api', '');

  filteredRequests: LeaveRequest[] = []; // Property instead of a getter

  constructor(
    private leaveService: LeaveService,
    private cdr: ChangeDetectorRef,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit() {
    this.loadPendingApprovals();
  }

  applyFilters() {
    let filtered = [...this.requests];

    if (this.searchTerm) {
      const term = this.searchTerm.toLowerCase();
      filtered = filtered.filter(req => 
        req.name.toLowerCase().includes(term) || 
        (req.employeeCode && req.employeeCode.toLowerCase().includes(term))
      );
    }

    if (this.departmentFilter) {
      filtered = filtered.filter(req => req.department === this.departmentFilter);
    }

    if (this.leaveTypeFilter) {
      filtered = filtered.filter(req => req.leaveType === this.leaveTypeFilter);
    }

    filtered.sort((a, b) => {
      if (this.sortBy === 'name') {
        return a.name.localeCompare(b.name);
      } else if (this.sortBy === 'startDate') {
        return new Date(a.startDate).getTime() - new Date(b.startDate).getTime();
      } else {
        // default appliedDate descending
        return new Date(b.appliedDate).getTime() - new Date(a.appliedDate).getTime();
      }
    });

    this.filteredRequests = filtered;
  }


  loadPendingApprovals() {
    this.isLoading = true;
    this.leaveService.getPendingApprovals().subscribe({
      next: (data: any[]) => {
        try {
          this.requests = data.map((dbRow: any) => {
            const initials = dbRow.name 
              ? dbRow.name.split(' ').map((n: string) => n[0]).join('').substring(0, 2).toUpperCase() 
              : '??';

            return {
              id: dbRow.id ? dbRow.id.toString() : Math.random().toString(),
              initials: initials,
              name: dbRow.name || 'Unknown Employee',
              department: dbRow.department || 'General',
              leaveType: dbRow.leaveType || 'Leave',
              startDate: dbRow.startDate ? dbRow.startDate : 'N/A',
              endDate: dbRow.endDate ? dbRow.endDate : 'N/A',
              days: `${dbRow.days || 0}d`,
              appliedDate: dbRow.appliedDate ? dbRow.appliedDate : 'N/A',
              reason: dbRow.reason || 'No reason provided',
              waitingDays: '1d', 
              showCommentBox: false,
              employeeCode: dbRow.employeeCode,
              document_url: dbRow.document_url,
              aiRecommendation: this.getAiRecommendationMock(dbRow.name)
            };
          });

          this.isLoading = false;
          this.applyFilters();
          this.cdr.markForCheck(); 

        } catch (error) {
          console.error('Mapping error:', error); 
          this.isLoading = false;
        }
      },
      error: (err: any) => {
        console.error('API Call Failed:', err);
        this.isLoading = false;
        this.snackBar.open('Failed to load pending approvals', 'Close', { duration: 3000 });
      }
    });
  }

  toggleComment(req: LeaveRequest) {
    req.showCommentBox = !req.showCommentBox;
  }
  onStatusChange(req: LeaveRequest, status: 'Approved' | 'Rejected', managerComment?: string) {
    if (status === 'Rejected' && (!managerComment || managerComment.trim() === '')) {
      this.snackBar.open('Please provide a reason for rejection.', 'Close', { duration: 3000 });
      return;
    }

    this.leaveService.updateLeaveStatus(req.id, status, managerComment).subscribe({
      next: () => {
        this.requests = this.requests.filter(r => r.id !== req.id);
        this.applyFilters();
        this.leaveService.notifyDashboardRefresh();
        this.cdr.markForCheck();
        this.snackBar.open(`Leave ${status} Successfully`, 'Close', { duration: 3000 });
      },
      error: (err: any) => {
        console.error(`Failed to ${status} leave:`, err);
        this.snackBar.open(`Failed to ${status} Leave`, 'Close', { duration: 3000 });
      }
    });
  }

  private getAiRecommendationMock(name: string): any {
    if (name === 'Sneha Patel') {
      return { status: 'APPROVE', message: 'Sufficient balance, no team conflicts detected.' };
    }
    if (name === 'Vikram Singh') {
      return { status: 'REVIEW', message: 'Team has 2 other members on leave same period.' };
    }
    if (name === 'Ananya Roy') {
      return { status: 'APPROVE', message: 'WFH request, no impact on team capacity.' };
    }
    return null;
  }
}