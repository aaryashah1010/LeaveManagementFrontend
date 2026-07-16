import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { BaseChartDirective } from 'ng2-charts';
import { ChartConfiguration, ChartData, ChartType, ChartOptions } from 'chart.js';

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

  // Hardcoded for UI mockup, this should eventually come from your auth service
  userName: string = 'Rohan';

  dashboardStats = {
    activeEmployees: 0,
    pendingRequests: 0,
    leavesThisMonth: 0,
    policyViolations: 0
  };

  // Updated to Doughnut Chart config
  doughnutChartOptions: ChartConfiguration<'doughnut'>['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '65%', // TypeScript will now accept this for the doughnut type
    plugins: {
      legend: {
        display: true,
        position: 'bottom',
        labels: { padding: 20, usePointStyle: true }
      }
    }
  };
  doughnutChartData: ChartData<'doughnut', number[], string | string[]> = {
    labels: [],
    datasets: [{
      data: [],
      backgroundColor: ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6'], // Distinct colors
      borderWidth: 2
    }]
  };
  doughnutChartType: 'doughnut' = 'doughnut';

  // Bar Chart config
  barChartOptions: ChartConfiguration['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false }
    },
    scales: {
      x: { grid: { display: false } },
      y: {
        border: { display: false },
        beginAtZero: true,
        ticks: { stepSize: 0.75 } // Matches the y-axis in the screenshot
      }
    }
  };
  barChartData: ChartData<'bar'> = {
    labels: [],
    datasets: [{
      data: [],
      label: 'Employees',
      backgroundColor: '#10B981', // Green bars from screenshot
      borderRadius: 4,
      barThickness: 20 // Thinner bars
    }]
  };
  barChartType: 'bar' = 'bar';

  isLoading: boolean = true;
  hasError: boolean = false;

  constructor(
    private router: Router,
    private snackBar: MatSnackBar,
    private employeeService: EmployeeService,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit() {
    this.fetchDashboardStats();
  }

  fetchDashboardStats() {
    this.isLoading = true;
    this.hasError = false;

    this.employeeService.getHrDashboardStats().subscribe({
      next: (data: any) => {
        // 1. Safely bind basic stats with fallbacks
        this.dashboardStats = {
          activeEmployees: data?.activeEmployees || 0,
          pendingRequests: data?.pendingRequests || 0,
          leavesThisMonth: data?.leavesThisMonth || 0,
          policyViolations: 0
        };

        // 2. Safely map arrays to prevent silent crashes
        const leavesDept = data?.leavesByDepartment || [];
        this.doughnutChartData.labels = leavesDept.map((d: any) => d.name);
        this.doughnutChartData.datasets[0].data = leavesDept.map((d: any) => parseInt(d.value) || 0);

        const headCount = data?.headcountByDepartment || [];
        this.barChartData.labels = headCount.map((d: any) => d.name);
        this.barChartData.datasets[0].data = headCount.map((d: any) => parseInt(d.count) || 0);

        // 3. Stop the loader
        this.isLoading = false;

        // 4. Force Angular to update the UI immediately
        this.cdr.detectChanges();
      },
      error: (err: any) => {
        console.error('Error fetching HR stats:', err);
        this.hasError = true;
        this.isLoading = false;
        this.cdr.detectChanges(); // Force update here too
        this.snackBar.open('Failed to load dashboard data.', 'Close', { duration: 3000 });
      }
    });
  }

  navigate(path: string) {
    this.router.navigate([path]);
  }
}