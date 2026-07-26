import { inject } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';

/**
 * Role-based route guard factory.
 * 
 * Usage in routes:
 *   { path: 'hr/dashboard', ..., canActivate: [authGuard, roleGuard], data: { roles: ['HR', 'Admin'] } }
 * 
 * Reads the user's role from localStorage and checks it against the allowed roles
 * defined in the route's `data.roles` array. If unauthorized, redirects the user
 * to their correct dashboard based on their actual role.
 */
export const roleGuard: CanActivateFn = (route, state) => {
  const router = inject(Router);

  const storedUser = localStorage.getItem('user');
  if (!storedUser) {
    return router.createUrlTree(['/login']);
  }

  try {
    const user = JSON.parse(storedUser);
    const userRole: string = (user.role || '').toLowerCase();
    const allowedRoles: string[] = (route.data?.['roles'] || []).map((r: string) => r.toLowerCase());

    // If no roles are specified in route data, allow access (auth-only route)
    if (allowedRoles.length === 0) {
      return true;
    }

    // Check if the user's role is in the allowed list
    if (allowedRoles.includes(userRole)) {
      return true;
    }

    // Redirect unauthorized users to their correct dashboard
    // Circuit Breaker: Return false instead of redirecting to prevent infinite loops
    console.error(`RoleGuard Access Denied: User role '${userRole}' is not authorized for this route.`);
    return false;
  } catch {
    return false;
  }
};
