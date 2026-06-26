import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class AuditService {
  private apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  getSummary(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/api/audit/summary`);
  }

  getRecentAudits(limit: number = 20): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/api/audit/recent?limit=${limit}`);
  }

  getAllAudits(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/api/audits`);
  }

  createAudit(payload: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/api/audits`, payload);
  }
}
