import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ProjectService {
  private apiUrl = `${environment.apiUrl}/api/projects`;

  constructor(private http: HttpClient) {}

  getAllProjects(): Observable<any[]> {
    return this.http.get<any[]>(this.apiUrl);
  }

  getDashboardKpis(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/dashboard/kpis`);
  }

  getProjectDashboard(projectId: number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/${projectId}/dashboard`);
  }

  createProject(payload: any): Observable<any> {
    return this.http.post(this.apiUrl, payload, { responseType: 'text' });
  }

  updateProject(projectId: number, payload: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/${projectId}`, payload, { responseType: 'text' });
  }

  deleteProject(projectId: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${projectId}`, { responseType: 'text' });
  }
}
