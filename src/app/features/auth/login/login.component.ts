import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, ActivatedRoute, RouterModule } from '@angular/router';
import { AuthService } from '../../../core/auth/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent {
  loginForm: FormGroup;
  showPassword = false;
  loading = false;
  submitted = false;
  error = '';
  returnUrl: string;

  constructor(
    private formBuilder: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private authService: AuthService
  ) {
    // redirect to home if already logged in
    const currentUser = this.authService.currentUserValue;
    if (currentUser && currentUser.role) {
      this.redirectByRole(currentUser.role);
    }

    this.loginForm = this.formBuilder.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', Validators.required]
    });

    // get return url from route parameters or default to '/'
    this.returnUrl = this.route.snapshot.queryParams['returnUrl'] || '/';
  }

  // convenience getter for easy access to form fields
  get f() { return this.loginForm.controls; }

  onSubmit() {
    this.submitted = true;

    // stop here if form is invalid
    if (this.loginForm.invalid) {
      return;
    }

    this.loading = true;
    this.authService.login(this.f['email'].value, this.f['password'].value)
      .subscribe({
        next: (user) => {
          this.redirectByRole(user.role);
        },
        error: error => {
          this.error = error.error?.message || 'Login failed. Please check your credentials.';
          this.loading = false;
        }
      });
  }

  private redirectByRole(role: string) {
    console.log('Redirecting for role:', role, 'with returnUrl:', this.returnUrl);

    // If we have a valid returnUrl that isn't root, use it
    if (this.returnUrl && this.returnUrl !== '/' && this.returnUrl !== '/login') {
      this.router.navigateByUrl(this.returnUrl);
      return;
    }

    // Default role-based routing
    const roleUpper = (role || '').toUpperCase();
    switch(roleUpper) {
      case 'CITIZEN':
        this.router.navigate(['/citizen/dashboard']);
        break;
      case 'OFFICER_ENVIRONMENTAL':
      case 'OFFICER_POLLUTION_CONTROL':
      case 'MANAGER':
      case 'AUDITOR':
        this.router.navigate(['/officer/dashboard']);
        break;
      default:
        console.warn('Unknown role, defaulting to login:', role);
        this.router.navigate(['/login']);
    }
  }
}
