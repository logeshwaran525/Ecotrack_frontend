import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/auth/auth.service';
import { environment } from '../../../../environments/environment';

@Component({
  selector: 'app-officer-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './officer-dashboard.component.html',
  styleUrls: ['./officer-dashboard.component.css']
})
export class OfficerDashboardComponent implements OnInit {
  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit() {
    const user = this.authService.currentUserValue;
    if (user) {
      this.redirectByRole(user.role);
    }
  }

  private redirectByRole(role: string) {
    const roleUpper = (role || '').toUpperCase();
    console.log('Officer Dispatcher - Redirecting role:', roleUpper);
    
    switch (roleUpper) {
      case 'OFFICER_ENVIRONMENTAL':
        this.router.navigate(['/officer/env-dashboard']);
        break;
      case 'OFFICER_POLLUTION_CONTROL':
        this.router.navigate(['/officer/pollution-dashboard']);
        break;
      case 'MANAGER':
        this.router.navigate(['/officer/manager-dashboard']);
        break;
      case 'AUDITOR':
        this.router.navigate(['/officer/audit-dashboard']);
        break;
      default:
        console.warn('Unknown officer role, falling back:', roleUpper);
        this.router.navigate(['/officer/env-dashboard']);
    }
  }
}
