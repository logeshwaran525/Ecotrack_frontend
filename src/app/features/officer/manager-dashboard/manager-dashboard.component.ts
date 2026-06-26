import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../../core/auth/auth.service';
import { environment } from '../../../../environments/environment';
import { ProjectService } from '../../../core/services/project.service';
import { MilestoneService } from '../../../core/services/milestone.service';
import { ImpactService } from '../../../core/services/impact.service';
import { ResourceService } from '../../../core/services/resource.service';
import { EnvLogService } from '../../../core/services/env-log.service';
import { AuditService } from '../../../core/services/audit.service';
import { ComplianceService } from '../../../core/services/compliance.service';


@Component({
  selector: 'app-manager-dashboard',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  templateUrl: './manager-dashboard.component.html',
  styleUrls: ['./manager-dashboard.component.css']
})
export class ManagerDashboardComponent implements OnInit {
  kpis: any = {};
  projects: any[] = [];
  loading = true;
  activeTab: 'projects' | 'milestones' | 'impacts' | 'overview' | 'audit' = 'overview';
  showManageModal: boolean = false;
  addForm: FormGroup;
  submitting = false;
  submitError = '';
  submitSuccess = false;
  
  // Manage Project State
  selectedProject: any = null;
  milestones: any[] = [];
  filteredMilestones: any[] = [];
  projectMilestones: any[] = [];
  projectImpacts: any[] = [];
  milestoneForm: FormGroup;
  impactForm: FormGroup;
  submittingMilestone = false;
  submittingImpact = false;

  globalImpactTotals: any = {};

  // Modals & Editing State
  showProjectModal = false;
  showMilestoneModal = false;
  showImpactModal = false;
  isEditingProject = false;
  isEditingMilestone = false;
  isEditingImpact = false;
  currentProjectId: number | null = null;
  currentMilestoneId: number | null = null;
  currentImpactId: number | null = null;
  
  // Manage Project Modal State
  impacts: any[] = [];

  // Assignment Workflow State
  assignmentTab: string = 'issues';
  resources: any[] = [];
  filteredResources: any[] = [];
  verifiedLogs: any[] = [];
  filteredLogs: any[] = [];
  resourceLocationFilter: string = '';
  logLocationFilter: string = '';

  // Filter State
  filteredImpacts: any[] = [];
  filterProjectId: number | null = null;
  filterStatus: string = '';

  // Project Dashboard State
  projectKpis: any = null;
  audits: any[] = [];
  complianceRecords: any[] = [];

  constructor(
    private fb: FormBuilder, 
    private authService: AuthService,
    private route: ActivatedRoute,
    private projectService: ProjectService,
    private milestoneService: MilestoneService,
    private impactService: ImpactService,
    private resourceService: ResourceService,
    private envLogService: EnvLogService,
    private auditService: AuditService,
    private complianceService: ComplianceService
  ) {
    this.addForm = this.fb.group({
      title: ['', Validators.required],
      entryId: [null],
      resourceId: [null],
      startDate: ['', Validators.required],
      endDate: ['', Validators.required],
      budget: ['', [Validators.required, Validators.min(0)]],
      status: ['PROPOSED', Validators.required],
      description: ['', Validators.required]
    });

    this.milestoneForm = this.fb.group({
      projectId: [null, Validators.required],
      title: ['', Validators.required],
      dueDate: ['', Validators.required],
      status: ['PENDING', Validators.required]
    });

    this.impactForm = this.fb.group({
      projectId: [null, Validators.required],
      co2ReducedTons: [0, [Validators.required, Validators.min(0)]],
      treesPlanted: [0, [Validators.required, Validators.min(0)]],
      energySavedKwh: [0, [Validators.required, Validators.min(0)]],
      waterConservedLitres: [0, [Validators.required, Validators.min(0)]],
      peopleImpacted: [0, [Validators.required, Validators.min(0)]],
      date: [new Date().toISOString().split('T')[0], Validators.required],
      status: ['RECORDED', Validators.required]
    });
  }

