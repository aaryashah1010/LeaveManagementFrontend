import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

export interface LeavePolicy {
  id: string;
  type: string;
  annualQuota: number;
  carryForward: number;
  maxConsecutive: number;
  noticeRequired: number;
  paid: boolean;
  requiresDocument: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class LeavePolicyService {
  private apiUrl = `${environment.apiUrl}/leave-policies`;

  constructor(private http: HttpClient) {}

  getLeavePolicies(): Observable<LeavePolicy[]> {
    const token = localStorage.getItem('token');
    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);
    return this.http.get<LeavePolicy[]>(this.apiUrl, { headers });
  }

  addLeavePolicy(data: Partial<LeavePolicy>): Observable<LeavePolicy> {
    const token = localStorage.getItem('token');
    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);
    return this.http.post<any>(this.apiUrl, data, { headers }).pipe(map(res => res.data));
  }

  updateLeavePolicy(id: string, data: Partial<LeavePolicy>): Observable<LeavePolicy> {
    const token = localStorage.getItem('token');
    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);
    return this.http.put<any>(`${this.apiUrl}/${id}`, data, { headers }).pipe(map(res => res.policy)); // Existing backend returns res.policy
  }

  deleteLeavePolicy(id: string): Observable<any> {
    const token = localStorage.getItem('token');
    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);
    return this.http.delete<any>(`${this.apiUrl}/${id}`, { headers });
  }
}
