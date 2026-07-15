import { Component, OnInit, ChangeDetectorRef, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { BaseChartDirective } from 'ng2-charts';
import { LeaveService } from '../../services/leave';
import { ChartConfiguration, ChartData, ChartType } from 'chart.js';

@Component({
  selector: 'app-team-analytics',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, MatIconModule, BaseChartDirective],
  templateUrl: './team-analytics.html',
  styleUrls: ['./team-analytics.scss']
})
export class TeamAnalyticsComponent implements OnInit {

  isLoading = true;

  // Status Doughnut Chart
  public statusChartType: ChartType = 'doughnut';
  public statusChartData: ChartData<'doughnut'> = {
    labels: [],
    datasets: [{ data: [], backgroundColor: ['#F59E0B', '#10B981', '#EF4444'] }]
  };
  public statusChartOptions: ChartConfiguration['options'] = { responsive: true };

  // Department Bar Chart
  public deptChartType: ChartType = 'bar';
  public deptChartData: ChartData<'bar'> = {
    labels: [],
    datasets: [{ data: [], label: 'Leaves by Department', backgroundColor: '#3B82F6' }]
  };
  public deptChartOptions: ChartConfiguration['options'] = { responsive: true, scales: { y: { beginAtZero: true } } };

  // Monthly Line Chart
  public monthlyChartType: ChartType = 'line';
  public monthlyChartData: ChartData<'line'> = {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    datasets: [{ data: new Array(12).fill(0), label: 'Approved Leaves (Current Year)', borderColor: '#8B5CF6', backgroundColor: 'rgba(139, 92, 246, 0.2)', fill: true, tension: 0.4 }]
  };
  public monthlyChartOptions: ChartConfiguration['options'] = { responsive: true, scales: { y: { beginAtZero: true } } };

  constructor(
    private leaveService: LeaveService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadReports();
  }

  loadReports(): void {
    this.isLoading = true;
    this.leaveService.getReports().subscribe({
      next: (data: any) => {
        // Map Status Data
        const statusLabels = [];
        const statusData = [];
        for (const row of data.statusDistribution) {
          statusLabels.push(row.status);
          statusData.push(parseInt(row.count));
        }
        if (statusLabels.length > 0) {
            this.statusChartData.labels = statusLabels;
            this.statusChartData.datasets[0].data = statusData;
        }

        // Map Dept Data
        const deptLabels = [];
        const deptData = [];
        for (const row of data.departmentDistribution) {
          deptLabels.push(row.department || 'Unassigned');
          deptData.push(parseInt(row.count));
        }
        if (deptLabels.length > 0) {
            this.deptChartData.labels = deptLabels;
            this.deptChartData.datasets[0].data = deptData;
        }

        // Map Monthly Data
        const monthlyData = new Array(12).fill(0);
        for (const row of data.monthlyApprovals) {
          const m = parseInt(row.month);
          if (m >= 1 && m <= 12) {
            monthlyData[m - 1] = parseInt(row.count);
          }
        }
        this.monthlyChartData.datasets[0].data = monthlyData;

        // Force chart update if using OnPush
        this.statusChartData = { ...this.statusChartData };
        this.deptChartData = { ...this.deptChartData };
        this.monthlyChartData = { ...this.monthlyChartData };

        this.isLoading = false;
        this.cdr.markForCheck();
      },
      error: (err: any) => {
        console.error('Error fetching analytics reports', err);
        this.isLoading = false;
        this.cdr.markForCheck();
      }
    });
  }
}
