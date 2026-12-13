import { Component, inject, signal } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { WorkspaceMember } from '../models/workspace-member.model';

@Component({
  selector: 'app-transfer-scrum-master-dialog',
  standalone: true,
  imports: [MatDialogModule, MatButtonModule, MatFormFieldModule, MatSelectModule],
  template: `
    <h2 mat-dialog-title>Transférer le rôle Scrum Master</h2>
    <mat-dialog-content>
      <p>Choisissez le membre qui deviendra Scrum Master de cet espace.</p>
      <mat-form-field appearance="outline" style="width:100%">
        <mat-label>Nouveau Scrum Master</mat-label>
        <mat-select [value]="selectedId()" (selectionChange)="selectedId.set($event.value)">
          @for (member of data.members; track member.utilisateurId) {
            <mat-option [value]="member.utilisateurId">{{ member.prenom }} {{ member.nom }} — {{ member.email }}</mat-option>
          }
        </mat-select>
      </mat-form-field>
      @if (selectedId() !== null) {
        <p style="color:#be185d;font-weight:600">Attention : après confirmation, vous deviendrez Membre et perdrez les droits Scrum Master dans cet espace. Cette action ne peut pas être annulée depuis votre compte.</p>
      }
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button [mat-dialog-close]="undefined">Annuler</button>
      <button mat-flat-button [disabled]="selectedId() === null" (click)="confirm()">Confirmer le transfert</button>
    </mat-dialog-actions>
  `
})
export class TransferScrumMasterDialogComponent {
  readonly data = inject<{ members: WorkspaceMember[] }>(MAT_DIALOG_DATA);
  private readonly dialogRef = inject(MatDialogRef<TransferScrumMasterDialogComponent>);
  readonly selectedId = signal<number | null>(null);
  confirm(): void {
    const id = this.selectedId();
    if (id !== null) this.dialogRef.close(id);
  }
}
