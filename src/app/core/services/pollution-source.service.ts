import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class PollutionSourceService {
  private apiUrl = `${environment.apiUrl}/api/pollution-sources`;

  constructor(private http: HttpClient) {}

  getAllSources(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/all`);
  }

  createSource(payload: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/create`, payload);
  }

  updateSource(sourceId: number, payload: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/update/${sourceId}`, payload);
  }

  deleteSource(sourceId: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${sourceId}`);
  }
}
