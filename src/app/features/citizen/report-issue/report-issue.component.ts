import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { AuthService } from '../../../core/auth/auth.service';
import { environment } from '../../../../environments/environment';
import { EnvLogService } from '../../../core/services/env-log.service';

@Component({
  selector: 'app-report-issue',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './report-issue.component.html',
  styleUrls: ['./report-issue.component.css']
})
export class ReportIssueComponent implements OnInit {
  reportForm: FormGroup;
  loading = false;
  submitted = false;
  error = '';
  success = false;
  locations: string[] = [];

  constructor(
    private formBuilder: FormBuilder,
    private http: HttpClient,
    private authService: AuthService,
    private router: Router,
    private envLogService: EnvLogService
  ) {
    this.reportForm = this.formBuilder.group({
      type: ['', Validators.required],
      location: ['', Validators.required],
      issueDescription: ['', [Validators.required, Validators.minLength(10)]]
    });
  }

  ngOnInit() {
    this.envLogService.getLogs().subscribe({
      next: (logs) => {
        const uniqueLocations = [...new Set((logs || []).map(log => log.location).filter(Boolean))];
        this.locations = uniqueLocations.sort();
      },
      error: (err) => console.error('Failed to load locations', err)
    });
  }

  get f() { return this.reportForm.controls; }

  onSubmit() {
    this.submitted = true;
    this.error = '';

    if (this.reportForm.invalid) {
      return;
    }

    this.loading = true;
    const user = this.authService.currentUserValue;

    const issueData = {
      ...this.reportForm.value,
      citizenId: user?.userId
    };

    this.http.post(`${environment.apiUrl}/api/issues`, issueData).subscribe({
      next: () => {
        this.loading = false;
        this.success = true;
        setTimeout(() => {
          this.router.navigate(['/citizen/dashboard']);
        }, 2000);
      },
      error: (err) => {
        this.error = 'Failed to submit report. Please try again later.';
        this.loading = false;
        console.error(err);
      }
    });
  }
}
