import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { Observable, Subject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class LeaveService {

  private apiUrl = `${environment.apiUrl}/leaves`;

  // ---------------- Dashboard Refresh ----------------
  private refreshDashboardSource = new Subject<void>();

  refreshDashboard$ = this.refreshDashboardSource.asObservable();

  notifyDashboardRefresh() {
    this.refreshDashboardSource.next();
  }
  // ---------------------------------------------------

  constructor(private http: HttpClient) {}

  // Fetches pending approvals while securely passing the JWT token
  getPendingApprovals(): Observable<any[]> {
    const token = localStorage.getItem('token');
    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);

    return this.http.get<any[]>(`${this.apiUrl}/pending`, { headers });
  }

  updateLeaveStatus(id: string, status: 'Approved' | 'Rejected', comment?: string): Observable<any> {
    const token = localStorage.getItem('token');
    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);

    return this.http.put(`${this.apiUrl}/${id}/status`, { status, comment }, { headers });
  }

  getMyLeaves(): Observable<any[]> {
    const token = localStorage.getItem('token');
    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);

    return this.http.get<any[]>(`${this.apiUrl}/my-leaves`, { headers });
  }

  cancelLeave(id: number): Observable<any> {
    const token = localStorage.getItem('token');
    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);

    return this.http.delete(`${this.apiUrl}/${id}`, { headers });
  }

  getTeamLeaves(): Observable<any[]> {
    const token = localStorage.getItem('token');
    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);

    return this.http.get<any[]>(`${this.apiUrl}/team`, { headers });
  }

  getReports(): Observable<any> {
    const token = localStorage.getItem('token');
    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);

    return this.http.get<any>(`${this.apiUrl}/reports`, { headers });
  }


  // Fetches live statistics for the Manager Dashboard top cards
  getManagerStats(): Observable<any> {
    const token = localStorage.getItem('token');
    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);

    return this.http.get<any>(`${this.apiUrl}/manager-stats`, { headers });
  }
}