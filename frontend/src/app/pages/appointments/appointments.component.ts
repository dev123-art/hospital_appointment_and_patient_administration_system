import { Component, ElementRef, OnInit, ViewChild, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { ClinicApiService } from '../../services/clinic-api.service';
import { Appointment, AppointmentStatus, AvailabilitySlot, Doctor, Patient } from '../../models/clinic.models';
import { StatusBadgeComponent } from '../../components/status-badge/status-badge.component';
import { ConfirmDialogComponent } from '../../components/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-appointments',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, StatusBadgeComponent, ConfirmDialogComponent],
  template: `
    <div class="page-header">
      <div>
        <h1>Appointments &amp; Daily Doctor-wise Schedule</h1>
        <p class="page-subtitle">Book, reschedule, cancel, and inspect outpatient appointments with double-booking prevention.</p>
      </div>
    </div>

    @if (feedbackMessage()) {
      <div class="alert" [class.alert-success]="!isError()" [class.alert-error]="isError()" role="status" aria-live="polite">
        {{ feedbackMessage() }}
      </div>
    }

    <!-- Book Appointment Form -->
    <section class="card" aria-labelledby="book-appt-title">
      <h2 id="book-appt-title" class="card-title">Book New Appointment</h2>
      <form [formGroup]="bookingForm" (ngSubmit)="bookAppointment()" aria-labelledby="book-appt-title" novalidate>
        <div class="form-grid">
          <div class="field">
            <label for="book-patient">Patient <span aria-hidden="true">*</span></label>
            <select id="book-patient" formControlName="patientId"
                    [attr.aria-invalid]="invalid('patientId')" aria-describedby="book-pat-err">
              <option [ngValue]="null">Select active patient...</option>
              @for (p of patients(); track p.patientId) {
                <option [ngValue]="p.patientId">{{ p.fullName }} ({{ p.patientCode }} · {{ p.phone }})</option>
              }
            </select>
            @if (invalid('patientId')) {
              <span id="book-pat-err" class="field-error">Patient is required.</span>
            }
          </div>

          <div class="field">
            <label for="book-doctor">Doctor <span aria-hidden="true">*</span></label>
            <select id="book-doctor" formControlName="doctorId" (change)="onBookingDoctorOrDateChange()"
                    [attr.aria-invalid]="invalid('doctorId')" aria-describedby="book-doc-err">
              <option [ngValue]="null">Select active doctor...</option>
              @for (d of doctors(); track d.doctorId) {
                <option [ngValue]="d.doctorId">{{ d.fullName }} — {{ d.departmentName }}</option>
              }
            </select>
            @if (invalid('doctorId')) {
              <span id="book-doc-err" class="field-error">Doctor is required.</span>
            }
          </div>

          <div class="field">
            <label for="book-date">Date (Optional Filter)</label>
            <input id="book-date" type="date" formControlName="appointmentDate" (change)="onBookingDoctorOrDateChange()" />
          </div>

          <div class="field">
            <label for="book-slot">Available Slot <span aria-hidden="true">*</span></label>
            <select id="book-slot" formControlName="slotId"
                    [attr.aria-invalid]="invalid('slotId')" aria-describedby="book-slot-err">
              <option [ngValue]="null">
                {{ availableBookingSlots().length ? 'Select available slot...' : 'No available slots for selection' }}
              </option>
              @for (s of availableBookingSlots(); track s.slotId) {
                <option [ngValue]="s.slotId">{{ s.slotDate }} · {{ s.startTime.slice(0,5) }} - {{ s.endTime.slice(0,5) }}</option>
              }
            </select>
            @if (invalid('slotId')) {
              <span id="book-slot-err" class="field-error">Available slot is required.</span>
            }
          </div>

          <div class="field" style="grid-column: 1 / -1;">
            <label for="book-reason">Administrative Reason for Visit <span aria-hidden="true">*</span></label>
            <input id="book-reason" type="text" formControlName="reasonForVisit" maxlength="255"
                   placeholder="e.g. New registration, Routine follow-up, Consultation scheduling"
                   [attr.aria-invalid]="invalid('reasonForVisit')" aria-describedby="book-reason-err" />
            @if (invalid('reasonForVisit')) {
              <span id="book-reason-err" class="field-error">Reason for visit is required (3–255 chars).</span>
            }
          </div>
        </div>

        <div class="form-actions">
          <button type="submit" class="btn btn-primary" [disabled]="submitting()">Book Appointment</button>
        </div>
      </form>
    </section>

    <!-- Daily Doctor-wise Schedule & Appointment List -->
    <section class="card" aria-labelledby="schedule-title">
      <h2 id="schedule-title" class="card-title">Daily Doctor-wise Schedule &amp; Appointments</h2>

      <search>
        <form class="filter-bar" (ngSubmit)="loadAppointments()">
          <div class="field">
            <label for="flt-date">Schedule Date</label>
            <input id="flt-date" type="date" [(ngModel)]="filterDate" name="filterDate" />
          </div>
          <div class="field">
            <label for="flt-doc">Doctor</label>
            <select id="flt-doc" [(ngModel)]="filterDoctorId" name="filterDoctorId">
              <option [ngValue]="undefined">All Doctors</option>
              @for (d of doctors(); track d.doctorId) {
                <option [ngValue]="d.doctorId">{{ d.fullName }}</option>
              }
            </select>
          </div>
          <div class="field">
            <label for="flt-status">Status</label>
            <select id="flt-status" [(ngModel)]="filterStatus" name="filterStatus">
              <option [ngValue]="undefined">All Statuses</option>
              <option value="SCHEDULED">SCHEDULED</option>
              <option value="RESCHEDULED">RESCHEDULED</option>
              <option value="COMPLETED">COMPLETED</option>
              <option value="CANCELLED">CANCELLED</option>
            </select>
          </div>
          <button type="submit" class="btn btn-secondary">Apply Filters</button>
          <button type="button" class="btn btn-secondary" (click)="showAllDates()">All Dates</button>
        </form>
      </search>

      @if (groupedByDoctor().length === 0) {
        <p class="page-subtitle">No appointments match the current filter.</p>
      } @else {
        @for (group of groupedByDoctor(); track group.doctorId) {
          <div style="margin-block-end: 1.25rem;">
            <h3 style="margin: 0 0 0.5rem; font-size: 1rem; color: var(--primary);">
              {{ group.doctorName }} · {{ group.departmentName }} ({{ group.items.length }})
            </h3>
            <div tabindex="0" role="region" [attr.aria-label]="'Schedule for ' + group.doctorName" class="table-wrapper">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>Appt #</th>
                    <th>Date &amp; Time</th>
                    <th>Patient</th>
                    <th>Reason for Visit</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  @for (a of group.items; track a.appointmentId) {
                    <tr>
                      <th scope="row">{{ a.appointmentNumber }}</th>
                      <td data-label="Date & Time">{{ a.appointmentDate }} · {{ a.startTime.slice(0,5) }} - {{ a.endTime.slice(0,5) }}</td>
                      <td data-label="Patient">{{ a.patientName }} ({{ a.patientCode }})<br /><small>{{ a.patientPhone }}</small></td>
                      <td data-label="Reason">{{ a.reasonForVisit }}</td>
                      <td data-label="Status"><app-status-badge [status]="a.status" /></td>
                      <td data-label="Actions" class="actions-cell">
                        <button type="button" class="btn btn-secondary btn-sm" (click)="openDetail(a)">Details</button>
                        @if (a.status === 'SCHEDULED' || a.status === 'RESCHEDULED') {
                          <button type="button" class="btn btn-secondary btn-sm" (click)="openReschedule(a)">Reschedule</button>
                          <button type="button" class="btn btn-secondary btn-sm" (click)="markCompleted(a)">Complete</button>
                          <button type="button" class="btn btn-danger btn-sm" (click)="confirmCancel(a)">Cancel</button>
                        }
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </div>
        }
      }
    </section>

    <!-- Detail Dialog -->
    <dialog #detailDialog aria-labelledby="detail-dialog-title">
      <h1 id="detail-dialog-title" style="margin: 0 0 0.75rem; font-size: 1.2rem;">
        Appointment {{ selectedAppointment()?.appointmentNumber }}
      </h1>
      @if (selectedAppointment(); as a) {
        <dl style="display: grid; grid-template-columns: auto 1fr; gap: 0.45rem 1rem; margin: 0 0 1.25rem;">
          <dt style="font-weight: 600;">Status</dt><dd style="margin: 0;"><app-status-badge [status]="a.status" /></dd>
          <dt style="font-weight: 600;">Patient</dt><dd style="margin: 0;">{{ a.patientName }} ({{ a.patientCode }}, {{ a.patientPhone }})</dd>
          <dt style="font-weight: 600;">Doctor</dt><dd style="margin: 0;">{{ a.doctorName }} ({{ a.doctorCode }})</dd>
          <dt style="font-weight: 600;">Department</dt><dd style="margin: 0;">{{ a.departmentName }}</dd>
          <dt style="font-weight: 600;">Date &amp; Time</dt><dd style="margin: 0;">{{ a.appointmentDate }} · {{ a.startTime.slice(0,5) }} - {{ a.endTime.slice(0,5) }}</dd>
          <dt style="font-weight: 600;">Reason</dt><dd style="margin: 0;">{{ a.reasonForVisit }}</dd>
        </dl>
      }
      <form method="dialog" style="display: flex; justify-content: flex-end;">
        <button type="submit" class="btn btn-secondary" autofocus>Close</button>
      </form>
    </dialog>

    <!-- Reschedule Dialog -->
    <dialog #rescheduleDialog aria-labelledby="resched-dialog-title">
      <h1 id="resched-dialog-title" style="margin: 0 0 0.75rem; font-size: 1.2rem;">
        Reschedule {{ selectedAppointment()?.appointmentNumber }}
      </h1>
      <form [formGroup]="rescheduleForm" (ngSubmit)="submitReschedule()" novalidate>
        <div class="field">
          <label for="resched-doctor">Doctor</label>
          <select id="resched-doctor" formControlName="newDoctorId" (change)="loadRescheduleSlots()">
            @for (d of doctors(); track d.doctorId) {
              <option [ngValue]="d.doctorId">{{ d.fullName }} — {{ d.departmentName }}</option>
            }
          </select>
        </div>
        <div class="field">
          <label for="resched-slot">New Available Slot <span aria-hidden="true">*</span></label>
          <select id="resched-slot" formControlName="newSlotId" autofocus>
            <option [ngValue]="null">Select new available slot...</option>
            @for (s of availableRescheduleSlots(); track s.slotId) {
              <option [ngValue]="s.slotId">{{ s.slotDate }} · {{ s.startTime.slice(0,5) }} - {{ s.endTime.slice(0,5) }}</option>
            }
          </select>
        </div>
        <div class="field">
          <label for="resched-reason">Updated Reason (Optional)</label>
          <input id="resched-reason" type="text" formControlName="reasonForVisit" maxlength="255" />
        </div>
        <div class="form-actions" style="justify-content: flex-end;">
          <button type="button" class="btn btn-secondary" (click)="closeReschedule()">Cancel</button>
          <button type="submit" class="btn btn-primary" [disabled]="rescheduleForm.invalid || submitting()">
            Confirm Reschedule
          </button>
        </div>
      </form>
    </dialog>

    <app-confirm-dialog
      #cancelDialog
      title="Cancel Appointment"
      [message]="cancelMessage()"
      confirmLabel="Cancel Appointment"
      cancelLabel="Keep Appointment"
      (confirmed)="executeCancel()" />
  `
})
export class AppointmentsComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly api = inject(ClinicApiService);

  @ViewChild('detailDialog') detailDialog!: ElementRef<HTMLDialogElement>;
  @ViewChild('rescheduleDialog') rescheduleDialog!: ElementRef<HTMLDialogElement>;
  @ViewChild('cancelDialog') cancelDialog!: ConfirmDialogComponent;

  patients = signal<Patient[]>([]);
  doctors = signal<Doctor[]>([]);
  availableBookingSlots = signal<AvailabilitySlot[]>([]);
  availableRescheduleSlots = signal<AvailabilitySlot[]>([]);
  appointments = signal<Appointment[]>([]);
  selectedAppointment = signal<Appointment | null>(null);

  submitting = signal(false);
  feedbackMessage = signal('');
  isError = signal(false);
  cancelMessage = signal('');
  private pendingCancelId: number | null = null;

  filterDate = new Date().toISOString().slice(0, 10);
  filterDoctorId?: number;
  filterStatus?: AppointmentStatus;

  groupedByDoctor = computed(() => {
    const map = new Map<number, { doctorId: number; doctorName: string; departmentName: string; items: Appointment[] }>();
    for (const a of this.appointments()) {
      let grp = map.get(a.doctorId);
      if (!grp) {
        grp = { doctorId: a.doctorId, doctorName: a.doctorName, departmentName: a.departmentName, items: [] };
        map.set(a.doctorId, grp);
      }
      grp.items.push(a);
    }
    return Array.from(map.values());
  });

  bookingForm = this.fb.group({
    patientId: [null as number | null, [Validators.required]],
    doctorId: [null as number | null, [Validators.required]],
    appointmentDate: [new Date().toISOString().slice(0, 10)],
    slotId: [null as number | null, [Validators.required]],
    reasonForVisit: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(255)]]
  });

  rescheduleForm = this.fb.group({
    newDoctorId: [null as number | null, [Validators.required]],
    newSlotId: [null as number | null, [Validators.required]],
    reasonForVisit: ['']
  });

  ngOnInit(): void {
    this.api.getPatients({ active: true }).subscribe({
      next: (data) => this.patients.set(data),
      error: (err) => this.showMessage(this.api.extractError(err), true)
    });
    this.api.getDoctors({ active: true }).subscribe({
      next: (data) => this.doctors.set(data),
      error: (err) => this.showMessage(this.api.extractError(err), true)
    });
    this.loadAppointments();
  }

  onBookingDoctorOrDateChange(): void {
    const docId = this.bookingForm.get('doctorId')?.value;
    const date = this.bookingForm.get('appointmentDate')?.value || undefined;
    this.bookingForm.patchValue({ slotId: null });
    if (!docId) {
      this.availableBookingSlots.set([]);
      return;
    }
    this.api.getSlots({ doctorId: docId, date, status: 'AVAILABLE' }).subscribe({
      next: (slots) => this.availableBookingSlots.set(slots),
      error: (err) => this.showMessage(this.api.extractError(err), true)
    });
  }

  loadAppointments(): void {
    this.api.getAppointments({
      doctorId: this.filterDoctorId,
      date: this.filterDate || undefined,
      status: this.filterStatus
    }).subscribe({
      next: (data) => this.appointments.set(data),
      error: (err) => this.showMessage(this.api.extractError(err), true)
    });
  }

  showAllDates(): void {
    this.filterDate = '';
    this.loadAppointments();
  }

  invalid(name: string): boolean {
    const c = this.bookingForm.get(name);
    return !!(c && c.invalid && (c.dirty || c.touched));
  }

  bookAppointment(): void {
    if (this.bookingForm.invalid) {
      this.bookingForm.markAllAsTouched();
      return;
    }
    this.submitting.set(true);
    const v = this.bookingForm.getRawValue();
    this.api.bookAppointment({
      patientId: v.patientId!,
      doctorId: v.doctorId!,
      slotId: v.slotId!,
      appointmentDate: v.appointmentDate || undefined,
      reasonForVisit: v.reasonForVisit!
    }).subscribe({
      next: (created) => {
        this.submitting.set(false);
        this.showMessage(`Appointment ${created.appointmentNumber} booked successfully.`, false);
        this.bookingForm.patchValue({ slotId: null, reasonForVisit: '' });
        this.onBookingDoctorOrDateChange();
        this.filterDate = created.appointmentDate;
        this.loadAppointments();
      },
      error: (err) => {
        this.submitting.set(false);
        this.showMessage(this.api.extractError(err), true);
      }
    });
  }

  openDetail(a: Appointment): void {
    this.selectedAppointment.set(a);
    this.detailDialog.nativeElement.showModal();
  }

  openReschedule(a: Appointment): void {
    this.selectedAppointment.set(a);
    this.rescheduleForm.patchValue({
      newDoctorId: a.doctorId,
      newSlotId: null,
      reasonForVisit: a.reasonForVisit
    });
    this.loadRescheduleSlots();
    this.rescheduleDialog.nativeElement.showModal();
  }

  loadRescheduleSlots(): void {
    const docId = this.rescheduleForm.get('newDoctorId')?.value;
    this.rescheduleForm.patchValue({ newSlotId: null });
    if (!docId) {
      this.availableRescheduleSlots.set([]);
      return;
    }
    this.api.getSlots({ doctorId: docId, status: 'AVAILABLE' }).subscribe({
      next: (slots) => this.availableRescheduleSlots.set(slots),
      error: (err) => this.showMessage(this.api.extractError(err), true)
    });
  }

  closeReschedule(): void {
    this.rescheduleDialog.nativeElement.close();
  }

  submitReschedule(): void {
    const appt = this.selectedAppointment();
    if (!appt || this.rescheduleForm.invalid) return;
    this.submitting.set(true);
    const v = this.rescheduleForm.getRawValue();
    this.api.rescheduleAppointment(appt.appointmentId, {
      newDoctorId: v.newDoctorId ?? undefined,
      newSlotId: v.newSlotId!,
      reasonForVisit: v.reasonForVisit?.trim() ? v.reasonForVisit.trim() : undefined
    }).subscribe({
      next: (updated) => {
        this.submitting.set(false);
        this.closeReschedule();
        this.showMessage(`Appointment ${updated.appointmentNumber} rescheduled; old slot released and new slot reserved.`, false);
        this.onBookingDoctorOrDateChange();
        this.loadAppointments();
      },
      error: (err) => {
        this.submitting.set(false);
        this.showMessage(this.api.extractError(err), true);
      }
    });
  }

  markCompleted(a: Appointment): void {
    this.api.completeAppointment(a.appointmentId).subscribe({
      next: (updated) => {
        this.showMessage(`Appointment ${updated.appointmentNumber} marked COMPLETED.`, false);
        this.loadAppointments();
      },
      error: (err) => this.showMessage(this.api.extractError(err), true)
    });
  }

  confirmCancel(a: Appointment): void {
    this.pendingCancelId = a.appointmentId;
    this.cancelMessage.set(`Cancel appointment ${a.appointmentNumber} for ${a.patientName}? Its slot will be released back to AVAILABLE.`);
    this.cancelDialog.open();
  }

  executeCancel(): void {
    if (this.pendingCancelId === null) return;
    this.api.cancelAppointment(this.pendingCancelId).subscribe({
      next: (updated) => {
        this.showMessage(`Appointment ${updated.appointmentNumber} cancelled and slot released.`, false);
        this.onBookingDoctorOrDateChange();
        this.loadAppointments();
      },
      error: (err) => this.showMessage(this.api.extractError(err), true)
    });
    this.pendingCancelId = null;
  }

  private showMessage(msg: string, error: boolean): void {
    this.feedbackMessage.set(msg);
    this.isError.set(error);
  }
}
