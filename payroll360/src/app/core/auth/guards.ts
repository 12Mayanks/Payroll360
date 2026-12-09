import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './auth';
import { workspacePages } from '../config/workspace';

export function internalPath(value: string | null): string {
  return workspacePages.some((page) => '/' + page.path === value) ? value! : '/dashboard';
}

export const ownerGuard: CanActivateFn = async (_route, state) => {
  const router = inject(Router),
    auth = inject(AuthService);
  return (
    (await auth.settled()) === 'owner' ||
    router.createUrlTree(['/login'], {
      queryParams: { next: internalPath(state.url.split('?')[0]) },
    })
  );
};
export const guestGuard: CanActivateFn = async (route) => {
  const router = inject(Router),
    auth = inject(AuthService);
  return (
    (await auth.settled()) !== 'owner' ||
    router.parseUrl(internalPath(route.queryParamMap.get('next')))
  );
};