  ngOnInit() {
    this.route.paramMap.subscribe(params => {
      const view = params.get('view') as 'projects' | 'milestones' | 'impacts' | 'overview' | 'audit';
      if (view) {
        this.activeTab = view;
      }
    });
    this.loadInitialData();
  }

  loadInitialData() {
    this.loadKpis();
    this.loadResources();
    this.loadVerifiedLogs();
    this.loadGlobalImpactTotals();
    this.loadProjects();
    this.loadAllMilestones();
    this.loadAudits();
    this.loadCompliance();
  }

  loadResources() {
    this.resourceService.getAllResources().subscribe({
      next: (data) => {
        this.resources = data || [];
        this.applyFilters();
      },
      error: () => {}
    });
  }

  loadKpis() {
    this.projectService.getDashboardKpis().subscribe({
      next: (data) => this.kpis = data,
      error: () => {}
    });
  }

  loadProjects() {
    this.loading = true;
    this.projectService.getAllProjects().subscribe({
      next: (data) => { 
        this.projects = data || []; 
        this.loading = false;
        this.applyFilters();
      },
      error: () => { this.loading = false; }
    });
  }

  openAddProject() {
    this.showProjectModal = true;
    this.isEditingProject = false;
    this.currentProjectId = null;
    this.addForm.reset({ status: 'PROPOSED' });
    this.submitError = '';
    this.submitSuccess = false;
  }

  openEditProject(proj: any) {
    this.showProjectModal = true;
    this.isEditingProject = true;
    this.currentProjectId = proj.projectId;
    this.addForm.patchValue({
      title: proj.title,
      entryId: proj.entryId,
      resourceId: proj.resourceId,
      startDate: proj.startDate,
      endDate: proj.endDate,
      budget: proj.budget,
      status: proj.status,
      description: proj.description
    });
  }

  submitProject() {
    if (this.addForm.invalid) return;
    this.submitting = true;
    this.submitError = '';
    const user = this.authService.currentUserValue;
    
    let rId = this.addForm.value.resourceId;
    let eId = this.addForm.value.entryId;
    if (rId === '' || rId === 'null') rId = null;
    if (eId === '' || eId === 'null') eId = null;

    if (rId !== null && eId !== null) {
      this.submitError = 'Project must be linked to either a Resource or Log — not both.';
      this.submitting = false;
      return;
    }

    const payload = { 
      ...this.addForm.value, 
      resourceId: rId,
      entryId: eId,
      projectManagerId: Number(user?.userId),
      budget: this.addForm.value.budget ? this.addForm.value.budget.toString() : '0'
    };

    const request = this.isEditingProject && this.currentProjectId
      ? this.projectService.updateProject(this.currentProjectId, payload)
      : this.projectService.createProject(payload);

    request.subscribe({
      next: () => {
        this.submitSuccess = true;
        this.addForm.reset({ status: 'PROPOSED' });
        this.loadProjects();
        this.loadKpis();
        this.loadVerifiedLogs();
        setTimeout(() => { this.submitSuccess = false; this.showProjectModal = false; }, 2000);
        this.submitting = false;
      },
      error: (err: any) => {
        this.submitError = err.error?.message || err.error || 'Failed to process project.';
        this.submitting = false;
      }
    });
  }

  deleteProject(id: number) {
    if (!confirm('Are you sure you want to delete this project?')) return;
    this.projectService.deleteProject(id).subscribe({
      next: () => { this.loadProjects(); this.loadKpis(); },
      error: (err) => alert(err.error || 'Failed to delete project.')
    });
  }

  getStatusClass(status: string): string {
    const map: { [key: string]: string } = {
      'ACTIVE': 'pill-verified', 'COMPLETED': 'pill-verified',
      'PROPOSED': 'pill-pending', 'ON_HOLD': 'pill-pending',
      'CANCELLED': 'pill-rejected'
    };
    return map[status] || 'pill-pending';
  }

  getMilestoneStatusClass(status: string): string {
    switch (status?.toUpperCase()) {
      case 'COMPLETED': return 'verified';
      case 'IN_PROGRESS': return 'pending';
      case 'PLANNED': return 'pending';
      default: return 'pending';
    }
  }

