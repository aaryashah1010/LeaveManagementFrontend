import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

export interface Notification {
  id: string;
  title: string;
  message: string;
  time: string;
  read: boolean;
  type: 'info' | 'success' | 'warning' | 'error';
}

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  private notificationsSubject = new BehaviorSubject<Notification[]>([]);
  notifications$: Observable<Notification[]> = this.notificationsSubject.asObservable();

  constructor() {
    this.loadNotifications();
  }

  private loadNotifications() {
    const stored = localStorage.getItem('notifications');
    if (stored) {
      this.notificationsSubject.next(JSON.parse(stored));
    } else {
      // Seed default mock notifications matching mockData.ts
      const defaults: Notification[] = [
        {
          id: 'N001',
          title: 'Leave Approved',
          message: 'Your Casual Leave request has been approved by Priya Mehta.',
          time: '2 hours ago',
          read: false,
          type: 'success'
        },
        {
          id: 'N002',
          title: 'Leave Request Submitted',
          message: 'Your Earned Leave request has been submitted for approval.',
          time: '3 days ago',
          read: false,
          type: 'info'
        },
        {
          id: 'N003',
          title: 'Upcoming Holiday',
          message: 'Independence Day is a public holiday. Plan your tasks accordingly.',
          time: '1 week ago',
          read: true,
          type: 'info'
        },
        {
          id: 'N004',
          title: 'Low Leave Balance',
          message: 'Your Sick Leave balance is running low (2 days remaining).',
          time: '2 weeks ago',
          read: true,
          type: 'warning'
        }
      ];
      localStorage.setItem('notifications', JSON.stringify(defaults));
      this.notificationsSubject.next(defaults);
    }
  }

  getNotifications(): Notification[] {
    return this.notificationsSubject.value;
  }

  addNotification(title: string, message: string, type: 'info' | 'success' | 'warning' | 'error' = 'info'): void {
    const current = this.notificationsSubject.value;
    const newNotif: Notification = {
      id: 'N_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9),
      title,
      message,
      time: 'Just now',
      read: false,
      type
    };
    const updated = [newNotif, ...current];
    localStorage.setItem('notifications', JSON.stringify(updated));
    this.notificationsSubject.next(updated);
  }

  markAllAsRead(): void {
    const updated = this.notificationsSubject.value.map(n => ({ ...n, read: true }));
    localStorage.setItem('notifications', JSON.stringify(updated));
    this.notificationsSubject.next(updated);
  }

  markAsRead(id: string): void {
    const updated = this.notificationsSubject.value.map(n => n.id === id ? { ...n, read: true } : n);
    localStorage.setItem('notifications', JSON.stringify(updated));
    this.notificationsSubject.next(updated);
  }

  getUnreadCount(): number {
    return this.notificationsSubject.value.filter(n => !n.read).length;
  }
}
