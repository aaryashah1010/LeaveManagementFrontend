import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { BaseChartDirective } from 'ng2-charts';
import { ChartConfiguration, ChartData, ChartType } from 'chart.js';

import { EmployeeService } from '../../services/employee';

@Component({
  selector: 'app-hr-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    MatIconModule,
    MatSnackBarModule,
    BaseChartDirective,
    RouterModule
  ],
  templateUrl: './hr-dashboard.html',
  styleUrls: ['./hr-dashboard.scss']
})
export class HrDashboardComponent implements OnInit {
  currentDate: Date = new Date();
  
  currentView: string = 'dashboard';

  dashboardStats = {
    activeEmployees: 0,
    pendingRequests: 0,
    leavesThisMonth: 0,
    policyViolations: 0 // Placeholder
  };

  // Pie Chart config
  pieChartOptions: ChartConfiguration['options'] = {
    responsive: true,
    plugins: {
      legend: { display: true, position: 'right' }
    }
  };
  pieChartData: ChartData<'pie', number[], string | string[]> = {
    labels: [],
    datasets: [{ data: [] }]
  };
  pieChartType: ChartType = 'pie';

  // Bar Chart config
  barChartOptions: ChartConfiguration['options'] = {
    responsive: true,
    plugins: {
      legend: { display: false }
    },
    scales: {
      x: { grid: { display: false } },
      y: { grid: { display: false }, beginAtZero: true }
    }
  };
  barChartData: ChartData<'bar'> = {
    labels: [],
    datasets: [{ data: [], label: 'Employees', backgroundColor: '#10B981', borderRadius: 4 }]
  };
  barChartType: ChartType = 'bar';

  isLoading: boolean = true;
  hasError: boolean = false;

  constructor(
    private router: Router,
    private snackBar: MatSnackBar,
    private employeeService: EmployeeService
  ) {}

  ngOnInit() {
    this.fetchDashboardStats();
  }

  fetchDashboardStats() {
    this.isLoading = true;
    this.hasError = false;
    this.employeeService.getHrDashboardStats().subscribe({
      next: (data: any) => {
        this.dashboardStats = {
          activeEmployees: data.activeEmployees,
          pendingRequests: data.pendingRequests,
          leavesThisMonth: data.leavesThisMonth,
          policyViolations: 0 // Placeholder as instructed
        };

        // Populate Pie Chart
        this.pieChartData.labels = data.leavesByDepartment.map((d: any) => d.name);
        this.pieChartData.datasets[0].data = data.leavesByDepartment.map((d: any) => parseInt(d.value));

        // Populate Bar Chart
        this.barChartData.labels = data.headcountByDepartment.map((d: any) => d.name);
        this.barChartData.datasets[0].data = data.headcountByDepartment.map((d: any) => parseInt(d.count));

        this.isLoading = false;

      },
      error: (err: any) => {
        console.error('Error fetching HR stats:', err);
        this.hasError = true;
        this.isLoading = false;
        this.snackBar.open('Failed to load dashboard data.', 'Close', { duration: 3000 });
      }
    });
  }

  navigate(path: string) {
    this.router.navigate([path]);
  }
}