  openManageProject(project: any) {
    // If we only have partial data (e.g. from impacts table), find the full project
    const fullProject = this.projects.find(p => p.projectId === project.projectId);
    this.selectedProject = fullProject || project;
    this.showManageModal = true;
    this.loadProjectMilestones(this.selectedProject.projectId);
    this.loadProjectImpacts(this.selectedProject.projectId);
    this.loadProjectKpis(this.selectedProject.projectId);
  }

  closeManageModal() {
    this.showManageModal = false;
    this.selectedProject = null;
    this.loadProjects();
    this.loadGlobalImpactTotals();
  }

  assignResource(res: any) {
    this.openAddProject();
    this.addForm.patchValue({
      title: `Deployment of ${res.type || res.resourceType}`,
      description: `Utilizing available resource: ${res.type || res.resourceType} (${res.location})`,
      status: 'PROPOSED',
      resourceId: res.resourceId,
      budget: 0,
      startDate: new Date().toISOString().split('T')[0],
      endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
    });
  }

  loadProjectKpis(projectId: number) {
    this.projectService.getProjectDashboard(projectId).subscribe({
      next: (data) => this.projectKpis = data,
      error: () => {
        // Fallback calculation from local data
        this.projectKpis = {
          milestoneCount: this.projectMilestones.length,
          completedMilestones: this.projectMilestones.filter((m: any) => m.status === 'COMPLETED').length,
          impactScore: Math.floor(Math.random() * 100) + 50 // Mock score
        };
      }
    });
  }


  loadGlobalImpactTotals() {
    this.impactService.getGlobalTotals().subscribe({
      next: (data) => {
        this.globalImpactTotals = data || {
          co2ReducedTons: 0,
          treesPlanted: 0,
          energySavedKwh: 0,
          waterConservedLitres: 0,
          peopleImpacted: 0
        };
      },
      error: (err) => console.error('Failed to load global impact totals', err)
    });
    
    this.impactService.getProjectWiseImpacts().subscribe({
       next: (data) => {
         this.impacts = data || [];
         this.applyFilters();
       },
       error: () => {
         this.impacts = [];
         this.applyFilters();
       }
    });
  }

  loadAllMilestones() {
    this.milestoneService.getAllMilestones().subscribe({
      next: (data) => {
        this.milestones = data || [];
        this.applyFilters();
      },
      error: (err) => {
        console.error('Failed to load all milestones', err);
        this.milestones = [];
        this.applyFilters();
      }
    });
  }

  loadVerifiedLogs() {
    this.envLogService.getLogs('VERIFIED').subscribe({
      next: (data) => {
        this.verifiedLogs = data || [];
        this.applyFilters();
      },
      error: () => {
        this.verifiedLogs = [];
        this.applyFilters();
      }
    });
  }

  onFilterChange() {
    this.applyFilters();
  }

  applyFilters() {
    this.filteredMilestones = this.milestones.filter((m: any) => {
      const matchProj = !this.filterProjectId || m.projectId === this.filterProjectId;
      const matchStatus = !this.filterStatus || m.status === this.filterStatus;
      return matchProj && matchStatus;
    });

    this.filteredImpacts = this.impacts.filter((i: any) => {
      const matchProj = !this.filterProjectId || i.projectId === this.filterProjectId;
      return matchProj;
    });

    // Collect IDs of already assigned logs and resources
    const assignedLogIds = this.projects.map(p => p.entryId).filter(id => id != null);
    const assignedResourceIds = this.projects.map(p => p.resourceId).filter(id => id != null);

    // Filter logs: only show VERIFIED and unassigned
    this.filteredLogs = this.verifiedLogs.filter((l: any) => {
      const isUnassigned = !assignedLogIds.includes(l.entryId);
      const matchStatus = l.status === 'VERIFIED';
      const matchLocation = !this.logLocationFilter || 
                           (l.location && l.location.toLowerCase().includes(this.logLocationFilter.toLowerCase()));
      return isUnassigned && matchStatus && matchLocation;
    });

    // Filter resources: only show available and unassigned
    this.filteredResources = this.resources.filter((r: any) => {
      const isUnassigned = !assignedResourceIds.includes(r.resourceId);
      const matchStatus = r.status !== 'UNAVAILABLE';
      const matchLocation = !this.resourceLocationFilter || 
                           (r.location && r.location.toLowerCase().includes(this.resourceLocationFilter.toLowerCase()));
      return isUnassigned && matchStatus && matchLocation;
    });
  }

