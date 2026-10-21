import {
  Component,
  EventEmitter,
  Input,
  Output,
  signal
} from '@angular/core';

import { DatePipe } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';

import { UserProfile } from '../../../pages/workspace-components/models/user-profile.model';

type Section =
  | 'user'
  | 'workspaces'
  | 'invitations'
  | 'actions'
  | 'sessions'
  | 'notifications';

@Component({
  selector: 'app-profile-drawer',
  standalone: true,
  imports: [
    DatePipe,
    MatIconModule
  ],
  templateUrl: './profile-drawer.html',
  styleUrl: './profile-drawer.css'
})
export class ProfileDrawer {

  @Input({ required: true })
  profile!: UserProfile;

  @Output()
  close = new EventEmitter<void>();

  readonly sections = signal<Record<Section, boolean>>({
    user: true,
    workspaces: true,
    invitations: false,
    actions: false,
    sessions: false,
    notifications: false
  });

  toggle(section: Section): void {
    this.sections.update(current => ({
      ...current,
      [section]: !current[section]
    }));
  }

  isOpen(section: Section): boolean {
    return this.sections()[section];
  }

  closeDrawer(): void {
    this.close.emit();
  }
}