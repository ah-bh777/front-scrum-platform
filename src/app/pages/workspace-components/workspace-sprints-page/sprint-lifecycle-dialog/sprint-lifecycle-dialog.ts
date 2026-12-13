import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal
} from '@angular/core';

import { FormsModule } from '@angular/forms';

import {
  MAT_DIALOG_DATA,
  MatDialogModule,
  MatDialogRef
} from '@angular/material/dialog';

import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';

export type SprintLifecycleAction =
  'activate' | 'complete' | 'cancel';

export interface SprintLifecycleDialogData {
  action: SprintLifecycleAction;
  sprintId: number;
  sprintTitle: string;
  dureeJours?: number | null;
}

export type SprintLifecycleDialogResult =
  | {
      action: 'activate';
      dureeJours?: number;
    }
  | {
      action: 'complete' | 'cancel';
    };

@Component({
  selector: 'app-sprint-lifecycle-dialog',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    FormsModule,
    MatDialogModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule
  ],
  templateUrl: './sprint-lifecycle-dialog.html',
  styleUrl: './sprint-lifecycle-dialog.css'
})
export class SprintLifecycleDialog {

  readonly data = inject<SprintLifecycleDialogData>(
    MAT_DIALOG_DATA
  );

  private readonly dialogRef = inject(
    MatDialogRef<
      SprintLifecycleDialog,
      SprintLifecycleDialogResult | false
    >
  );

  readonly minDuration = 7;

  readonly defaultDuration = 14;

  readonly savedDuration =
    this.data.dureeJours ?? null;

  readonly hasSavedDuration =
    this.savedDuration !== null &&
    Number.isSafeInteger(this.savedDuration) &&
    this.savedDuration >= this.minDuration;

  readonly dureeJours = signal<number | null>(
    this.hasSavedDuration
      ? this.savedDuration
      : this.defaultDuration
  );

  readonly validDuration = computed(() => {

    const duration = this.dureeJours();

    return duration !== null &&
      Number.isSafeInteger(duration) &&
      duration >= this.minDuration;

  });

  readonly durationChanged = computed(() => {

    return this.hasSavedDuration &&
      this.dureeJours() !== this.savedDuration;

  });

  readonly usesSavedDuration = computed(() => {

    return this.hasSavedDuration &&
      this.validDuration() &&
      !this.durationChanged();

  });

  readonly canConfirm = computed(() => {

    return this.data.action !== 'activate' ||
      this.validDuration();

  });

  private readonly configurations = {

    activate: {
      title: 'Démarrer le sprint',
      icon: 'play_circle',
      message: this.hasSavedDuration
        ? 'Confirmez la durée configurée du sprint ou modifiez-la avant son démarrage.'
        : 'Définissez la durée du sprint en jours ouvrés, hors samedi et dimanche.',
      confirmLabel: 'Démarrer',
      cancelLabel: 'Annuler'
    },

    complete: {
      title: 'Terminer le sprint',
      icon: 'task_alt',
      message: 'Voulez-vous terminer ce sprint ? Cette action est définitive.',
      confirmLabel: 'Terminer',
      cancelLabel: 'Annuler'
    },

    cancel: {
      title: 'Annuler le sprint',
      icon: 'cancel',
      message: "Voulez-vous annuler ce sprint ? Son historique sera conservé, mais il ne pourra plus être réactivé.",
      confirmLabel: "Confirmer l'annulation",
      cancelLabel: 'Retour'
    }

  };

  readonly config = this.configurations[this.data.action];

  updateDuration(value: number | null): void {

    this.dureeJours.set(value);

  }

  resetDuration(): void {

    this.dureeJours.set(
      this.hasSavedDuration
        ? this.savedDuration
        : this.defaultDuration
    );

  }

  confirm(): void {

    if (!this.canConfirm()) {
      return;
    }

    const action = this.data.action;

    if (action === 'activate') {

      const duration = this.dureeJours();

      if (
        duration === null ||
        !Number.isSafeInteger(duration) ||
        duration < this.minDuration
      ) {
        return;
      }

      if (this.usesSavedDuration()) {

        this.dialogRef.close({
          action: 'activate'
        });

        return;

      }

      this.dialogRef.close({
        action: 'activate',
        dureeJours: duration
      });

      return;

    }

    this.dialogRef.close({
      action
    });

  }

  close(): void {

    this.dialogRef.close(false);

  }

}