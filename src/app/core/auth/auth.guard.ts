import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './auth.service';

export const authGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  
  const currentUser = authService.currentUserValue;
  if (currentUser) {
    // Check if route is restricted by role
    if (route.data['roles'] && route.data['roles'].indexOf(currentUser.role) === -1) {
      // Role not authorized so redirect to home page
      router.navigate(['/']);
      return false;
    }
    // Authorized so return true
    return true;
  }

  // Not logged in so redirect to login page with the return url
  router.navigate(['/login'], { queryParams: { returnUrl: state.url } });
  return false;
};
