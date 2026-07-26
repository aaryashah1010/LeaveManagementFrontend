import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient, HttpHeaders } from '@angular/common/http'; 
import { Router } from '@angular/router';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar'; 
import { MatIconModule } from '@angular/material/icon';

import { LeaveFormDialogComponent } from '../leave-form-dialog/leave-form-dialog';
import { LeaveHistoryComponent } from '../leave-history/leave-history';
import { EmployeeProfileComponent } from '../employee-profile/employee-profile';
import { EmployeeCalendarComponent } from '../employee-calendar/employee-calendar';
import { EmployeeNotificationsComponent } from '../employee-notifications/employee-notifications';
import { LeavePoliciesComponent } from '../../hr/leave-policies/leave-policies';

import { LeaveService } from '../../services/leave';
import { EmployeeService } from '../../services/employee';
import { LeaveBalanceService, LeaveBalance } from '../../services/leave-balance.service';
import { NotificationService } from '../../services/notification.service';
import { SessionTimeoutService } from '../../services/session-timeout.service';

import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-employee-dashboard',
  standalone: true,
  imports: [
    CommonModule, 
    MatIconModule, 
    MatSnackBarModule,
    LeaveFormDialogComponent,
    LeaveHistoryComponent,
    EmployeeProfileComponent,
    EmployeeCalendarComponent,
    EmployeeNotificationsComponent,
    LeavePoliciesComponent
  ],
  templateUrl: './employee-dashboard.html',
  styleUrls: ['./employee-dashboard.scss']
})
export class EmployeeDashboardComponent implements OnInit, OnDestroy {
  
  currentDate: Date = new Date();
  userName: string = 'Employee'; 
  userInitials: string = 'EE';
  employeeCode: string = '';
  designation: string = '';
  isSidebarCollapsed: boolean = false;
  currentView: string = 'dashboard'; 
  
  myBalances: LeaveBalance[] = [];
  recentRequests: any[] = [];
  unreadNotificationsCount = 0;

  // Dynamic stats object for the top cards
  dashboardStats = {
    totalBalance: 0,
    usedThisYear: 0,
    approvedRequests: 0,
    pendingRequestsCount: 0
  };

  private notifSubscription: any;

  constructor(
    private http: HttpClient,
    private snackBar: MatSnackBar,
    private router: Router,
    private leaveService: LeaveService,
    private leaveBalanceService: LeaveBalanceService,
    private employeeService: EmployeeService,
    private notificationService: NotificationService,
    private sessionTimeoutService: SessionTimeoutService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.sessionTimeoutService.startSession();
    
    // Subscribe to notifications count updates
    this.notifSubscription = this.notificationService.notifications$.subscribe({
      next: () => {
        this.unreadNotificationsCount = this.notificationService.getUnreadCount();
        this.cdr.markForCheck();
      }
    });

    this.loadUserProfile();
  }

  ngOnDestroy() {
    this.sessionTimeoutService.endSession();
    if (this.notifSubscription) {
      this.notifSubscription.unsubscribe();
    }
  }

  loadUserProfile() {
    this.employeeService.getProfile().subscribe({
      next: (profile: any) => {
        console.log("PROFILE=",profile);
        this.userName = profile.name ? profile.name.split(' ')[0] : 'Employee';

        this.userInitials = profile.name
          ? profile.name
              .split(' ')
              .map((n: string) => n[0])
              .join('')
              .substring(0, 2)
              .toUpperCase()
          : 'EE';

        this.employeeCode =
          profile.employeeCode ||
          profile.employee_code ||
          profile.employee_id ||
          '';

        this.designation = profile.designation || '';

        this.leaveBalanceService.getMyBalances().subscribe({
          next: (balances) => {
            this.myBalances = balances;
          },
          error: (err) => console.error('Failed to load leave balances', err)
        });

        // Now that total allocations are set, fetch history to calculate stats
        this.fetchLeaveHistory();
      },
      error: (err) => {
        console.error('Failed to load profile', err);
        // Fallback to local storage if API fails
        const storedUser = localStorage.getItem('user');
        if (storedUser) {
          const userObj = JSON.parse(storedUser);
          this.userName = userObj.name ? userObj.name.split(' ')[0] : 'Employee';

          this.userInitials = userObj.name 
            ? userObj.name
                .split(' ')
                .map((n: string) => n[0])
                .join('')
                .substring(0, 2)
                .toUpperCase()
            : 'EE';

          this.employeeCode =
            userObj.employeeCode ||
            userObj.employee_code ||
            userObj.employee_id ||
            '';

          this.designation = userObj.designation || '';
        }

        this.leaveBalanceService.getMyBalances().subscribe({
          next: (balances) => {
            this.myBalances = balances;
          },
          error: (err) => console.error('Failed to load leave balances', err)
        });

        this.fetchLeaveHistory();
      }
    });
  }

  getPolicyColor(policyName: string): string {
    if (!policyName) return '#9CA3AF';
    const lower = policyName.toLowerCase();
    if (lower.includes('casual')) return '#3B82F6';
    if (lower.includes('sick') || lower.includes('medical')) return '#10B981';
    if (lower.includes('earned') || lower.includes('annual')) return '#F59E0B';
    if (lower.includes('work from home') || lower.includes('wfh')) return '#8B5CF6';
    return '#6366F1';
  }

