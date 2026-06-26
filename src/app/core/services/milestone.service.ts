import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class MilestoneService {
  private apiUrl = `${environment.apiUrl}/api/milestones`;

  constructor(private http: HttpClient) {}

  getAllMilestones(): Observable<any[]> {
    return this.http.get<any[]>(this.apiUrl);
  }

  getProjectMilestones(projectId: number): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/project/${projectId}`);
  }

  createMilestone(payload: any): Observable<any> {
    return this.http.post(this.apiUrl, payload, { responseType: 'text' });
  }

  updateMilestone(milestoneId: number, payload: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/${milestoneId}`, payload, { responseType: 'text' });
  }

  deleteMilestone(milestoneId: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${milestoneId}`, { responseType: 'text' });
  }
}
