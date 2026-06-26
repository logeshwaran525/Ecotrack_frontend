import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../../core/auth/auth.service';
import { environment } from '../../../../environments/environment';
import { IssueService } from '../../../core/services/issue.service';
import { EnvLogService } from '../../../core/services/env-log.service';
import { DocumentService } from '../../../core/services/document.service';


@Component({
  selector: 'app-env-officer-dashboard',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './env-officer-dashboard.component.html',
  styleUrls: ['./env-officer-dashboard.component.css']
})
export class EnvOfficerDashboardComponent implements OnInit {
  // Summary stats
  summary: any = { total: 0, pending: 0, verified: 0, rejected: 0 };
  // Issues list
  issues: any[] = [];
  issuesLoading = true;
  filterStatus = 'PENDING';
  // Env logs
  logs: any[] = [];
  logsLoading = true;
  logForm: FormGroup;
  logSubmitting = false;
  logSuccess = false;
  logError = '';
  activeTab = 'issues'; // 'issues' | 'logs'
  // Documents
  documents: any[] = [];
  documentsLoading = true;
  documentForm: FormGroup;
  documentSubmitting = false;

  // Editing state
  showLogModal = false;
  showDocModal = false;
  isEditingLog = false;
  isEditingDoc = false;
  currentLogId: number | null = null;
  currentDocId: number | null = null;

  constructor(
    private authService: AuthService,
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private issueService: IssueService,
    private envLogService: EnvLogService,
    private documentService: DocumentService
  ) {
    this.logForm = this.fb.group({
      type: ['', Validators.required],
      location: ['', Validators.required],
      value: ['', [Validators.required, Validators.min(0)]]
    });

    this.documentForm = this.fb.group({
      entryId: [null, Validators.required],
      documentUri: ['', Validators.required],
      documentType: ['', Validators.required]
    });
  }

  getLogInfo(entryId: number): string {
    const log = this.logs.find(l => l.entryId === entryId);
    return log ? `${log.type} at ${log.location}` : `Log #${entryId}`;
  }

  ngOnInit() {
    this.route.paramMap.subscribe(params => {
      const view = params.get('view');
      if (view) {
        this.activeTab = view;
        if (view === 'validation') this.loadIssues();
        if (view === 'logs') this.loadLogs();
        if (view === 'documents') {
          this.loadDocuments();
          if (this.logs.length === 0) this.loadLogs(); // Load logs for the dropdown
        }
      }
    });

    this.loadSummary();
    this.loadIssues();
    this.loadLogs();
  }

  loadSummary() {
    this.issueService.getSummary().subscribe({
      next: (data) => {
        this.summary = {
          total: data.totalIssues || 0,
          pending: data.pendingIssues || 0,
          verified: data.verifiedIssues || 0,
          rejected: data.rejectedIssues || 0
        };
      },
      error: () => {}
    });
  }

  loadIssues() {
    this.issuesLoading = true;
    this.issueService.getIssues(this.filterStatus).subscribe({
      next: (data) => { this.issues = data; this.issuesLoading = false; },
      error: () => { this.issuesLoading = false; }
    });
  }

  validateIssue(issueId: number) {
    this.issueService.validateIssue(issueId).subscribe({
      next: (response: any) => {
        this.loadIssues();
        this.loadSummary();
        const finalStatus = response?.status || 'processed';
        const reason = response?.validationReason || 'No reason provided';
        alert(`Validation complete!\n\nResult: ${finalStatus}\nReason: ${reason}`);
      },
      error: (err) => {
        console.error('Validation failed', err);
        alert('Validation failed: ' + (err.error?.message || err.error || 'Unknown error'));
      }
    });
  }

  setFilter(status: string) {
    this.filterStatus = status;
    this.loadIssues();
  }

  loadLogs() {
    this.logsLoading = true;
    this.envLogService.getLogs().subscribe({
      next: (data) => { this.logs = data; this.logsLoading = false; },
      error: () => { this.logsLoading = false; }
    });
  }

  openAddLog() {
    this.showLogModal = true;
    this.isEditingLog = false;
    this.currentLogId = null;
    this.logForm.reset();
    this.logError = '';
    this.logSuccess = false;
  }

  openEditLog(log: any) {
    this.showLogModal = true;
    this.isEditingLog = true;
    this.currentLogId = log.entryId;
    this.logForm.patchValue({
      type: log.type,
      location: log.location,
      value: log.value
    });
  }

  submitLog() {
    if (this.logForm.invalid) return;
    this.logSubmitting = true;
    this.logError = '';
    const user = this.authService.currentUserValue;
    const payload = { ...this.logForm.value, officerId: user?.userId };

    const request = this.isEditingLog
      ? this.envLogService.updateLog(this.currentLogId!, payload)
      : this.envLogService.createLog(payload);

    request.subscribe({
      next: () => {
        this.logSuccess = true;
        this.logForm.reset();
        this.loadLogs();
        setTimeout(() => { this.logSuccess = false; this.showLogModal = false; }, 2000);
        this.logSubmitting = false;
      },
      error: (err) => {
        this.logError = err.error?.message || err.error || 'Failed to process log.';
        this.logSubmitting = false;
      }
    });
  }

  deleteLog(id: number) {
    if (!confirm('Are you sure you want to delete this log?')) return;
    this.envLogService.deleteLog(id).subscribe({
      next: () => this.loadLogs(),
      error: (err) => alert(err.error || 'Failed to delete log.')
    });
  }

  loadDocuments() {
    this.documentsLoading = true;
    this.documentService.getAllDocuments().subscribe({
      next: (data) => { this.documents = data; this.documentsLoading = false; },
      error: () => { this.documentsLoading = false; }
    });
  }

  openAddDoc() {
    this.showDocModal = true;
    this.isEditingDoc = false;
    this.currentDocId = null;
    this.documentForm.reset();
  }

  openEditDoc(doc: any) {
    this.showDocModal = true;
    this.isEditingDoc = true;
    this.currentDocId = doc.documentId;
    this.documentForm.patchValue({
      entryId: doc.logEntryId,
      documentUri: doc.fileUri,
      documentType: doc.documentType
    });
  }

  submitDocument() {
    if (this.documentForm.invalid) return;
    this.documentSubmitting = true;
    
    const request = this.isEditingDoc
      ? this.documentService.updateDocument(this.currentDocId!, this.documentForm.value)
      : this.documentService.uploadDocument(this.documentForm.value);

    request.subscribe({
      next: () => {
        this.documentForm.reset();
        this.loadDocuments();
        this.documentSubmitting = false;
        this.showDocModal = false;
      },
      error: (err) => {
        console.error('Failed to process document', err);
        this.documentSubmitting = false;
      }
    });
  }

  deleteDocument(id: number) {
    if (!confirm('Are you sure you want to delete this document?')) return;
    this.documentService.deleteDocument(id).subscribe({
      next: () => this.loadDocuments(),
      error: (err) => alert(err.error || 'Failed to delete document.')
    });
  }
}