  fetchLeaveHistory() {
    this.leaveService.getMyLeaves().subscribe({
      next: (data: any) => {
        try {
          // Reset counters
          let pendingCount = 0;
          let approvedCount = 0;
          let usedDaysCount = 0;
          this.myBalances.forEach((b: any) => b.used_leaves = 0);
          
          const currentYear = new Date().getFullYear();

          // Map all rows (needed for stats tallying) then keep only the latest 5 for display
          const allMapped = data.map((dbRow: any) => {
            const startDate = dbRow.startDate;
            const endDate = dbRow.endDate;

            const status = dbRow.status || 'Pending';
            const days = parseInt(dbRow.days) || 0;
            const type = dbRow.leaveType;
            const startYear = dbRow.startDate ? new Date(dbRow.startDate).getFullYear() : currentYear;

            // Tally stats for the cards and progress bars
            if (status === 'Pending') pendingCount++;
            if (status === 'Approved') {
              approvedCount++;
              if (startYear === currentYear) usedDaysCount += days;

              const balanceItem = this.myBalances.find((b: any) => b.policy_name === type);
              if (balanceItem) balanceItem.used_leaves += days;
            }

            return {
              id: dbRow.id,
              type: type,
              startDate: startDate,
              endDate: endDate,
              reason: dbRow.reason,
              dateRange: `${startDate} → ${endDate}`,
              days: `${days} day(s)`,
              status: status,
              statusClass: status.toLowerCase(),
              managerComment: dbRow.managerComment || null
            };
          });

          // Show only the 3 most recent requests on the dashboard card
          this.recentRequests = allMapped.slice(0, 3);

          // Calculate Final Math for the top cards
          const totalAllocated = this.myBalances.reduce((sum: number, b: any) => sum + b.total_allowance, 0);
          const totalUsed = this.myBalances.reduce((sum: number, b: any) => sum + b.used_leaves, 0);

          this.dashboardStats = {
            totalBalance: totalAllocated - totalUsed,
            usedThisYear: usedDaysCount,
            approvedRequests: approvedCount,
            pendingRequestsCount: pendingCount
          };

          this.cdr.markForCheck();
        } catch (error) {
          console.error('Error mapping leave history:', error);
        }
      },
      error: (err) => {
        console.error('Failed to fetch history', err);
        this.snackBar.open('Could not load leave history.', 'Close', { duration: 3000 });
      }
    });
  }

  toggleSidebar() {
    this.isSidebarCollapsed = !this.isSidebarCollapsed;
  }

  openLeaveForm() {
    this.currentView = 'apply-leave';
  }

  cancelLeaveForm() {
    this.currentView = 'dashboard';
  }

  openLeaveHistory() {
    this.currentView = 'leave-history';
  }

  openCalendar() {
    this.currentView = 'calendar';
  }

  openNotifications() {
    this.currentView = 'notifications';
  }

  openProfile() {
    this.currentView = 'profile';
  }

  /** Called by the LeaveHistoryComponent's cancelSuccess event to refresh dashboard data */
  onLeaveCancelled() {
    this.loadUserProfile();
  }

  cancelLeave(id: number) {
    if (!confirm('Are you sure you want to cancel this leave request?')) {
      return;
    }

    const requestToCancel = this.recentRequests.find(r => r.id === id);
    const leaveTypeInfo = requestToCancel ? requestToCancel.type : 'Leave';

    this.leaveService.cancelLeave(id).subscribe({
      next: () => {
        this.snackBar.open(
          'Leave cancelled successfully!',
          'Close',
          { duration: 3000 }
        );

        // Add dynamically updated notification about cancellation
        this.notificationService.addNotification(
          'Leave Request Cancelled',
          `Your ${leaveTypeInfo} request has been cancelled.`,
          'error'
        );

        // Reload dashboard data by fetching user profile and leave history
        this.loadUserProfile();
      },
      error: (err) => {
        console.error(err);
        this.snackBar.open(
          err.error?.message || 'Unable to cancel leave.',
          'Close',
          { duration: 3000 }
        );
      }
    });
  }

  logout() {
    const token = localStorage.getItem('token');
    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);

    this.http.post(`${environment.apiUrl}/auth/logout`, {}, { headers })
      .subscribe({
        next: () => {
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          this.sessionTimeoutService.endSession();
          this.router.navigate(['/login']);
        },
        error: () => {
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          this.router.navigate(['/login']);
        }
      });
  }

  submitLeaveRequest(payload: any) {
    const { formData, rawPayload } = payload;
    const token = localStorage.getItem('token');
    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);

    this.http.post(`${environment.apiUrl}/leaves/apply`, formData, { headers })
      .subscribe({
        next: (response: any) => {
          this.snackBar.open('Leave application submitted successfully!', 'Close', {
            duration: 3000, horizontalPosition: 'right', verticalPosition: 'top',
          });

          // Add dynamically updated notification about submission
          this.notificationService.addNotification(
            'Leave Request Submitted',
            `Your ${rawPayload.leaveType} request for ${rawPayload.startDate} to ${rawPayload.endDate} has been submitted for approval.`,
            'info'
          );

          this.currentView = 'dashboard'; 
          this.loadUserProfile();
        },
        error: (err) => {
          console.error('Failed to submit leave request', err);
          const errMsg = err.error?.message || 'Failed to submit leave request.';
          this.snackBar.open(errMsg, 'Close', { duration: 3000 });
        }
      });
  }
}