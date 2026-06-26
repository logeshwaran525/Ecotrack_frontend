import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../../core/auth/auth.service';
import { environment } from '../../../../environments/environment';
import { ActivatedRoute } from '@angular/router';
import { PollutionSourceService } from '../../../core/services/pollution-source.service';
import { ResourceService } from '../../../core/services/resource.service';


@Component({
  selector: 'app-pollution-dashboard',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  templateUrl: './pollution-dashboard.component.html',
  styleUrls: ['./pollution-dashboard.component.css']
})
export class PollutionDashboardComponent implements OnInit {
  // Tabs: 'pollution' | 'resource'
  mainTab: 'pollution' | 'resource' = 'pollution';

  // Pollution Sources
  sources: any[] = [];
  filteredSources: any[] = [];
  sourceFilter: 'ALL' | 'FACTORY' | 'VEHICLE' | 'ACTIVE' | 'INACTIVE' = 'ALL';
  sourcesLoading = true;

  // Add/Edit Source Modal
  showModal = false;
  isEditing = false;
  currentSourceId: number | null = null;
  addForm: FormGroup;
  submitting = false;
  submitError = '';
  submitSuccess = false;

  // Resources
  resources: any[] = [];
  filteredResources: any[] = [];
  uniqueLocations: string[] = [];
  resourceSearchQuery: string = '';
  resourcesLoading = true;
  showResourceModal = false;
  isEditingResource = false;
  currentResourceId: number | null = null;
  resourceForm: FormGroup;
  resourceSubmitting = false;
  resourceError = '';
  resourceSuccess = false;

  constructor(
    private authService: AuthService,
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private pollutionSourceService: PollutionSourceService,
    private resourceService: ResourceService
  ) {
    this.addForm = this.fb.group({
      name: ['', Validators.required],
      location: ['', Validators.required],
      types: ['FACTORY', Validators.required],
      status: ['ACTIVE', Validators.required]
    });

    this.resourceForm = this.fb.group({
      type: ['', Validators.required],
      location: ['', Validators.required],
      capacity: [null, [Validators.required, Validators.min(1)]],
      usages: [0, [Validators.required, Validators.min(0)]]
    });
  }

  ngOnInit() {
    this.route.queryParams.subscribe(params => {
      const view = params['view'];
      if (view === 'pollution' || view === 'resource') {
        this.mainTab = view;
      }
    });
    this.loadSources();
    this.loadResources();
  }

  // Pollution sources

  loadSources() {
    this.sourcesLoading = true;
    this.pollutionSourceService.getAllSources().subscribe({
      next: (data) => {
        this.sources = data || [];
        this.applySourceFilter();
        this.sourcesLoading = false;
      },
      error: () => { this.sourcesLoading = false; }
    });
  }

  setSourceFilter(f: any) {
    this.sourceFilter = f;
    this.applySourceFilter();
  }

  applySourceFilter() {
    switch (this.sourceFilter) {
      case 'FACTORY': this.filteredSources = this.sources.filter(s => s.types === 'FACTORY'); break;
      case 'VEHICLE': this.filteredSources = this.sources.filter(s => s.types === 'VEHICLE'); break;
      case 'ACTIVE': this.filteredSources = this.sources.filter(s => s.status === 'ACTIVE'); break;
      case 'INACTIVE': this.filteredSources = this.sources.filter(s => s.status === 'INACTIVE'); break;
      default: this.filteredSources = [...this.sources];
    }
  }

  openAddModal() { 
    this.showModal = true; 
    this.isEditing = false;
    this.currentSourceId = null;
    this.submitError = ''; 
    this.submitSuccess = false; 
  }

  openEditModal(src: any) {
    this.showModal = true;
    this.isEditing = true;
    this.currentSourceId = src.sourceId;
    this.addForm.patchValue({
      name: src.name,
      location: src.location,
      types: src.types,
      status: src.status
    });
  }

  closeModal() { 
    this.showModal = false; 
    this.addForm.reset({ types: 'FACTORY', status: 'ACTIVE' }); 
  }

  submitSource() {
    if (this.addForm.invalid) return;
    this.submitting = true;
    this.submitError = '';
    const user = this.authService.currentUserValue;
    const payload = { ...this.addForm.value, officerPollutionControlId: user?.userId };
    
    const request = this.isEditing 
      ? this.pollutionSourceService.updateSource(this.currentSourceId!, payload)
      : this.pollutionSourceService.createSource(payload);

    request.subscribe({
      next: () => {
        this.submitSuccess = true;
        this.addForm.reset({ types: 'FACTORY', status: 'ACTIVE' });
        this.loadSources();
        this.submitting = false;
        setTimeout(() => { this.submitSuccess = false; this.showModal = false; }, 1500);
      },
      error: (err) => {
        this.submitError = err.error?.message || 'Failed to process source.';
        this.submitting = false;
      }
    });
  }

  deleteSource(id: number) {
    if (!confirm('Are you sure you want to delete this pollution source?')) return;
    this.pollutionSourceService.deleteSource(id).subscribe({
      next: () => { this.loadSources(); },
      error: (err) => { alert(err.error?.message || 'Failed to delete source.'); }
    });
  }

