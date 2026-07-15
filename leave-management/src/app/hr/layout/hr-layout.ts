import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'app-hr-layout',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './hr-layout.html',
  styleUrls: ['./hr-layout.scss']
})
export class HrLayoutComponent implements OnInit {
  isSidebarCollapsed = false;
  currentDate: Date = new Date();
  
  userName: string = 'HR'; 
  fullName: string = 'HR Admin';
  empId: string = 'HR-001';
  initials: string = 'HA';
  
  pageTitle: string = 'Dashboard';

  constructor(private router: Router) {
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe((event: any) => {
      this.updatePageTitle(event.urlAfterRedirects);
    });
  }

  ngOnInit() {
    this.updatePageTitle(this.router.url);
    
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      const userObj = JSON.parse(storedUser);
      this.fullName = userObj.name || 'HR Admin';
      this.userName = this.fullName.split(' ')[0];
      this.empId = userObj.employee_code || 'HR-001';
      
      const nameParts = this.fullName.split(' ');
      this.initials = nameParts.length > 1 
        ? nameParts[0].charAt(0) + nameParts[nameParts.length - 1].charAt(0) 
        : nameParts[0].charAt(0);
    }
  }

  updatePageTitle(url: string) {
    if (url.includes('/hr/dashboard')) this.pageTitle = 'Dashboard';
    else if (url.includes('/hr/employee-management')) this.pageTitle = 'Employee Management';
    else if (url.includes('/hr/leave-policies')) this.pageTitle = 'Leave Policies';
    else if (url.includes('/hr/reports')) this.pageTitle = 'Reports & Analytics';
    else if (url.includes('/hr/holidays')) this.pageTitle = 'Holiday Calendar';
    else if (url.includes('/hr/settings')) this.pageTitle = 'Settings';
    else if (url.includes('/hr/audit-logs')) this.pageTitle = 'Audit Logs';
    else this.pageTitle = 'HR Portal';
  }

  toggleSidebar() {
    this.isSidebarCollapsed = !this.isSidebarCollapsed;
  }

  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    this.router.navigate(['/login']);
  }
}
