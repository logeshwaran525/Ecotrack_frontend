import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { ActivatedRoute } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { environment } from '../../../../environments/environment';
import { AuthService } from '../../../core/auth/auth.service';
import { AuditService } from '../../../core/services/audit.service';
import { ComplianceService } from '../../../core/services/compliance.service';
import { ProjectService } from '../../../core/services/project.service';
import { UserService } from '../../../core/services/user.service';


@Component({
  selector: 'app-audit-dashboard',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './audit-dashboard.component.html',
  styleUrls: ['./audit-dashboard.component.css']
})
export class AuditDashboardComponent implements OnInit {
  summary: any = {};
  recentLogs: any[] = [];
  complianceRecords: any[] = [];
  formalAudits: any[] = [];
  projects: any[] = [];
  loading = true;
  complianceTypes = [
    'SAFETY_STANDARDS', 'PERMIT_STATUS', 'POLLUTION_LIMITS', 
    'BUDGET_ACCURACY', 'USAGE_EFFICIENCY', 'DATA_ACCURACY', 
    'LEGAL_CLEARANCE', 'WASTE_CONTROL', 'SITE_INSPECTION', 'PUBLIC_SAFETY'
  ];
  activeTab: 'recent' | 'compliance' | 'audits' | 'users' = 'recent';
  
  users: any[] = [];
  showUserModal = false;
  isEditingUser = false;
  submittingUser = false;
  currentUserId: number | null = null;
  submitError = '';
  submitSuccess = false;
  userForm: FormGroup;
  
  showAuditModal = false;
  auditForm!: FormGroup;
  complianceForm!: FormGroup;

  constructor(
    private http: HttpClient, 
    private route: ActivatedRoute,
    private fb: FormBuilder,
    private authService: AuthService,
    private auditService: AuditService,
    private complianceService: ComplianceService,
    private projectService: ProjectService,
    private userService: UserService
  ) {
    this.auditForm = this.fb.group({
      projectId: ['', Validators.required],
      scope: ['', Validators.required],
      findings: ['', Validators.required],
      suggestion: ['']
    });

    this.complianceForm = this.fb.group({
      projectId: ['', Validators.required],
      type: ['', Validators.required],
      result: ['PASS', Validators.required],
      notes: ['']
    });

    this.userForm = this.fb.group({
      name: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      phone: ['', Validators.required],
      role: ['CITIZEN', Validators.required],
      password: ['']
    });
  }

  ngOnInit() {
    this.route.queryParams.subscribe(params => {
      const view = params['view'];
      if (view === 'recent') this.activeTab = 'recent';
      if (view === 'compliance') this.activeTab = 'compliance';
      if (view === 'audits') this.activeTab = 'audits';
      if (view === 'users') {
        this.activeTab = 'users';
        this.loadUsers();
      }
    });
    this.loadInitialData();
    this.loadProjects();
  }

  loadInitialData() {
    this.loadSummary();
    this.loadRecentLogs();
    this.loadComplianceRecords();
    this.loadFormalAudits();
  }

  loadSummary() {
    this.auditService.getSummary().subscribe({
      next: (data) => this.summary = data,
      error: () => {}
    });
  }

  loadRecentLogs() {
    this.loading = true;
    this.auditService.getRecentAudits(20).subscribe({
      next: (data) => { this.recentLogs = data; this.loading = false; },
      error: () => { this.loading = false; }
    });
  }

  loadComplianceRecords() {
    this.complianceService.getAllComplianceRecords().subscribe({
      next: (data) => this.complianceRecords = data,
      error: () => {}
    });
  }

  loadFormalAudits() {
    this.auditService.getAllAudits().subscribe({
      next: (data) => this.formalAudits = data,
      error: () => {}
    });
  }

  loadProjects() {
    this.projectService.getAllProjects().subscribe({
      next: (data) => this.projects = data,
      error: () => {}
    });
  }

  openAddAudit() {
    this.showAuditModal = true;
    this.auditForm.reset();
  }

  submitAudit() {
    if (this.auditForm.invalid) return;
    
    const user = this.authService.currentUserValue;
    const payload = {
      ...this.auditForm.value,
      auditorId: user?.userId
    };

    this.auditService.createAudit(payload).subscribe({
      next: () => {
        this.showAuditModal = false;
        this.loadFormalAudits();
        this.loadSummary();
      },
      error: (err) => console.error('Audit submission failed', err)
    });
  }

  submitCompliance() {
    if (this.complianceForm.invalid) return;
    
    const user = this.authService.currentUserValue;
    const payload = {
      ...this.complianceForm.value,
      auditorId: user?.userId
    };

    this.complianceService.createComplianceRecord(payload).subscribe({
      next: () => {
        this.complianceForm.reset({ result: 'PASS' });
        this.loadComplianceRecords();
        this.loadSummary();
      },
      error: (err) => console.error('Compliance submission failed', err)
    });
  }

  formatType(type: string): string {
    return type ? type.replace(/_/g, ' ') : '';
  }

  setTab(tab: 'recent' | 'compliance' | 'audits') {
    this.activeTab = tab;
  }

  getActionClass(action: string): string {
    if (['LOGIN', 'REGISTER'].includes(action)) return 'action-auth';
    if (['CREATE', 'UPDATE', 'UPLOAD'].includes(action)) return 'action-write';
    if (['DELETE'].includes(action)) return 'action-delete';
    if (['LOGIN_FAILED'].includes(action)) return 'action-danger';
    return 'action-info';
  }

  // --- USER MANAGEMENT ---
  loadUsers() {
    this.userService.getAllUsers().subscribe({
      next: (data) => this.users = data || [],
      error: (err: any) => console.error('Failed to load users', err)
    });
  }

  openAddUser() {
    this.showUserModal = true;
    this.isEditingUser = false;
    this.currentUserId = null;
    this.userForm.reset({ role: 'CITIZEN' });
    this.userForm.get('password')?.setValidators([Validators.required, Validators.minLength(6)]);
    this.userForm.get('password')?.updateValueAndValidity();
    this.submitError = '';
  }

  openEditUser(user: any) {
    this.showUserModal = true;
    this.isEditingUser = true;
    this.currentUserId = user.userId;
    this.userForm.patchValue({
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      password: ''
    });
    this.userForm.get('password')?.clearValidators();
    this.userForm.get('password')?.updateValueAndValidity();
    this.submitError = '';
  }

  submitUser() {
    if (this.userForm.invalid) return;
    this.submittingUser = true;
    this.submitError = '';
    
    const val = this.userForm.value;
    const payload: any = { ...val };
    if (this.isEditingUser && !val.password) {
      delete payload.password;
    }

    const request = this.isEditingUser && this.currentUserId
      ? this.userService.updateUser(this.currentUserId, payload)
      : this.http.post(`${environment.apiUrl}/api/auth/register`, payload);

    request.subscribe({
      next: () => {
        this.submitSuccess = true;
        this.loadUsers();
        this.submittingUser = false;
        setTimeout(() => { this.submitSuccess = false; this.showUserModal = false; }, 2000);
      },
      error: (err: any) => {
        this.submitError = err.error?.message || err.error || 'Failed to process user.';
        this.submittingUser = false;
      }
    });
  }

  deleteUser(id: number) {
    if (!confirm('Are you sure you want to delete this user? This action cannot be undone.')) return;
    this.userService.deleteUser(id).subscribe({
      next: () => this.loadUsers(),
      error: (err: any) => alert(err.error?.message || 'Failed to delete user.')
    });
  }
}
