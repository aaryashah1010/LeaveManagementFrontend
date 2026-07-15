import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

interface Log {
  id: string;
  type: 'login' | 'approval' | 'edit' | 'role' | 'admin';
  user: string;
  action: string;
  timestamp: string;
  ip: string;
}

@Component({
  selector: 'app-hr-audit-logs',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './audit-logs.html',
  styleUrls: ['./audit-logs.scss']
})
export class AuditLogsComponent {
  logs: Log[] = [
    { id: "L001", type: "approval", user: "Priya Mehta", action: "Approved leave LR001 for Arjun Sharma (Casual Leave, Jun 20–21)", timestamp: "2024-08-10 09:23:14", ip: "192.168.1.42" },
    { id: "L002", type: "login", user: "Arjun Sharma", action: "Logged in successfully", timestamp: "2024-08-10 09:01:05", ip: "10.0.0.55" },
    { id: "L003", type: "edit", user: "Arjun Sharma", action: "Edited leave request LR003 — updated dates", timestamp: "2024-08-09 17:44:31", ip: "10.0.0.55" },
    { id: "L004", type: "admin", user: "Rohan Kapoor", action: "Updated Sick Leave policy — annual quota changed from 8 to 10", timestamp: "2024-08-09 11:12:00", ip: "192.168.1.10" },
    { id: "L005", type: "role", user: "Rohan Kapoor", action: "Changed Sneha Patel's role from Employee to Senior Engineer", timestamp: "2024-08-08 14:30:22", ip: "192.168.1.10" },
    { id: "L006", type: "approval", user: "Priya Mehta", action: "Rejected leave LR007 — team conflict", timestamp: "2024-08-07 16:05:43", ip: "192.168.1.42" },
    { id: "L007", type: "login", user: "Priya Mehta", action: "Logged in successfully", timestamp: "2024-08-07 08:58:12", ip: "192.168.1.42" },
    { id: "L008", type: "admin", user: "Rohan Kapoor", action: "Added holiday — Independence Day (Aug 15)", timestamp: "2024-08-01 10:00:00", ip: "192.168.1.10" },
  ];

  typeConfig: Record<string, any> = {
    login: { icon: 'login', color: "#2851D8", bg: "#EEF2FF", label: "Login" },
    approval: { icon: 'check_circle', color: "#16A34A", bg: "#DCFCE7", label: "Approval" },
    edit: { icon: 'edit', color: "#D97706", bg: "#FEF9C3", label: "Edit" },
    role: { icon: 'person', color: "#8B5CF6", bg: "#F3F0FF", label: "Role Change" },
    admin: { icon: 'shield', color: "#DC2626", bg: "#FEF2F2", label: "Admin Action" },
  };

  getConfig(type: string) {
    return this.typeConfig[type] || this.typeConfig['login'];
  }
}
