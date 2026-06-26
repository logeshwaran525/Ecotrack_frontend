import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../../core/auth/auth.service';
import { environment } from '../../../../environments/environment';

@Component({
  selector: 'app-my-issues',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './my-issues.component.html',
  styleUrls: ['./my-issues.component.css']
})
export class MyIssuesComponent implements OnInit {
  issues: any[] = [];
  loading = true;
  error = '';
  filterStatus = '';

  constructor(private http: HttpClient, private authService: AuthService) {}

  ngOnInit() {
    this.loadIssues();
  }

  loadIssues() {
    const user = this.authService.currentUserValue;
    if (!user) return;
    this.loading = true;
    this.http.get<any[]>(`${environment.apiUrl}/api/issues/citizen/${user.userId}`).subscribe({
      next: (data) => {
        this.issues = data;
        this.loading = false;
      },
      error: (err) => {
        this.error = 'Failed to load your reports.';
        this.loading = false;
        console.error(err);
      }
    });
  }

  get filteredIssues() {
    if (!this.filterStatus) return this.issues;
    return this.issues.filter(i => i.status === this.filterStatus);
  }

  setFilter(status: string) {
    this.filterStatus = status;
  }

  getStatusClass(status: string): string {
    switch (status) {
      case 'PENDING': return 'badge-warning';
      case 'VERIFIED': return 'badge-success';
      case 'REJECTED': return 'badge-danger';
      default: return 'badge-secondary';
    }
  }

  getTypeIcon(type: string): string {
    switch (type) {
      case 'POLLUTION': return 'PL';
      case 'WASTE': return 'WA';
      case 'DEFORESTATION': return 'DF';
      default: return 'OT';
    }
  }
}
