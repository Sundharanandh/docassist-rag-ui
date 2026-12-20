import { Component, inject, input } from '@angular/core';

import { AuthService } from '../../core/services/auth.service';

import {
  LucideAngularModule,
  Files,
  LogOut,
  BookOpen
} from 'lucide-angular';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [LucideAngularModule],
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.scss'
})
export class SidebarComponent {

  private readonly authService = inject(AuthService);

  username = input<string>('');

  documentCount = input<number>(0);

  readonly filesIcon = Files;

  readonly logoutIcon = LogOut;

  readonly logoIcon = BookOpen;

  logout(): void {

    this.authService.logout();
  }
}