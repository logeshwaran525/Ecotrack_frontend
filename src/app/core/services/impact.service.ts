import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ImpactService {
  private apiUrl = `${environment.apiUrl}/api/impacts`;

  constructor(private http: HttpClient) {}

  getGlobalTotals(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/totals`);
  }

  getProjectWiseImpacts(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/project-wise`);
  }

  getProjectImpacts(projectId: number): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/project/${projectId}`);
  }

  createImpact(payload: any): Observable<any> {
    return this.http.post(this.apiUrl, payload, { responseType: 'text' });
  }

  updateImpact(impactId: number, payload: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/${impactId}`, payload, { responseType: 'text' });
  }

  deleteImpact(impactId: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${impactId}`, { responseType: 'text' });
  }
}
