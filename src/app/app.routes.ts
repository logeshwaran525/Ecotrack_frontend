import { Routes } from '@angular/router';
import { LoginComponent } from './features/auth/login/login.component';
import { RegisterComponent } from './features/auth/register/register.component';
import { authGuard } from './core/auth/auth.guard';
import { CitizenLayoutComponent } from './features/citizen/citizen-layout/citizen-layout.component';
import { CitizenDashboardComponent } from './features/citizen/dashboard/citizen-dashboard.component';
import { ReportIssueComponent } from './features/citizen/report-issue/report-issue.component';
import { OfficerLayoutComponent } from './features/officer/officer-layout/officer-layout.component';
import { OfficerDashboardComponent } from './features/officer/dashboard/officer-dashboard.component';
import { MyIssuesComponent } from './features/citizen/my-issues/my-issues.component';
import { EnvOfficerDashboardComponent } from './features/officer/env-officer-dashboard/env-officer-dashboard.component';
import { PollutionDashboardComponent } from './features/officer/pollution-dashboard/pollution-dashboard.component';
import { ManagerDashboardComponent } from './features/officer/manager-dashboard/manager-dashboard.component';
import { AuditDashboardComponent } from './features/officer/audit-dashboard/audit-dashboard.component';
import { FeedbackComponent } from './features/citizen/feedback/feedback.component';

export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  
  { 
    path: 'citizen', 
    component: CitizenLayoutComponent,
    canActivate: [authGuard],
    data: { roles: ['CITIZEN'] },
    children: [
      { path: 'dashboard', component: CitizenDashboardComponent },
      { path: 'report-issue', component: ReportIssueComponent },
      { path: 'report', component: MyIssuesComponent },
      { path: 'my-issues', component: MyIssuesComponent },
      { path: 'feedback', component: FeedbackComponent },
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' }
    ]
  },
  
  { 
    path: 'officer', 
    component: OfficerLayoutComponent,
    canActivate: [authGuard],
    data: { roles: ['OFFICER_ENVIRONMENTAL', 'OFFICER_POLLUTION_CONTROL', 'AUDITOR', 'MANAGER'] },
    children: [
      { path: 'dashboard', component: OfficerDashboardComponent },
      { path: 'env-dashboard', redirectTo: 'env-dashboard/validation', pathMatch: 'full' },
      { path: 'env-dashboard/:view', component: EnvOfficerDashboardComponent },
      { path: 'pollution-dashboard', component: PollutionDashboardComponent },
      { path: 'manager-dashboard', redirectTo: 'manager-dashboard/projects', pathMatch: 'full' },
      { path: 'manager-dashboard/:view', component: ManagerDashboardComponent },
      { path: 'audit-dashboard', component: AuditDashboardComponent },
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' }
    ]
  },

  { path: '', redirectTo: '/login', pathMatch: 'full' },
  { path: '**', redirectTo: '/login' }
];
