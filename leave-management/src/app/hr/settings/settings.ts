import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

interface Setting {
  label: string;
  desc: string;
  value: boolean;
}

@Component({
  selector: 'app-hr-settings',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './settings.html',
  styleUrls: ['./settings.scss']
})
export class SettingsComponent {
  notifications: Setting[] = [
    { label: "Email on leave submission", desc: "Send email to manager when employee submits leave", value: true },
    { label: "Email on approval/rejection", desc: "Notify employee via email when request is processed", value: true },
    { label: "Low balance alerts", desc: "Alert employees when leave balance drops below 2 days", value: true },
    { label: "Upcoming holiday digest", desc: "Weekly digest of upcoming holidays to all employees", value: false },
  ];

  orgSettings = [
    { label: "Company Name", value: "AcmeCorp Technologies Pvt. Ltd." },
    { label: "Time Zone", value: "Asia/Kolkata (IST, UTC+5:30)" },
    { label: "Financial Year Start", value: "April 1" },
    { label: "Leave Year Start", value: "January 1" },
    { label: "Working Days", value: "Monday – Friday" },
  ];

  saved = false;

  toggleNotification(index: number) {
    this.notifications[index].value = !this.notifications[index].value;
  }

  save() {
    this.saved = true;
    setTimeout(() => {
      this.saved = false;
    }, 2000);
  }
}
