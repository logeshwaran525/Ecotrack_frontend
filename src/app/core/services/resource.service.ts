import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ResourceService {
  private apiUrl = `${environment.apiUrl}/api/resources`;

  constructor(private http: HttpClient) {}

  getAllResources(): Observable<any[]> {
    return this.http.get<any[]>(this.apiUrl);
  }

  createResource(payload: any): Observable<any> {
    return this.http.post(this.apiUrl, payload);
  }

  updateResource(resourceId: number, payload: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/${resourceId}`, payload);
  }

  deleteResource(resourceId: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${resourceId}`);
  }
}
