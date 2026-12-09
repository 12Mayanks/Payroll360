import {
  Component,
  effect,
  DOCUMENT,
  ElementRef,
  HostListener,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { filter } from 'rxjs';
import { WorkspacePage, workspacePages } from '../../core/config/workspace';
import { Sidebar } from './sidebar';
import { WorkspaceHeader } from './header';

import { AuthService } from '../../core/auth/auth';

@Component({
  imports: [RouterOutlet, Sidebar, WorkspaceHeader],
  templateUrl: './app-shell.html',
})
export class AppShell {
  private readonly router = inject(Router);
  private readonly document = inject(DOCUMENT);
  private readonly drawer = viewChild<ElementRef<HTMLDialogElement>>('drawer');
  protected readonly compact = signal(false);
  protected readonly page = signal<WorkspacePage>(workspacePages[0]);

  readonly auth = inject(AuthService);
  constructor() {
    effect(() => {
      const status = this.auth.status();
      if (status !== 'owner' && status !== 'checking')
        void this.router.navigate(['/login'], { replaceUrl: true });
    });
    this.router.events
      .pipe(
        filter((event) => event instanceof NavigationEnd),
        takeUntilDestroyed(),
      )
      .subscribe(() => {
        const current: WorkspacePage | undefined =
          this.router.routerState.snapshot.root.firstChild?.firstChild?.data['page'];
        if (current) this.page.set(current);
        this.closeDrawer();
        this.document.getElementById('main-content')?.focus();
      });
  }

  protected openDrawer(): void {
    this.drawer()?.nativeElement.showModal();
  }

  protected closeDrawer(): void {
    const dialog = this.drawer()?.nativeElement;
    if (dialog?.open) dialog.close();
  }

  @HostListener('window:resize')
  protected onResize(): void {
    if (window.innerWidth >= 1024) this.closeDrawer();
  }
}
