import { Component, OnInit, ChangeDetectorRef, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { LeaveService } from '../../services/leave';

interface Holiday {
  date: string; // YYYY-MM-DD
  name: string;
  type: 'National' | 'Regional' | 'Company';
}

@Component({
  selector: 'app-employee-calendar',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, MatIconModule],
  templateUrl: './employee-calendar.html',
  styleUrls: ['./employee-calendar.scss']
})
export class EmployeeCalendarComponent implements OnInit {
  today = new Date();
  currentMonth = this.today.getMonth();
  currentYear = this.today.getFullYear();

  months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];
  daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  // Static list of holidays matching mockData.ts
  holidays: Holiday[] = [
    { date: '2026-01-26', name: 'Republic Day', type: 'National' },
    { date: '2026-03-25', name: 'Holi', type: 'National' },
    { date: '2026-04-14', name: 'Dr. Ambedkar Jayanti', type: 'National' },
    { date: '2026-05-01', name: 'Labour Day', type: 'National' },
    { date: '2026-07-19', name: 'Company Foundation Day', type: 'Company' },
    { date: '2026-08-15', name: 'Independence Day', type: 'National' },
    { date: '2026-10-02', name: 'Gandhi Jayanti', type: 'National' },
    { date: '2026-10-24', name: 'Dussehra', type: 'National' },
    { date: '2026-11-01', name: 'Diwali', type: 'National' },
    { date: '2026-12-25', name: 'Christmas', type: 'National' }
  ];

  myApprovedLeaves: any[] = [];
  cells: (number | null)[] = [];
  monthHolidays: Holiday[] = [];
  myCurrentMonthApprovedLeaves: any[] = [];
  isLoading = true;

  constructor(
    private leaveService: LeaveService,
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
        // Only keep approved leaves
        this.myApprovedLeaves = data.filter(r => r.status === 'Approved');
        this.generateCalendar();
        this.isLoading = false;
        this.cdr.markForCheck();
      },
      error: (err) => {
        console.error('Error fetching leaves for calendar:', err);
        this.generateCalendar();
        this.isLoading = false;
        this.cdr.markForCheck();
      }
    });
  }

  prevMonth(): void {
    if (this.currentMonth === 0) {
      this.currentMonth = 11;
      this.currentYear--;
    } else {
      this.currentMonth--;
    }
    this.generateCalendar();
  }

  nextMonth(): void {
    if (this.currentMonth === 11) {
      this.currentMonth = 0;
      this.currentYear++;
    } else {
      this.currentMonth++;
    }
    this.generateCalendar();
  }

  generateCalendar(): void {
    const firstDayIndex = new Date(this.currentYear, this.currentMonth, 1).getDay();
    const daysInMonth = new Date(this.currentYear, this.currentMonth + 1, 0).getDate();

    const tempCells: (number | null)[] = [];
    // Pad empty cells before the start of the month
    for (let i = 0; i < firstDayIndex; i++) {
      tempCells.push(null);
    }
    // Add day numbers
    for (let i = 1; i <= daysInMonth; i++) {
      tempCells.push(i);
    }
    this.cells = tempCells;

    // Filter holidays for the current month/year
    this.monthHolidays = this.holidays.filter(h => {
      const d = new Date(h.date);
      return d.getMonth() === this.currentMonth && d.getFullYear() === this.currentYear;
    });

    // Filter leaves for this month
    this.myCurrentMonthApprovedLeaves = this.myApprovedLeaves.filter(leave => {
      const start = new Date(leave.startDate);
      const end = new Date(leave.endDate);
      const startLimit = new Date(this.currentYear, this.currentMonth, 1);
      const endLimit = new Date(this.currentYear, this.currentMonth + 1, 0);
      return (start <= endLimit && end >= startLimit);
    });

    this.cdr.markForCheck();
  }

  isToday(day: number | null): boolean {
    if (!day) return false;
    return (
      this.today.getDate() === day &&
      this.today.getMonth() === this.currentMonth &&
      this.today.getFullYear() === this.currentYear
    );
  }

  isWeekend(day: number | null): boolean {
    if (!day) return false;
    const dow = new Date(this.currentYear, this.currentMonth, day).getDay();
    return dow === 0 || dow === 6; // Sun or Sat
  }

  getHoliday(day: number | null): Holiday | undefined {
    if (!day) return undefined;
    const dateStr = `${this.currentYear}-${String(this.currentMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    return this.holidays.find(h => h.date === dateStr);
  }

  isLeaveDay(day: number | null): boolean {
    if (!day) return false;
    const d = new Date(this.currentYear, this.currentMonth, day);
    d.setHours(0, 0, 0, 0);

    return this.myApprovedLeaves.some(r => {
      const start = new Date(r.startDate);
      const end = new Date(r.endDate);
      start.setHours(0, 0, 0, 0);
      end.setHours(0, 0, 0, 0);
      return d >= start && d <= end;
    });
  }

  getCellStyle(day: number | null): { [key: string]: string } {
    if (!day) return {};
    
    if (this.isToday(day)) {
      return { background: '#3B82F6', color: 'white', fontWeight: 'bold' };
    }
    
    if (this.isLeaveDay(day)) {
      return { background: '#DCFCE7', color: '#166534' };
    }

    const holiday = this.getHoliday(day);
    if (holiday) {
      return { background: '#EEF2FF', color: '#3B82F6' };
    }

    if (this.isWeekend(day)) {
      return { color: '#94A3B8' };
    }

    return {};
  }
}