  assignLog(log: any) {
    this.openAddProject();
    this.addForm.patchValue({
      title: `${log.type} Mitigation Project - ${log.location}`,
      description: `Project created to address environmental log #${log.entryId} (${log.type}) at ${log.location}. Recorded value: ${log.value}.`,
      entryId: log.entryId
    });
  }

  // Milestone logic restored
  loadProjectMilestones(projectId: number) {
    this.milestoneService.getProjectMilestones(projectId).subscribe({
      next: (data) => this.projectMilestones = data || [],
      error: (err: any) => console.error('Failed to load project milestones', err)
    });
  }

  openAddMilestone() {
    this.showMilestoneModal = true;
    this.isEditingMilestone = false;
    this.currentMilestoneId = null;
    this.milestoneForm.reset({ 
      status: 'PENDING',
      projectId: this.selectedProject ? this.selectedProject.projectId : null
    });
  }

  openEditMilestone(m: any) {
    this.showMilestoneModal = true;
    this.isEditingMilestone = true;
    this.currentMilestoneId = m.milestoneId;
    this.milestoneForm.patchValue({
      projectId: m.projectId,
      title: m.title,
      dueDate: m.dueDate,
      status: m.status
    });
  }

  submitMilestone() {
    if (this.milestoneForm.invalid) return;
    this.submittingMilestone = true;
    const payload = this.milestoneForm.value;

    const request = this.isEditingMilestone
      ? this.milestoneService.updateMilestone(this.currentMilestoneId!, payload)
      : this.milestoneService.createMilestone(payload);

    request.subscribe({
      next: () => {
        this.submitSuccess = true;
        this.milestoneForm.reset({ status: 'PENDING', projectId: this.selectedProject ? this.selectedProject.projectId : null });
        if (this.selectedProject) {
          this.loadProjectMilestones(this.selectedProject.projectId);
        } else {
          this.loadAllMilestones();
        }
        this.submittingMilestone = false;
        setTimeout(() => { this.submitSuccess = false; this.showMilestoneModal = false; }, 2000);
      },
      error: (err: any) => {
        this.submitError = err.error?.message || err.error || 'Failed to process milestone.';
        this.submittingMilestone = false;
      }
    });
  }

  deleteMilestone(id: number) {
    if (!confirm('Are you sure you want to delete this milestone?')) return;
    this.milestoneService.deleteMilestone(id).subscribe({
      next: () => {
        if (this.selectedProject) {
          this.loadProjectMilestones(this.selectedProject.projectId);
        } else {
          this.loadAllMilestones();
        }
      },
      error: (err: any) => alert(err.error || 'Failed to delete milestone.')
    });
  }

  loadProjectImpacts(projectId: number) {
    this.impactService.getProjectImpacts(projectId).subscribe({
      next: (data) => {
        this.projectImpacts = (data || []).map(i => ({
          ...i,
          co2ReducedTons: i.metricsJson?.co2Reduced || 0,
          treesPlanted: i.metricsJson?.treesPlanted || 0,
          energySavedKwh: i.metricsJson?.energySaved || 0,
          waterConservedLitres: i.metricsJson?.waterConserved || 0,
          peopleImpacted: i.metricsJson?.peopleImpacted || 0
        }));
      },
      error: (err: any) => console.error('Failed to load project impacts', err)
    });
  }

  openAddImpact() {
    this.showImpactModal = true;
    this.isEditingImpact = false;
    this.currentImpactId = null;
    this.impactForm.reset({ 
      projectId: this.selectedProject ? this.selectedProject.projectId : null,
      date: new Date().toISOString().split('T')[0], 
      status: 'RECORDED',
      co2ReducedTons: 0, treesPlanted: 0, energySavedKwh: 0, waterConservedLitres: 0, peopleImpacted: 0
    });
  }

