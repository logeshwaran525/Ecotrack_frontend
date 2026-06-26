import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ComplianceService {
  private apiUrl = `${environment.apiUrl}/api/compliance`;

  constructor(private http: HttpClient) {}

  getAllComplianceRecords(): Observable<any[]> {
    return this.http.get<any[]>(this.apiUrl);
  }

  createComplianceRecord(payload: any): Observable<any> {
    return this.http.post(this.apiUrl, payload);
  }
}
