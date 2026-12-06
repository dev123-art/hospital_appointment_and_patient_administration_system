import { Component, ElementRef, EventEmitter, Input, Output, ViewChild } from '@angular/core';

@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  template: `
    <dialog #dialogRef aria-labelledby="confirm-dialog-title" (close)="onDialogClose()">
      <h1 id="confirm-dialog-title" class="dialog-title">{{ title }}</h1>
      <p class="dialog-message">{{ message }}</p>
      <form method="dialog" class="dialog-actions">
        <button type="submit" value="cancel" class="btn btn-secondary" autofocus>
          {{ cancelLabel }}
        </button>
        <button type="submit" value="confirm" class="btn" [class.btn-danger]="destructive" [class.btn-primary]="!destructive">
          {{ confirmLabel }}
        </button>
      </form>
    </dialog>
  `,
  styles: [`
    .dialog-title { margin: 0 0 0.5rem; font-size: 1.2rem; }
    .dialog-message { margin: 0 0 1.25rem; color: var(--text-muted); }
    .dialog-actions { display: flex; justify-content: flex-end; gap: 0.75rem; }
  `]
})
export class ConfirmDialogComponent {
  @ViewChild('dialogRef') dialogRef!: ElementRef<HTMLDialogElement>;

  @Input() title = 'Confirm Action';
  @Input() message = 'Are you sure you want to proceed?';
  @Input() confirmLabel = 'Confirm';
  @Input() cancelLabel = 'Cancel';
  @Input() destructive = true;

  @Output() confirmed = new EventEmitter<void>();
  @Output() cancelled = new EventEmitter<void>();

  open(): void {
    this.dialogRef.nativeElement.returnValue = '';
    this.dialogRef.nativeElement.showModal();
  }

  onDialogClose(): void {
    const dialog = this.dialogRef.nativeElement;
    const val = dialog.returnValue;
    dialog.returnValue = '';
    if (val === 'confirm') {
      this.confirmed.emit();
    } else {
      this.cancelled.emit();
    }
  }
}
