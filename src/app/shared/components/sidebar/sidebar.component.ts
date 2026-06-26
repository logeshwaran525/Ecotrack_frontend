import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { AuthService } from '../../../core/auth/auth.service';

export interface NavItem {
  path: string;
  label: string;
  icon: string;
  queryParams?: any;
}

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.css']
})
export class SidebarComponent {
  @Input() navItems: NavItem[] = [];
  @Input() title: string = 'Dashboard';
  
  userName: string = '';
  userRole: string = '';

  constructor(private authService: AuthService, private router: Router) {
    const user = this.authService.currentUserValue;
    if (user) {
      this.userName = user.email.split('@')[0]; // Simple fallback
      this.userRole = user.role;
    }
  }

  get roleClass(): string {
    return (this.userRole || 'user').toLowerCase().replace(/_/g, '-');
  }

  formatRole(role: string): string {
    return (role || 'User').replace(/_/g, ' ');
  }

  logout() {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
