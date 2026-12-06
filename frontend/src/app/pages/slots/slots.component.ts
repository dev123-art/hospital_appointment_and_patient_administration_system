import { Component, OnInit, ViewChild, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { ClinicApiService } from '../../services/clinic-api.service';
import { AvailabilitySlot, Doctor, SlotStatus } from '../../models/clinic.models';
import { StatusBadgeComponent } from '../../components/status-badge/status-badge.component';
import { ConfirmDialogComponent } from '../../components/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-slots',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, StatusBadgeComponent, ConfirmDialogComponent],
  template: `
    <div class="page-header">
      <div>
        <h1>Doctor Availability Slot Management</h1>
        <p class="page-subtitle">Define, block, or remove doctor consultation slots. Overlapping slots for the same doctor and date are rejected.</p>
      </div>
    </div>

    @if (feedbackMessage()) {
      <div class="alert" [class.alert-success]="!isError()" [class.alert-error]="isError()" role="status" aria-live="polite">
        {{ feedbackMessage() }}
      </div>
    }

    <section class="card" aria-labelledby="slot-form-title">
      <h2 id="slot-form-title" class="card-title">
        {{ editingSlotId() ? 'Edit Availability Slot' : 'Create Availability Slot' }}
      </h2>
      <form [formGroup]="slotForm" (ngSubmit)="saveSlot()" aria-labelledby="slot-form-title" novalidate>
        <div class="form-grid">
          <div class="field">
            <label for="slot-doctor">Doctor <span aria-hidden="true">*</span></label>
            <select id="slot-doctor" formControlName="doctorId"
                    [attr.aria-invalid]="invalid('doctorId')" aria-describedby="slot-doc-err">
              <option [ngValue]="null">Select active doctor...</option>
              @for (doc of doctors(); track doc.doctorId) {
                <option [ngValue]="doc.doctorId">{{ doc.fullName }} ({{ doc.departmentName }})</option>
              }
            </select>
            @if (invalid('doctorId')) {
              <span id="slot-doc-err" class="field-error">Please select a doctor.</span>
            }
          </div>

          <div class="field">
            <label for="slot-date">Slot Date <span aria-hidden="true">*</span></label>
            <input id="slot-date" type="date" formControlName="slotDate"
                   [attr.aria-invalid]="invalid('slotDate')" aria-describedby="slot-date-err" />
            @if (invalid('slotDate')) {
              <span id="slot-date-err" class="field-error">Slot date is required.</span>
            }
          </div>

          <div class="field">
            <label for="slot-start">Start Time <span aria-hidden="true">*</span></label>
            <input id="slot-start" type="time" formControlName="startTime"
                   [attr.aria-invalid]="invalid('startTime')" aria-describedby="slot-start-err" />
            @if (invalid('startTime')) {
              <span id="slot-start-err" class="field-error">Start time is required.</span>
            }
          </div>

          <div class="field">
            <label for="slot-end">End Time <span aria-hidden="true">*</span></label>
            <input id="slot-end" type="time" formControlName="endTime"
                   [attr.aria-invalid]="invalid('endTime') || timeOrderInvalid()" aria-describedby="slot-end-err" />
            @if (invalid('endTime') || timeOrderInvalid()) {
              <span id="slot-end-err" class="field-error">End time must be after start time.</span>
            }
          </div>

          <div class="field">
            <label for="slot-status">Status</label>
            <select id="slot-status" formControlName="slotStatus">
              <option value="AVAILABLE">AVAILABLE</option>
              <option value="BLOCKED">BLOCKED</option>
            </select>
          </div>
        </div>

        <div class="form-actions">
          <button type="submit" class="btn btn-primary" [disabled]="submitting()">
            {{ editingSlotId() ? 'Save Slot Changes' : 'Add Availability Slot' }}
          </button>
          @if (editingSlotId()) {
            <button type="button" class="btn btn-secondary" (click)="resetForm()">Cancel Edit</button>
          }
        </div>
      </form>
    </section>

    <section class="card" aria-labelledby="slot-list-title">
      <h2 id="slot-list-title" class="card-title">Slot Calendar &amp; List</h2>

      <search>
        <form class="filter-bar" (ngSubmit)="loadSlots()">
          <div class="field">
            <label for="filter-slot-doc">Doctor</label>
            <select id="filter-slot-doc" [(ngModel)]="filterDoctorId" name="filterDoctorId">
              <option [ngValue]="undefined">All Doctors</option>
              @for (doc of doctors(); track doc.doctorId) {
                <option [ngValue]="doc.doctorId">{{ doc.fullName }}</option>
              }
            </select>
          </div>
          <div class="field">
            <label for="filter-slot-date">Date</label>
            <input id="filter-slot-date" type="date" [(ngModel)]="filterDate" name="filterDate" />
          </div>
          <div class="field">
            <label for="filter-slot-status">Status</label>
            <select id="filter-slot-status" [(ngModel)]="filterStatus" name="filterStatus">
              <option [ngValue]="undefined">All Statuses</option>
              <option value="AVAILABLE">AVAILABLE</option>
              <option value="BOOKED">BOOKED</option>
              <option value="BLOCKED">BLOCKED</option>
            </select>
          </div>
          <button type="submit" class="btn btn-secondary">Filter Slots</button>
          <button type="button" class="btn btn-secondary" (click)="clearFilters()">Reset</button>
        </form>
      </search>

      <div tabindex="0" role="region" aria-labelledby="slot-table-caption" class="table-wrapper">
        <table class="data-table">
          <caption id="slot-table-caption">Availability Slots ({{ slots().length }})</caption>
          <thead>
            <tr>
              <th>Date</th>
              <th>Time Window</th>
              <th>Doctor</th>
              <th>Department</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            @for (s of slots(); track s.slotId) {
              <tr>
                <th scope="row">{{ s.slotDate }}</th>
                <td data-label="Time">{{ s.startTime.slice(0, 5) }} - {{ s.endTime.slice(0, 5) }}</td>
                <td data-label="Doctor">{{ s.doctorName }} ({{ s.doctorCode }})</td>
                <td data-label="Department">{{ s.departmentName }}</td>
                <td data-label="Status"><app-status-badge [status]="s.slotStatus" /></td>
                <td data-label="Actions" class="actions-cell">
                  <button type="button" class="btn btn-secondary btn-sm"
                          [disabled]="s.slotStatus === 'BOOKED'"
                          (click)="editSlot(s)">Edit</button>
                  <button type="button" class="btn btn-danger btn-sm"
                          [disabled]="s.slotStatus === 'BOOKED'"
                          (click)="confirmDelete(s)">Delete</button>
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </section>

    <app-confirm-dialog
      #confirmDialog
      title="Delete Availability Slot"
      [message]="confirmMessage()"
      confirmLabel="Delete Slot"
      (confirmed)="executePendingDelete()" />
  `
})
export class SlotsComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly api = inject(ClinicApiService);

  @ViewChild('confirmDialog') confirmDialog!: ConfirmDialogComponent;

  doctors = signal<Doctor[]>([]);
  slots = signal<AvailabilitySlot[]>([]);
  editingSlotId = signal<number | null>(null);
  submitting = signal(false);
  feedbackMessage = signal('');
  isError = signal(false);
  confirmMessage = signal('');
  private pendingDeleteId: number | null = null;

  filterDoctorId?: number;
  filterDate = '';
  filterStatus?: SlotStatus;

  slotForm = this.fb.group({
    doctorId: [null as number | null, [Validators.required]],
    slotDate: [new Date().toISOString().slice(0, 10), [Validators.required]],
    startTime: ['09:00', [Validators.required]],
    endTime: ['09:30', [Validators.required]],
    slotStatus: ['AVAILABLE' as SlotStatus]
  });

  ngOnInit(): void {
    this.api.getDoctors({ active: true }).subscribe({
      next: (data) => this.doctors.set(data),
      error: (err) => this.showMessage(this.api.extractError(err), true)
    });
    this.loadSlots();
  }

  loadSlots(): void {
    this.api.getSlots({
      doctorId: this.filterDoctorId,
      date: this.filterDate || undefined,
      status: this.filterStatus
    }).subscribe({
      next: (data) => this.slots.set(data),
      error: (err) => this.showMessage(this.api.extractError(err), true)
    });
  }

  clearFilters(): void {
    this.filterDoctorId = undefined;
    this.filterDate = '';
    this.filterStatus = undefined;
    this.loadSlots();
  }

  invalid(name: string): boolean {
    const c = this.slotForm.get(name);
    return !!(c && c.invalid && (c.dirty || c.touched));
  }

  timeOrderInvalid(): boolean {
    const start = this.slotForm.get('startTime')?.value;
    const end = this.slotForm.get('endTime')?.value;
    return !!(start && end && end <= start);
  }

  saveSlot(): void {
    if (this.slotForm.invalid || this.timeOrderInvalid()) {
      this.slotForm.markAllAsTouched();
      return;
    }
    this.submitting.set(true);
    const v = this.slotForm.getRawValue();
    const toTime = (t: string) => (t.length === 5 ? `${t}:00` : t);
    const payload = {
      doctorId: v.doctorId!,
      slotDate: v.slotDate!,
      startTime: toTime(v.startTime!),
      endTime: toTime(v.endTime!),
      slotStatus: v.slotStatus ?? 'AVAILABLE'
    };

    const req$ = this.editingSlotId()
      ? this.api.updateSlot(this.editingSlotId()!, payload)
      : this.api.createSlot(payload);

    req$.subscribe({
      next: () => {
        this.submitting.set(false);
        this.showMessage(this.editingSlotId() ? 'Slot updated.' : 'Availability slot created.', false);
        this.resetForm();
        this.loadSlots();
      },
      error: (err) => {
        this.submitting.set(false);
        this.showMessage(this.api.extractError(err), true);
      }
    });
  }

  editSlot(s: AvailabilitySlot): void {
    this.editingSlotId.set(s.slotId);
    this.slotForm.patchValue({
      doctorId: s.doctorId,
      slotDate: s.slotDate,
      startTime: s.startTime.slice(0, 5),
      endTime: s.endTime.slice(0, 5),
      slotStatus: s.slotStatus === 'BOOKED' ? 'AVAILABLE' : s.slotStatus
    });
  }

  resetForm(): void {
    this.editingSlotId.set(null);
    this.slotForm.reset({
      doctorId: null,
      slotDate: new Date().toISOString().slice(0, 10),
      startTime: '09:00',
      endTime: '09:30',
      slotStatus: 'AVAILABLE'
    });
  }

  confirmDelete(s: AvailabilitySlot): void {
    this.pendingDeleteId = s.slotId;
    this.confirmMessage.set(`Delete slot ${s.slotDate} (${s.startTime.slice(0,5)} - ${s.endTime.slice(0,5)}) for ${s.doctorName}?`);
    this.confirmDialog.open();
  }

  executePendingDelete(): void {
    if (this.pendingDeleteId === null) return;
    this.api.deleteSlot(this.pendingDeleteId).subscribe({
      next: (res) => {
        this.showMessage(res.message, false);
        this.loadSlots();
      },
      error: (err) => this.showMessage(this.api.extractError(err), true)
    });
    this.pendingDeleteId = null;
  }

  private showMessage(msg: string, error: boolean): void {
    this.feedbackMessage.set(msg);
    this.isError.set(error);
  }
}
