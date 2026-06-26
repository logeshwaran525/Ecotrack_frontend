import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../../core/auth/auth.service';
import { environment } from '../../../../environments/environment';
import { IssueService } from '../../../core/services/issue.service';
import { FeedbackService } from '../../../core/services/feedback.service';
import { ProjectService } from '../../../core/services/project.service';

@Component({
  selector: 'app-citizen-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './citizen-dashboard.component.html',
  styleUrls: ['./citizen-dashboard.component.css']
})
export class CitizenDashboardComponent implements OnInit {
  userName = '';
  stats = { total: 0, verified: 0, pending: 0, rejected: 0 };
  recentIssues: any[] = [];
  recentFeedbacks: any[] = [];
  projects: any[] = [];
  loading = true;

  constructor(
    private auth: AuthService,
    private issueService: IssueService,
    private feedbackService: FeedbackService,
    private projectService: ProjectService
  ) {}

  ngOnInit() {
    const user = this.auth.currentUserValue;
    if (user) {
      this.userName = user.email?.split('@')[0] || 'Citizen';
      this.loadStats(user.userId);
      this.loadRecentIssues(user.userId);
      this.loadRecentFeedbacks();
    }
    this.loadProjects();
  }

  loadStats(citizenId: number) {
    this.issueService.getCitizenDashboard(citizenId).subscribe({
      next: (data) => {
        this.stats = {
          total: data['totalIssues'] || 0,
          pending: data['pending'] || 0,
          verified: data['verified'] || 0,
          rejected: data['rejected'] || 0
        };
      },
      error: () => {}
    });
  }

  loadRecentIssues(citizenId: number) {
    this.issueService.getCitizenIssues(citizenId).subscribe({
      next: (data) => {
        this.recentIssues = (data || [])
          .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
          .slice(0, 5);
        this.loading = false;
      },
      error: () => { this.loading = false; }
    });
  }

  loadRecentFeedbacks() {
    this.feedbackService.getAllFeedbacks().subscribe({
      next: (data) => {
        this.recentFeedbacks = (data || [])
          .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
          .slice(0, 3);
      },
      error: () => {}
    });
  }

  loadProjects() {
    this.projectService.getAllProjects().subscribe({
      next: (data) => this.projects = (data || []).slice(0, 4),
      error: () => {}
    });
  }

  getProjectName(projectId: number): string {
    const p = this.projects.find(x => x.projectId === projectId);
    return p ? p.title : 'Project';
  }

  getStatusClass(status: string): string {
    const map: Record<string, string> = {
      PENDING: 'status-pending',
      VERIFIED: 'status-verified',
      REJECTED: 'status-rejected'
    };
    return map[status?.toUpperCase()] || 'status-pending';
  }

  getTypeIcon(type: string): string {
    const icons: Record<string, string> = {
      POLLUTION: 'PL',
      WASTE: 'WA',
      DEFORESTATION: 'DF',
      OTHER: 'OT'
    };
    return icons[type?.toUpperCase()] || 'RP';
  }
}
