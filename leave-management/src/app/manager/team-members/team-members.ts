import { Component, OnInit, ChangeDetectorRef, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { EmployeeService } from '../../services/employee';

@Component({
  selector: 'app-team-members',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, FormsModule, MatIconModule, MatSnackBarModule],
  templateUrl: './team-members.html',
  styleUrls: ['./team-members.scss']
})
export class TeamMembersComponent implements OnInit {

  allMembers: any[] = [];
  filteredMembers: any[] = [];
  
  isLoading: boolean = true;
  searchTerm: string = '';
  departmentFilter: string = '';
  sortBy: string = 'name';

  constructor(
    private employeeService: EmployeeService,
    private snackBar: MatSnackBar,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadTeamMembers();
  }

  loadTeamMembers(): void {
    this.isLoading = true;
    this.employeeService.getTeamMembers().subscribe({
      next: (data: any) => {
        this.allMembers = data.map((member: any) => {
           // calculate initials
           const nameParts = member.name ? member.name.split(' ') : ['?'];
           const initials = nameParts.length > 1 
              ? nameParts[0][0] + nameParts[nameParts.length - 1][0] 
              : nameParts[0][0];
           
           return {
             ...member,
             initials: initials.toUpperCase()
           };
        });
        this.applyFilters();
        this.isLoading = false;
        this.cdr.markForCheck();
      },
      error: (err: any) => {
        console.error('Error loading team members:', err);
        this.snackBar.open('Failed to load team members.', 'Close', { duration: 3000 });
        this.isLoading = false;
        this.cdr.markForCheck();
      }
    });
  }

  applyFilters(): void {
    let result = [...this.allMembers];

    // Search filter
    if (this.searchTerm) {
      const term = this.searchTerm.toLowerCase();
      result = result.filter(m => 
        m.name?.toLowerCase().includes(term) || 
        m.employeeCode?.toLowerCase().includes(term)
      );
    }

    // Department filter
    if (this.departmentFilter) {
      result = result.filter(m => m.department === this.departmentFilter);
    }

    // Sort
    result.sort((a, b) => {
      if (this.sortBy === 'name') {
        return (a.name || '').localeCompare(b.name || '');
      } else if (this.sortBy === 'code') {
        return (a.employeeCode || '').localeCompare(b.employeeCode || '');
      }
      return 0;
    });

    this.filteredMembers = result;
  }
}
