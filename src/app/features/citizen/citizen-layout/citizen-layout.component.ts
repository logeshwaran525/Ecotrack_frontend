import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { SidebarComponent, NavItem } from '../../../shared/components/sidebar/sidebar.component';

@Component({
  selector: 'app-citizen-layout',
  standalone: true,
  imports: [CommonModule, RouterModule, SidebarComponent],
  template: `
    <div class="layout-wrapper">
      <app-sidebar [navItems]="citizenNavItems" title="Citizen Portal"></app-sidebar>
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
export class CitizenLayoutComponent {
  citizenNavItems: NavItem[] = [
    { path: '/citizen/dashboard', label: 'Dashboard', icon: 'DB' },
    { path: '/citizen/report-issue', label: 'Report Issue', icon: 'RP' },
    { path: '/citizen/feedback', label: 'Feedback', icon: 'FB' }
  ];
}
