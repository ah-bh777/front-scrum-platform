
import { Component, inject, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { finalize } from 'rxjs';

import { AuthService } from '../../auth/auth.service';
import { WorkspaceService } from '../../workspaces/workspace.service';
import { CreateWorkspaceRequest } from '../../workspaces/workspace.model';

@Component({
  selector: 'app-create-workspace-dialog',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatDialogModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatIconModule
  ],
  templateUrl: './create-workspace-dialog.html',
  styleUrl: './create-workspace-dialog.css'
})
export class CreateWorkspaceDialog {

  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly workspaceService = inject(WorkspaceService);
  private readonly dialogRef = inject(MatDialogRef<CreateWorkspaceDialog>);

  readonly loading = signal(false);
  readonly error = signal('');

  readonly form = this.fb.nonNullable.group({
    nom: ['', Validators.required],
    nomEquipe: [''],
    capacite: [10, [Validators.required, Validators.min(1)]]
  });

  createWorkspace(): void {

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const utilisateurId = this.auth.userId();

    if (utilisateurId == null) {
      this.error.set('Utilisateur non connecté.');
      return;
    }

    const values = this.form.getRawValue();

    const nom = values.nom.trim();
    const nomEquipe = values.nomEquipe.trim();

    if (!nom) {
      this.form.controls.nom.setErrors({ required: true });
      this.form.controls.nom.markAsTouched();
      return;
    }

    if (!Number.isInteger(values.capacite) || values.capacite < 1) {
      this.form.controls.capacite.setErrors({ min: true });
      this.form.controls.capacite.markAsTouched();
      return;
    }

    const request: CreateWorkspaceRequest = {
      utilisateurId,
      nom,
      nomEquipe: nomEquipe || null,
      capacite: values.capacite
    };

    this.loading.set(true);
    this.error.set('');

    this.workspaceService.createWorkspace(request)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: workspace => {
          this.dialogRef.close(workspace);
        },
        error: (err: HttpErrorResponse) => {
          this.error.set(
            err.error?.message || 'Impossible de créer cet espace.'
          );
        }
      });
  }

  close(): void {
    this.dialogRef.close();
  }
}
