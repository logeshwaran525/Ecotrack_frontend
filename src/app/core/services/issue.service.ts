import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class IssueService {
  private apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  getSummary(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/api/officer/issues/summary`);
  }

  getIssues(status?: string): Observable<any[]> {
    const url = status 
      ? `${this.apiUrl}/api/officer/issues?status=${status}` 
      : `${this.apiUrl}/api/officer/issues`;
    return this.http.get<any[]>(url);
  }

  updateIssueStatus(issueId: number, status: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/api/issues/${issueId}/status?status=${status}`, {});
  }

  validateIssue(issueId: number): Observable<any> {
    return this.http.post(`${this.apiUrl}/api/officer/validate/${issueId}`, {});
  }

  getCitizenDashboard(citizenId: number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/api/issues/dashboard/${citizenId}`);
  }

  getCitizenIssues(citizenId: number): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/api/issues/citizen/${citizenId}`);
  }
}
