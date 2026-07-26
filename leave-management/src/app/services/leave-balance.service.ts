import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

export interface LeaveBalance {
  id: number;
  total_allowance: number;
  used_leaves: number;
  remaining_balance: number;
  policy_name: string;
}

@Injectable({
  providedIn: 'root'
})
export class LeaveBalanceService {
  private apiUrl = `${environment.apiUrl}/leave-balances`;

  constructor(private http: HttpClient) {}

  getMyBalances(): Observable<LeaveBalance[]> {
    const token = localStorage.getItem('token');
    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);
    return this.http.get<any>(`${this.apiUrl}/me`, { headers }).pipe(map(res => res.data));
  }
}
