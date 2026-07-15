import { Routes } from '@angular/router';
import { LoginComponent } from './login/login';
import { EmployeeDashboardComponent } from './employee/employee-dashboard/employee-dashboard';
import { ForgotPasswordComponent } from './forgot-password/forgot-password';
import { ResetPasswordComponent } from './reset-password/reset-password';

import { ManagerDashboard } from './manager/manager-dashboard/manager-dashboard';
import { PendingApprovalsComponent } from './manager/pending-approvals/pending-approvals';

import { authGuard } from './auth.guard';
import { roleGuard } from './role.guard';

export const routes: Routes = [
    // Public routes
    { path: '', redirectTo: '/login', pathMatch: 'full' },
    { path: 'login', component: LoginComponent },
    { path: 'forgot-password', component: ForgotPasswordComponent },
    { path: 'reset-password', component: ResetPasswordComponent },
    
    // Employee routes — accessible by all authenticated users (Managers and HR are also employees)
    { path: 'dashboard', component: EmployeeDashboardComponent, canActivate: [authGuard, roleGuard], data: { roles: ['Employee', 'Manager', 'HR', 'Admin'] } },
    
    // Manager routes — accessible by Manager and Admin only
    { path: 'manager/pending-approvals', component: PendingApprovalsComponent, canActivate: [authGuard, roleGuard], data: { roles: ['Manager', 'Admin'] } },
    { path: 'manager-dashboard', component: ManagerDashboard, canActivate: [authGuard, roleGuard], data: { roles: ['Manager', 'Admin'] } },
    
    // HR routes — accessible by HR and Admin only
    {
      path: 'hr',
      loadComponent: () => import('./hr/layout/hr-layout').then(m => m.HrLayoutComponent),
      canActivate: [authGuard, roleGuard],
      data: { roles: ['HR', 'Admin'] },
      children: [
        { path: 'dashboard', loadComponent: () => import('./hr/hr-dashboard/hr-dashboard').then(m => m.HrDashboardComponent) },
        { path: 'employee-management', loadComponent: () => import('./hr/employee-management/employee-management').then(m => m.EmployeeManagementComponent) },
        { path: 'leave-policies', loadComponent: () => import('./hr/leave-policies/leave-policies').then(m => m.LeavePoliciesComponent) },
        { path: 'reports', loadComponent: () => import('./hr/hr-reports/hr-reports').then(m => m.HrReportsComponent) },
        { path: 'holidays', loadComponent: () => import('./hr/holidays/holidays').then(m => m.HolidaysComponent) },
        { path: 'settings', loadComponent: () => import('./hr/settings/settings').then(m => m.SettingsComponent) },
        { path: 'audit-logs', loadComponent: () => import('./hr/audit-logs/audit-logs').then(m => m.AuditLogsComponent) },
        { path: '', redirectTo: 'dashboard', pathMatch: 'full' }
      ]
    }
];