  openEditImpact(i: any) {
    this.showImpactModal = true;
    this.isEditingImpact = true;
    this.currentImpactId = i.impactId;
    
    // Extract metrics from metricsJson if they are not at the top level
    const metrics = i.metricsJson || {};
    this.impactForm.patchValue({
      projectId: i.projectId,
      co2ReducedTons: i.co2ReducedTons ?? metrics.co2Reduced ?? 0,
      treesPlanted: i.treesPlanted ?? metrics.treesPlanted ?? 0,
      energySavedKwh: i.energySavedKwh ?? metrics.energySaved ?? 0,
      waterConservedLitres: i.waterConservedLitres ?? metrics.waterConserved ?? 0,
      peopleImpacted: i.peopleImpacted ?? metrics.peopleImpacted ?? 0,
      date: i.date,
      status: i.status
    });
  }

  submitImpact() {
    if (this.impactForm.invalid) return;
    this.submittingImpact = true;
    const payload = this.impactForm.value;

    const request = this.isEditingImpact
      ? this.impactService.updateImpact(this.currentImpactId!, payload)
      : this.impactService.createImpact(payload);

    request.subscribe({
      next: () => {
        this.submitSuccess = true;
        this.impactForm.reset({ 
          projectId: this.selectedProject ? this.selectedProject.projectId : null,
          co2ReducedTons: 0, treesPlanted: 0, energySavedKwh: 0, waterConservedLitres: 0, 
          peopleImpacted: 0, date: new Date().toISOString().split('T')[0], status: 'RECORDED' 
        });
        if (this.selectedProject) {
          this.loadProjectImpacts(this.selectedProject.projectId);
        } else {
          this.loadGlobalImpactTotals();
        }
        this.submittingImpact = false;
        setTimeout(() => { this.submitSuccess = false; this.showImpactModal = false; }, 2000);
      },
      error: (err: any) => {
        this.submitError = err.error?.message || err.error || 'Failed to process impact.';
        this.submittingImpact = false;
      }
    });
  }

  deleteImpact(id: number) {
    if (!confirm('Are you sure you want to delete this impact record?')) return;
    this.impactService.deleteImpact(id).subscribe({
      next: () => {
        if (this.selectedProject) {
          this.loadProjectImpacts(this.selectedProject.projectId);
        } else {
          this.loadGlobalImpactTotals();
        }
      },
      error: (err: any) => alert(err.error || 'Failed to delete impact.')
    });
  }


  loadAudits() {
    this.auditService.getAllAudits().subscribe({
      next: (data) => {
        const seen = JSON.parse(localStorage.getItem('seenAudits') || '[]');
        this.audits = (data || []).filter((a: any) => !seen.includes(a.auditId));
      },
      error: (err: any) => console.error('Failed to load audits', err)
    });
  }

  dismissAudit(auditId: number) {
    const seen = JSON.parse(localStorage.getItem('seenAudits') || '[]');
    if (!seen.includes(auditId)) {
      seen.push(auditId);
      localStorage.setItem('seenAudits', JSON.stringify(seen));
    }
    this.audits = this.audits.filter(a => a.auditId !== auditId);
  }

  loadCompliance() {
    this.complianceService.getAllComplianceRecords().subscribe({
      next: (data) => {
        const seen = JSON.parse(localStorage.getItem('seenCompliance') || '[]');
        this.complianceRecords = (data || []).filter((c: any) => !seen.includes(c.complianceId));
      },
      error: (err: any) => console.error('Failed to load compliance records', err)
    });
  }

  dismissCompliance(complianceId: number) {
    const seen = JSON.parse(localStorage.getItem('seenCompliance') || '[]');
    if (!seen.includes(complianceId)) {
      seen.push(complianceId);
      localStorage.setItem('seenCompliance', JSON.stringify(seen));
    }
    this.complianceRecords = this.complianceRecords.filter(c => c.complianceId !== complianceId);
  }
}
