# Angular Concepts Used in EcoTrack Frontend

This document provides a comprehensive overview of the Angular concepts utilized in the EcoTrack frontend application, including detailed explanations and code examples straight from the codebase.

## 1. Standalone Components
The EcoTrack frontend is built using modern Angular's **Standalone Components** approach. This means components are independent and do not need to be declared in an `NgModule`. They directly import their dependencies.

**Explanation**: Standalone components simplify the Angular architecture by reducing the need for `NgModules`. Dependencies like other components, directives, or modules (like `CommonModule` or `ReactiveFormsModule`) are imported directly into the `@Component` decorator.

**Code Example (`login.component.ts`)**:
```typescript
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-login',
  standalone: true, // Indicates this is a standalone component
  imports: [CommonModule, ReactiveFormsModule, RouterModule], // Direct imports
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent {
  // Component Logic
}
```

## 2. Routing and Navigation
Angular Router is used to build a Single Page Application (SPA) with multiple views.

**Explanation**: 
- `Routes` array defines URL paths and their associated components.
- `RouterModule` provides directives like `routerLink` for navigation without reloading the page.
- Nested routing (`children`) is used for layouts (e.g., `CitizenLayoutComponent` having children like `CitizenDashboardComponent`).
- `redirectTo` is used for default paths.

**Code Example (`app.routes.ts`)**:
```typescript
export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  { 
    path: 'citizen', 
    component: CitizenLayoutComponent,
    canActivate: [authGuard], // Protecting the route
    data: { roles: ['CITIZEN'] }, // Passing static data to route
    children: [
      { path: 'dashboard', component: CitizenDashboardComponent },
      { path: 'report-issue', component: ReportIssueComponent },
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' }
    ]
  },
  { path: '', redirectTo: '/login', pathMatch: 'full' }
];
```

## 3. Route Guards
Guards prevent unauthorized access to specific routes. 

**Explanation**: The application uses a functional guard `CanActivateFn` (introduced in modern Angular versions) to check if a user is logged in and has the necessary roles before accessing a route.

**Code Example (`auth.guard.ts`)**:
```typescript
import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './auth.service';

export const authGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService); // Injecting dependency via inject()
  const router = inject(Router);
  
  const currentUser = authService.currentUserValue;
  if (currentUser) {
    if (route.data['roles'] && route.data['roles'].indexOf(currentUser.role) === -1) {
      router.navigate(['/']); // Role not authorized
      return false;
    }
    return true; // Authorized
  }

  // Not logged in, redirect to login
  router.navigate(['/login'], { queryParams: { returnUrl: state.url } });
  return false;
};
```

## 4. Services and Dependency Injection (DI)
Services are used to handle business logic, state management, and HTTP communication, promoting the DRY (Don't Repeat Yourself) principle.

**Explanation**: 
- Services are marked with `@Injectable({ providedIn: 'root' })`, making them singletons accessible application-wide.
- Dependencies are injected either through the `constructor()` or using the `inject()` function.

**Code Example (`login.component.ts`)**:
```typescript
export class LoginComponent {
  constructor(
    private formBuilder: FormBuilder, // Injected via constructor
    private router: Router,
    private authService: AuthService
  ) {
     // Usage of injected service
     const currentUser = this.authService.currentUserValue;
  }
}
```

## 5. Reactive Forms
Reactive Forms provide a model-driven approach to handling form inputs.

**Explanation**: 
- `FormGroup` represents the entire form, while `FormControl` represents individual inputs.
- `FormBuilder` is a syntactic sugar to easily create forms.
- Synchronous validators (`Validators.required`, `Validators.email`) are used for frontend validation.

**Code Example (`login.component.ts`)**:
```typescript
this.loginForm = this.formBuilder.group({
  email: ['', [Validators.required, Validators.email]], // Validators attached
  password: ['', Validators.required]
});

// Accessing controls in HTML:
// [formGroup]="loginForm"
// formControlName="email"
```

## 6. HTTP Interceptors
Interceptors sit between the application and the backend, intercepting outgoing HTTP requests or incoming responses.

**Explanation**: The application uses a functional `HttpInterceptorFn` to automatically attach the JWT Authorization token to the headers of every outgoing request if the user is authenticated.

**Code Example (`auth.interceptor.ts`)**:
```typescript
import { HttpInterceptorFn } from '@angular/common/http';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const storedUser = localStorage.getItem('currentUser');
  let token = null;
  if (storedUser) {
    try {
      token = JSON.parse(storedUser).token;
    } catch (e) {}
  }

  if (token) {
    const clonedReq = req.clone({ // Requests are immutable, so we clone and modify
      setHeaders: { Authorization: `Bearer ${token}` }
    });
    return next(clonedReq);
  }

  return next(req); // Pass request unchanged
};
```

## 7. RxJS (Observables & Subjects)
RxJS is a library for reactive programming using Observables, extensively used in Angular for asynchronous operations (like HTTP requests) and event handling.

**Explanation**: 
- `HttpClient` methods return `Observables`.
- Components `subscribe()` to these Observables to receive data.
- The `AuthService` likely uses `BehaviorSubject` to hold the current user state and emit changes to subscribers.

**Code Example (`login.component.ts`)**:
```typescript
this.authService.login(this.f['email'].value, this.f['password'].value)
  .subscribe({ // Subscribing to the Observable returned by login()
    next: (user) => {
      this.redirectByRole(user.role);
    },
    error: error => {
      this.error = error.error?.message;
      this.loading = false;
    }
  });
```

## 8. Data Binding & Structural Directives
Angular uses template syntax for dynamic rendering.

**Explanation**: 
- **Property Binding**: `[formGroup]="loginForm"` binds component property to an element attribute.
- **Event Binding**: `(ngSubmit)="onSubmit()"` listens to DOM events and calls component methods.
- **Interpolation**: `{{ error }}` displays component variables.
- **Structural Directives**: `*ngIf="error"` conditionally adds or removes elements from the DOM.

**Code Example (`login.component.html`)**:
```html
<form [formGroup]="loginForm" (ngSubmit)="onSubmit()" class="login-form">
  <div class="form-group">
    <input type="email" formControlName="email" />
    
    <!-- Conditional Rendering based on form validity -->
    <div *ngIf="submitted && f['email'].errors" class="invalid-feedback">
      <div *ngIf="f['email'].errors['required']">Email is required.</div>
    </div>
  </div>
  
  <button type="submit" [disabled]="loading">
    {{ loading ? 'Signing in...' : 'Sign in' }} <!-- Interpolation -->
  </button>
</form>
```

## Summary
The EcoTrack frontend leverages the latest Angular features (v15+) such as **Standalone Components** and **Functional Guards/Interceptors**, combined with robust established patterns like **Reactive Forms**, **RxJS Observables**, and **Dependency Injection** to create a secure, modular, and maintainable web application.
