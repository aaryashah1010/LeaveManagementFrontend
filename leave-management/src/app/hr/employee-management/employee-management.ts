import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { EmployeeService } from '../../services/employee';
import { EmployeeFormDialogComponent } from '../employee-form-dialog/employee-form-dialog';
import { ConfirmDialogComponent } from '../confirm-dialog/confirm-dialog';

@Component({
  selector: 'app-employee-management',
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatIconModule, MatSnackBarModule, FormsModule, RouterModule],
  templateUrl: './employee-management.html',
  styleUrls: ['./employee-management.scss']
})
export class EmployeeManagementComponent implements OnInit {
  employees: any[] = [];
  filteredEmployees: any[] = [];

  isLoading: boolean = true;
  error: string | null = null;

  searchQuery: string = '';
  deptFilter: string = 'All';
  sortColumn: string = 'name'; // 'name' | 'joiningDate'
  sortDirection: 'asc' | 'desc' = 'asc';

  departments = ['Engineering', 'Design', 'Marketing', 'Sales', 'HR', 'Finance', 'Operations', 'Product'];

  constructor(
    private router: Router,
    private employeeService: EmployeeService,
    private dialog: MatDialog,
    private snackBar: MatSnackBar,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit(): void {
    this.loadEmployees();
  }

  loadEmployees(): void {
    this.isLoading = true;
    this.error = null;
    this.employeeService.getEmployees().subscribe({
      next: (data: any[]) => {
        this.employees = data || []; // Safety fallback
        this.applyFiltersAndSort();
        this.isLoading = false;
        this.cdr.detectChanges(); // Force UI update
      },
      error: (err: any) => {
        console.error('Error fetching employees:', err);
        this.error = 'Failed to load employees. Please try again.';
        this.isLoading = false;
        this.cdr.detectChanges(); // Force UI update on error too
      }
    });
  }

  applyFiltersAndSort(): void {
    let result = [...this.employees];

    // Filter by Dept
    if (this.deptFilter !== 'All') {
      result = result.filter(e => e.department === this.deptFilter);
    }

    // Filter by Search (Name or ID)
    if (this.searchQuery.trim()) {
      const q = this.searchQuery.toLowerCase().trim();
      result = result.filter(e =>
        (e.name && e.name.toLowerCase().includes(q)) ||
        (e.employee_code && e.employee_code.toLowerCase().includes(q))
      );
    }

    // Sort
    result.sort((a, b) => {
      let valA, valB;
      if (this.sortColumn === 'name') {
        valA = (a.name || '').toLowerCase();
        valB = (b.name || '').toLowerCase();
      } else {
        valA = new Date(a.joining_date).getTime() || 0;
        valB = new Date(b.joining_date).getTime() || 0;
      }

      if (valA < valB) return this.sortDirection === 'asc' ? -1 : 1;
      if (valA > valB) return this.sortDirection === 'asc' ? 1 : -1;
      return 0;
    });

    this.filteredEmployees = result;
  }

  onSearchChange(): void {
    this.applyFiltersAndSort();
  }

  onDeptFilterChange(): void {
    this.applyFiltersAndSort();
  }

  toggleSort(column: string): void {
    if (this.sortColumn === column) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortColumn = column;
      this.sortDirection = 'asc';
    }
    this.applyFiltersAndSort();
  }

  openAddEmployee(): void {
    const dialogRef = this.dialog.open(EmployeeFormDialogComponent, {
      width: '600px',
      data: {} // Empty for add
    });

    dialogRef.afterClosed().subscribe((result: any) => {
      if (result) {
        this.employeeService.addEmployee(result).subscribe({
          next: (res: any) => {
            this.snackBar.open('Employee added successfully', 'Close', { duration: 3000 });
            this.loadEmployees();
          },
          error: (err: any) => {
            console.error('Error adding employee:', err);
            this.snackBar.open(err.error?.message || 'Failed to add employee', 'Close', { duration: 3000 });
          }
        });
      }
    });
  }

  openEditEmployee(employee: any): void {
    const dialogRef = this.dialog.open(EmployeeFormDialogComponent, {
      width: '600px',
      data: { employee }
    });

    dialogRef.afterClosed().subscribe((result: any) => {
      if (result) {
        this.employeeService.updateEmployee(employee.id, result).subscribe({
          next: (res: any) => {
            this.snackBar.open('Employee updated successfully', 'Close', { duration: 3000 });
            this.loadEmployees();
          },
          error: (err: any) => {
            console.error('Error updating employee:', err);
            this.snackBar.open(err.error?.message || 'Failed to update employee', 'Close', { duration: 3000 });
          }
        });
      }
    });
  }

  deleteEmployee(employee: any): void {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '400px',
      data: {
        title: 'Delete Employee',
        message: `Are you sure you want to delete ${employee.name} (${employee.employee_code})? This action cannot be undone.`
      }
    });

    dialogRef.afterClosed().subscribe((confirmed: boolean) => {
      if (confirmed) {
        this.employeeService.deleteEmployee(employee.id).subscribe({
          next: () => {
            this.snackBar.open('Employee deleted successfully', 'Close', { duration: 3000 });
            this.loadEmployees();
          },
          error: (err: any) => {
            console.error('Error deleting employee:', err);
            this.snackBar.open('Failed to delete employee', 'Close', { duration: 3000 });
          }
        });
      }
    });
  }

  getInitials(name: string): string {
    if (!name) return 'U';
    return name.charAt(0).toUpperCase();
  }
}
