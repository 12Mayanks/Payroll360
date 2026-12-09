import { Component, input, output } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import {
  LucideDynamicIcon,
  LucideLayers,
  LucidePanelLeftClose,
  LucidePanelLeftOpen,
  LucideX,
} from '@lucide/angular';
import { workspacePages } from '../../core/config/workspace';

@Component({
  selector: 'app-sidebar',
  imports: [
    RouterLink,
    RouterLinkActive,
    LucideDynamicIcon,
    LucideLayers,
    LucideX,
    LucidePanelLeftClose,
    LucidePanelLeftOpen,
  ],
  templateUrl: './sidebar.html',
})
export class Sidebar {
  readonly compact = input(false);
  readonly mobile = input(false);
  readonly toggle = output<void>();
  readonly navigate = output<void>();
  protected readonly groups = ['Workspace', 'Payroll', 'Payslips', 'Administration'].map(
    (name) => ({
      name,
      pages: workspacePages.filter((page) => page.group === name),
    }),
  );
}