  getTypeIcon(type: string): string {
    return type === 'VEHICLE' ? 'VE' : 'FA';
  }

  getStatusClass(status: string): string {
    const map: Record<string, string> = { ACTIVE: 'badge-active', INACTIVE: 'badge-inactive', FLAGGED: 'badge-flagged', UNDER_REVIEW: 'badge-flagged' };
    return map[status] || 'badge-inactive';
  }

  getFilterCount(filter: string): number {
    switch (filter) {
      case 'FACTORY': return this.sources.filter(s => s.types === 'FACTORY').length;
      case 'VEHICLE': return this.sources.filter(s => s.types === 'VEHICLE').length;
      case 'ACTIVE': return this.sources.filter(s => s.status === 'ACTIVE').length;
      case 'INACTIVE': return this.sources.filter(s => s.status === 'INACTIVE').length;
      case 'FLAGGED': return this.sources.filter(s => s.status === 'FLAGGED' || s.status === 'UNDER_REVIEW').length;
      default: return this.sources.length;
    }
  }

  getResourceCount(type: string): number {
    return this.resources.filter(r => r.type === type).length;
  }

  // Details Modals
  selectedSource: any = null;
  selectedResource: any = null;

  openSourceDetails(src: any) { this.selectedSource = src; }
  closeSourceDetails() { this.selectedSource = null; }

  openResourceDetails(r: any) { this.selectedResource = r; }
  closeResourceDetails() { this.selectedResource = null; }

  // Resources

  loadResources() {
    this.resourcesLoading = true;
    this.resourceService.getAllResources().subscribe({
      next: (data) => { 
        this.resources = data || []; 
        this.extractUniqueLocations();
        this.applyResourceFilter();
        this.resourcesLoading = false; 
      },
      error: () => { this.resourcesLoading = false; }
    });
  }

  extractUniqueLocations() {
    const locs = this.resources
      .map(r => r.location)
      .filter(l => l && l.trim() !== '');
    this.uniqueLocations = [...new Set(locs)].sort();
  }

  applyResourceFilter() {
    const query = this.resourceSearchQuery.toLowerCase().trim();
    if (!query) {
      this.filteredResources = [...this.resources];
    } else {
      this.filteredResources = this.resources.filter(r => 
        (r.location || '').toLowerCase().includes(query)
      );
    }
  }

  openResourceModal() { 
    this.showResourceModal = true; 
    this.isEditingResource = false;
    this.currentResourceId = null;
    this.resourceError = ''; 
    this.resourceSuccess = false; 
  }

  openEditResourceModal(r: any) {
    this.showResourceModal = true;
    this.isEditingResource = true;
    this.currentResourceId = r.resourceId;
    this.resourceForm.patchValue({
      type: r.type,
      location: r.location,
      capacity: r.capacity,
      usages: r.usages
    });
  }

  closeResourceModal() { 
    this.showResourceModal = false; 
    this.resourceForm.reset({ type: '', usages: 0 }); 
  }

  submitResource() {
    if (this.resourceForm.invalid) return;
    this.resourceSubmitting = true;
    const user = this.authService.currentUserValue;
    const payload = { ...this.resourceForm.value, officerId: user?.userId };

    const request = this.isEditingResource
      ? this.resourceService.updateResource(this.currentResourceId!, payload)
      : this.resourceService.createResource(payload);

    request.subscribe({
      next: () => {
        this.resourceSuccess = true;
        this.resourceForm.reset({ type: '', usages: 0 });
        this.loadResources();
        this.resourceSubmitting = false;
        setTimeout(() => { this.resourceSuccess = false; this.showResourceModal = false; }, 1500);
      },
      error: (err) => {
        this.resourceError = err.error?.message || 'Failed to process resource.';
        this.resourceSubmitting = false;
      }
    });
  }

  deleteResource(id: number) {
    if (!confirm('Are you sure you want to delete this resource?')) return;
    this.resourceService.deleteResource(id).subscribe({
      next: () => { this.loadResources(); },
      error: (err) => { alert(err.error?.message || 'Failed to delete resource.'); }
    });
  }

  getCapacityPct(r: any): number {
    if (!r.capacity || r.capacity <= 0) return 0;
    return Math.min(Math.round((r.usages / r.capacity) * 100), 100);
  }

  getResourceIcon(type: string): string {
    const icons: Record<string, string> = { ENERGY: '⚡', WATER: '💧', WASTE: '🗑️' };
    return icons[type?.toUpperCase()] || '📦';
  }

  getCapacityClass(pct: number): string {
    if (pct < 50) return 'progress-low';
    if (pct < 80) return 'progress-moderate';
    return 'progress-high';
  }

  getResourceStatusClass(status: string): string {
    const map: Record<string, string> = { 
      ACTIVE: 'res-active', WARNING: 'res-warning', CRITICAL: 'res-critical', INACTIVE: 'res-inactive',
      LOW: 'res-active', MODERATE: 'res-warning', HIGH: 'res-critical'
    };
    return map[status?.toUpperCase()] || 'res-inactive';
  }
}
