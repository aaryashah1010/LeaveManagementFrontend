import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { EmployeeService } from '../../services/employee';

@Component({
  selector: 'app-hr-holidays',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, MatSnackBarModule],
  templateUrl: './holidays.html',
  styleUrls: ['./holidays.scss']
})
export class HolidaysComponent implements OnInit {
  holidays: any[] = [];
  groupedHolidays: { month: string, items: any[] }[] = [];
  showAdd = false;
  form = { date: '', name: '', type: 'National' };
  isLoading = true;

  constructor(
    private employeeService: EmployeeService,
    private snackBar: MatSnackBar,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit() { this.fetchHolidays(); }

  fetchHolidays() {
    this.isLoading = true;
    this.employeeService.getHolidays().subscribe({
      next: (res) => {
        this.holidays = res || [];
        this.groupHolidays();
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.snackBar.open('Failed to load holidays', 'Close', { duration: 3000 });
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  groupHolidays() {
    const grouped: Record<string, any[]> = {};
    this.holidays.forEach(h => {
      const d = new Date(h.date);
      const month = d.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
      if (!grouped[month]) grouped[month] = [];
      grouped[month].push({
        ...h,
        day: d.getDate(),
        weekday: d.toLocaleDateString('en-IN', { weekday: 'long' })
      });
    });
    this.groupedHolidays = Object.keys(grouped).map(k => ({ month: k, items: grouped[k] }));
  }

  addHoliday() {
    if (!this.form.date || !this.form.name) return;
    this.employeeService.addHoliday(this.form).subscribe({
      next: (res) => {
        this.holidays.push(res);
        this.holidays.sort((a, b) => a.date.localeCompare(b.date));
        this.groupHolidays();
        this.form = { date: '', name: '', type: 'National' };
        this.showAdd = false;
        this.snackBar.open('Holiday added successfully', 'Close', { duration: 3000 });
        this.cdr.detectChanges();
      },
      error: (err) => {
        const msg = err.error?.message || 'Failed to add holiday';
        this.snackBar.open(msg, 'Close', { duration: 3000 });
        this.cdr.detectChanges();
      }
    });
  }

  deleteHoliday(date: string) {
    this.employeeService.deleteHoliday(date).subscribe({
      next: () => {
        this.holidays = this.holidays.filter(h => h.date !== date);
        this.groupHolidays();
        this.snackBar.open('Holiday deleted successfully', 'Close', { duration: 3000 });
        this.cdr.detectChanges();
      },
      error: (err) => {
        const msg = err.error?.message || 'Failed to delete holiday';
        this.snackBar.open(msg, 'Close', { duration: 3000 });
        this.cdr.detectChanges();
      }
    });
  }

  getTypeColor(type: string) {
    switch (type) {
      case 'National': return { bg: '#E0E7FF', color: '#4338CA' };
      case 'Regional': return { bg: '#FEF3C7', color: '#92400E' };
      case 'Company': return { bg: '#DCFCE7', color: '#166534' };
      default: return { bg: '#F3F4F6', color: '#374151' };
    }
  }
}