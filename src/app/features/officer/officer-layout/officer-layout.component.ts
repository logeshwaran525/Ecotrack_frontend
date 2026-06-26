import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { SidebarComponent, NavItem } from '../../../shared/components/sidebar/sidebar.component';
import { AuthService } from '../../../core/auth/auth.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-officer-layout',
  standalone: true,
  imports: [CommonModule, RouterModule, SidebarComponent],
  template: `
    <div class="layout-wrapper">
      <app-sidebar [navItems]="officerNavItems" [title]="sidebarTitle"></app-sidebar>
      <div class="main-content">
        <router-outlet></router-outlet>
      </div>
    </div>
  `,
  styles: [`
    .layout-wrapper {
      display: flex;
      min-height: 100vh;
    }

    .main-content {
      flex: 1;
      margin-left: 280px;
      padding: 2rem;
      background-color: transparent;
    }

    @media (max-width: 820px) {
      .layout-wrapper {
        display: block;
      }

      .main-content {
        margin-left: 0;
        padding: 1rem;
      }
    }
  `]
})
export class OfficerLayoutComponent {
  officerNavItems: NavItem[] = [];
  sidebarTitle = 'Officer Portal';

  constructor(private authService: AuthService, private router: Router) {
    this.setupNavigation();
  }

  private setupNavigation() {
    const user = this.authService.currentUserValue;
    if (!user) return;

    const roleUpper = (user.role || '').toUpperCase();

    switch (roleUpper) {
      case 'OFFICER_ENVIRONMENTAL':
        this.sidebarTitle = 'Env Officer';
        this.officerNavItems = [
          { path: '/officer/env-dashboard/logs', label: 'Environment Logs', icon: 'LG' },
          { path: '/officer/env-dashboard/documents', label: 'Documents', icon: 'DC' },
          { path: '/officer/env-dashboard/validation', label: 'Validation', icon: 'RV' }
        ];
        break;
      case 'OFFICER_POLLUTION_CONTROL':
        this.sidebarTitle = 'Pollution Control';
        this.officerNavItems = [
          { path: '/officer/pollution-dashboard', label: 'Pollution', icon: 'PL', queryParams: { view: 'pollution' } },
          { path: '/officer/pollution-dashboard', label: 'Resources', icon: 'RS', queryParams: { view: 'resource' } }
        ];
        break;
      case 'MANAGER':
        this.sidebarTitle = 'Programme Manager';
        this.officerNavItems = [
          { path: '/officer/manager-dashboard/overview', label: 'Dashboard', icon: 'DB' },
          { path: '/officer/manager-dashboard/projects', label: 'Project Hub', icon: 'PH' },
          { path: '/officer/manager-dashboard/milestones', label: 'Milestones', icon: 'MS' },
          { path: '/officer/manager-dashboard/impacts', label: 'Impact', icon: 'IM' },
          { path: '/officer/manager-dashboard/audit', label: 'Notify', icon: 'AU' }
        ];
        break;
      case 'AUDITOR':
        this.sidebarTitle = 'Auditor Panel';
        this.officerNavItems = [
          { path: '/officer/audit-dashboard', label: 'Activity Logs', icon: 'AL', queryParams: { view: 'recent' } },
          { path: '/officer/audit-dashboard', label: 'Formal Audits', icon: 'FA', queryParams: { view: 'audits' } },
          { path: '/officer/audit-dashboard', label: 'Compliance', icon: 'CP', queryParams: { view: 'compliance' } },
          { path: '/officer/audit-dashboard', label: 'Users', icon: 'US', queryParams: { view: 'users' } }
        ];
        break;
    }
  }

  logout() {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
