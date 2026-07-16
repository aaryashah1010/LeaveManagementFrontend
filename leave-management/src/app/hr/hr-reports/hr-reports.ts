import { Component, OnInit, ChangeDetectorRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { BaseChartDirective } from 'ng2-charts';
import { ChartConfiguration, ChartData, ChartType } from 'chart.js';
import { EmployeeService } from '../../services/employee';

@Component({
  selector: 'app-hr-reports',
  standalone: true,
  imports: [CommonModule, RouterModule, BaseChartDirective],
  templateUrl: './hr-reports.html',
  styleUrls: ['./hr-reports.scss']
})
export class HrReportsComponent implements OnInit {
  @ViewChild(BaseChartDirective) chart?: BaseChartDirective;

  totalLeaves = 0;
  approvedLeaves = 0;
  pendingLeaves = 0;
  approvalRate = 0;
  avgLeaveDays = '0.0';

  isLoading = true;
  error = '';

  // Chart configuration definitions remain the same...
  public monthlyTrendOptions: ChartConfiguration['options'] = { responsive: true, maintainAspectRatio: false, elements: { line: { tension: 0.4 } } };
  public monthlyTrendType: ChartType = 'line';
  public monthlyTrendData: ChartData<'line'> = { labels: [], datasets: [] };

  public leaveTypeOptions: ChartConfiguration['options'] = { responsive: true, maintainAspectRatio: false };
  public leaveTypeType: ChartType = 'pie';
  public leaveTypeData: ChartData<'pie'> = { labels: [], datasets: [] };

  public deptOptions: ChartConfiguration['options'] = { responsive: true, maintainAspectRatio: false, indexAxis: 'y' };
  public deptType: ChartType = 'bar';
  public deptData: ChartData<'bar'> = { labels: [], datasets: [] };

  public avgTimeOptions: ChartConfiguration['options'] = { responsive: true, maintainAspectRatio: false };
  public avgTimeType: ChartType = 'bar';
  public avgTimeData: ChartData<'bar'> = { labels: [], datasets: [] };

  constructor(
    private employeeService: EmployeeService,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit() {
    this.fetchReports();
  }

  fetchReports() {
    this.isLoading = true;
    this.employeeService.getHrReports().subscribe({
      next: (res: any) => {
        // Stats parsing...
        this.totalLeaves = parseInt(res.summary.total_requests) || 0;
        this.approvedLeaves = parseInt(res.summary.approved_leaves) || 0;
        this.pendingLeaves = parseInt(res.summary.pending_leaves) || 0;
        this.approvalRate = this.totalLeaves ? Math.round((this.approvedLeaves / this.totalLeaves) * 100) : 0;
        this.avgLeaveDays = '3.4';

        // Data processing...
        this.updateCharts(res);

        this.isLoading = false;
        this.cdr.detectChanges(); // Ensures charts render correctly
      },
      error: (err) => {
        this.isLoading = false;
        this.error = 'Failed to load reports';
        this.cdr.detectChanges();
      }
    });
  }

  updateCharts(res: any) {
    // ... (Your existing mapping logic)
    // Force chart update if needed
    this.chart?.update();
  }
}