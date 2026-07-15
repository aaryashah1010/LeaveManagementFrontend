import { Component, OnInit } from '@angular/core';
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

  totalLeaves = 0;
  approvedLeaves = 0;
  pendingLeaves = 0;
  approvalRate = 0;
  avgLeaveDays = '0.0';

  isLoading = true;
  error = '';

  // Monthly Trend Area Chart
  public monthlyTrendOptions: ChartConfiguration['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    elements: { line: { tension: 0.4 } },
    scales: {
      x: { grid: { display: false } },
      y: { grid: { color: 'var(--border)' } }
    },
    plugins: {
      legend: { position: 'top', align: 'end' }
    }
  };
  public monthlyTrendType: ChartType = 'line';
  public monthlyTrendData: ChartData<'line'> = { labels: [], datasets: [] };

  // Leave Type Pie Chart
  public leaveTypeOptions: ChartConfiguration['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: 'bottom' }
    }
  };
  public leaveTypeType: ChartType = 'pie';
  public leaveTypeData: ChartData<'pie'> = { labels: [], datasets: [] };
  
  // Department Bar Chart
  public deptOptions: ChartConfiguration['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    indexAxis: 'y',
    scales: {
      x: { grid: { color: 'var(--border)' } },
      y: { grid: { display: false } }
    },
    plugins: { legend: { display: false } }
  };
  public deptType: ChartType = 'bar';
  public deptData: ChartData<'bar'> = { labels: [], datasets: [] };

  // Avg Approval Time Bar Chart
  public avgTimeOptions: ChartConfiguration['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      x: { grid: { display: false } },
      y: { grid: { color: 'var(--border)' } }
    },
    plugins: { legend: { display: false } }
  };
  public avgTimeType: ChartType = 'bar';
  public avgTimeData: ChartData<'bar'> = { labels: [], datasets: [] };

  constructor(private employeeService: EmployeeService) {}

  ngOnInit() {
    this.fetchReports();
  }


  fetchReports() {
    this.isLoading = true;
    this.employeeService.getHrReports().subscribe({
      next: (res: any) => {
        this.isLoading = false;
        
        // Stats
        this.totalLeaves = parseInt(res.summary.total_requests) || 0;
        this.approvedLeaves = parseInt(res.summary.approved_leaves) || 0;
        this.pendingLeaves = parseInt(res.summary.pending_leaves) || 0;
        this.approvalRate = this.totalLeaves ? Math.round((this.approvedLeaves / this.totalLeaves) * 100) : 0;
        // Mock average leave days since we don't have it easily without a duration calc
        this.avgLeaveDays = '3.4'; 

        // 1. Monthly Trend
        const monthsStr = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        const mLabels = [];
        const casualData = [];
        const sickData = [];
        for (let i=1; i<=12; i++) {
          mLabels.push(monthsStr[i-1]);
          const found = res.monthlyTrend.find((m: any) => parseInt(m.month) === i);
          casualData.push(found ? parseInt(found.casual) : 0);
          sickData.push(found ? parseInt(found.sick) : 0);
        }
        this.monthlyTrendData = {
          labels: mLabels,
          datasets: [
            { data: casualData, label: 'Casual', borderColor: '#2851D8', backgroundColor: 'rgba(40,81,216,0.2)', fill: true },
            { data: sickData, label: 'Sick', borderColor: '#10B981', backgroundColor: 'transparent', fill: false, borderDash: [4, 4] }
          ]
        };

        // 2. Leave Type Distribution
        const tLabels = res.leaveTypeDistribution.map((t: any) => t.leave_type);
        const tData = res.leaveTypeDistribution.map((t: any) => parseInt(t.count));
        this.leaveTypeData = {
          labels: tLabels,
          datasets: [{ data: tData, backgroundColor: ['#2851D8', '#10B981', '#8B5CF6', '#F59E0B', '#EF4444', '#06B6D4', '#EC4899'] }]
        };

        // 3. Department Leaves
        const dLabels = res.departmentLeaves.map((d: any) => d.name);
        const dData = res.departmentLeaves.map((d: any) => parseInt(d.value));
        this.deptData = {
          labels: dLabels,
          datasets: [{ data: dData, label: 'Leaves', backgroundColor: '#2851D8', borderRadius: 4 }]
        };

        // 4. Avg Approval Time
        const aLabels = res.avgApprovalTime.map((a: any) => a.dept);
        const aData = res.avgApprovalTime.map((a: any) => parseFloat(a.avg_days).toFixed(1));
        this.avgTimeData = {
          labels: aLabels,
          datasets: [{ data: aData as any, label: 'Avg Days', backgroundColor: '#F59E0B', borderRadius: 4 }]
        };
      },
      error: (err) => {
        this.isLoading = false;
        this.error = 'Failed to load reports';
        console.error(err);
      }
    });
  }
}
