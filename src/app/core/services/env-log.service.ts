import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class EnvLogService {
  private apiUrl = `${environment.apiUrl}/api/v1/logs`;

  constructor(private http: HttpClient) {}

  getLogs(status?: string): Observable<any[]> {
    const url = status ? `${this.apiUrl}/view?status=${status}` : `${this.apiUrl}/view`;
    return this.http.get<any[]>(url);
  }

  createLog(payload: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/create`, payload);
  }

  updateLog(logId: number, payload: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/update/${logId}`, payload);
  }

  deleteLog(logId: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/delete/${logId}`, { responseType: 'text' });
  }
}
