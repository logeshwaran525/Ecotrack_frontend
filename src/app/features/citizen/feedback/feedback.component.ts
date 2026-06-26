import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { environment } from '../../../../environments/environment';
import { AuthService } from '../../../core/auth/auth.service';

@Component({
  selector: 'app-feedback',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './feedback.component.html',
  styleUrls: ['./feedback.component.css']
})
export class FeedbackComponent implements OnInit {
  feedbacks: any[] = [];
  projects: any[] = [];
  feedbackForm: FormGroup;
  loading = true;
  submitting = false;
  successMessage = '';
  errorMessage = '';

  constructor(
    private http: HttpClient,
    private fb: FormBuilder,
    private authService: AuthService
  ) {
    this.feedbackForm = this.fb.group({
      projectId: [null, Validators.required],
      comments: ['', [Validators.required, Validators.minLength(5)]]
    });
  }

  ngOnInit() {
    this.loadProjects();
    this.loadFeedbacks();
  }

  loadProjects() {
    this.http.get<any[]>(`${environment.apiUrl}/api/projects`).subscribe({
      next: (data) => (this.projects = data || []),
      error: () => (this.projects = [])
    });
  }

  loadFeedbacks() {
    this.loading = true;
    this.http.get<any[]>(`${environment.apiUrl}/api/feedback/all`).subscribe({
      next: (data) => {
        this.feedbacks = (data || []).sort((a: any, b: any) =>
          new Date(b.date).getTime() - new Date(a.date).getTime()
        );
        this.loading = false;
      },
      error: () => {
        this.feedbacks = [];
        this.loading = false;
      }
    });
  }

  getProjectName(projectId: number): string {
    const project = this.projects.find((p) => p.projectId === projectId);
    return project ? project.title : 'General Feedback';
  }

  submitFeedback() {
    if (this.feedbackForm.invalid) return;

    this.submitting = true;
    this.successMessage = '';
    this.errorMessage = '';

    const user = this.authService.currentUserValue;
    const payload = {
      projectId: this.feedbackForm.value.projectId,
      comments: this.feedbackForm.value.comments,
      citizenId: user?.userId ?? null
    };

    this.http.post<any>(`${environment.apiUrl}/api/feedback/add`, payload).subscribe({
      next: () => {
        this.successMessage = 'Thank you. Your feedback has been submitted.';
        this.feedbackForm.reset({ projectId: null, comments: '' });
        this.loadFeedbacks();
        this.submitting = false;
        setTimeout(() => (this.successMessage = ''), 4000);
      },
      error: (err) => {
        this.errorMessage =
          err.error?.message || 'Failed to submit feedback. Please try again.';
        this.submitting = false;
        setTimeout(() => (this.errorMessage = ''), 5000);
      }
    });
  }
}
