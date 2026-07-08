import { Component, OnInit, ChangeDetectorRef, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { NotificationService, Notification } from '../../services/notification.service';

@Component({
  selector: 'app-employee-notifications',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, MatIconModule],
  templateUrl: './employee-notifications.html',
  styleUrls: ['./employee-notifications.scss']
})
export class EmployeeNotificationsComponent implements OnInit {
  notifications: Notification[] = [];
  unreadCount = 0;

  constructor(
    private notificationService: NotificationService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.notificationService.notifications$.subscribe({
      next: (notifs) => {
        this.notifications = notifs;
        this.unreadCount = this.notificationService.getUnreadCount();
        this.cdr.markForCheck();
      }
    });
  }

  markAllRead(): void {
    this.notificationService.markAllAsRead();
  }

  markOneRead(id: string): void {
    this.notificationService.markAsRead(id);
  }

  getIconName(type: string): string {
    switch (type) {
      case 'success': return 'check_circle';
      case 'warning': return 'warning';
      case 'error': return 'cancel';
      default: return 'info';
    }
  }

  getIconClass(type: string): string {
    return `notif-icon-box bg-${type} text-${type}`;
  }
}
