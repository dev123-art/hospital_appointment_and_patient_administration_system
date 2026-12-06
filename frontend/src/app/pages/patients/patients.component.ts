import { Component, ElementRef, OnInit, ViewChild, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { ClinicApiService } from '../../services/clinic-api.service';
import { Appointment, Patient } from '../../models/clinic.models';
import { StatusBadgeComponent } from '../../components/status-badge/status-badge.component';
import { ConfirmDialogComponent } from '../../components/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-patients',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, StatusBadgeComponent, ConfirmDialogComponent],
  template: `
    <div class="page-header">
      <div>
        <h1>Patient Registration &amp; Contact Maintenance</h1>
        <p class="page-subtitle">Register outpatient demographics and contact info. Patients with appointment history are deactivated rather than hard deleted.</p>
      </div>
    </div>

    @if (feedbackMessage()) {
      <div class="alert" [class.alert-success]="!isError()" [class.alert-error]="isError()" role="status" aria-live="polite">
        {{ feedbackMessage() }}
      </div>
    }

    <section class="card" aria-labelledby="patient-form-title">
      <h2 id="patient-form-title" class="card-title">
        {{ editingPatientId() ? 'Edit Patient Profile' : 'Register New Patient' }}
      </h2>
      <form [formGroup]="patientForm" (ngSubmit)="savePatient()" aria-labelledby="patient-form-title" novalidate>
        <div class="form-grid">
          <div class="field">
            <label for="pat-code">Patient Code <span aria-hidden="true">*</span></label>
            <input id="pat-code" type="text" formControlName="patientCode" maxlength="20"
                   autocorrect="off" autocapitalize="characters" spellcheck="false"
                   [attr.aria-invalid]="invalid('patientCode')" aria-describedby="pat-code-err" />
            @if (invalid('patientCode')) {
              <span id="pat-code-err" class="field-error">Patient code is required (2–20 chars).</span>
            }
          </div>

          <div class="field">
            <label for="pat-name">Full Name <span aria-hidden="true">*</span></label>
            <input id="pat-name" type="text" formControlName="fullName" autocomplete="name" maxlength="120"
                   [attr.aria-invalid]="invalid('fullName')" aria-describedby="pat-name-err" />
            @if (invalid('fullName')) {
              <span id="pat-name-err" class="field-error">Full name is required (2–120 chars).</span>
            }
          </div>

          <div class="field">
            <label for="pat-dob">Date of Birth <span aria-hidden="true">*</span></label>
            <input id="pat-dob" type="date" formControlName="dateOfBirth" [max]="today"
                   [attr.aria-invalid]="invalid('dateOfBirth')" aria-describedby="pat-dob-err" />
            @if (invalid('dateOfBirth')) {
              <span id="pat-dob-err" class="field-error">Valid date of birth (not in future) is required.</span>
            }
          </div>

          <div class="field">
            <label for="pat-gender">Gender <span aria-hidden="true">*</span></label>
            <select id="pat-gender" formControlName="gender">
              <option value="MALE">Male</option>
              <option value="FEMALE">Female</option>
              <option value="OTHER">Other</option>
            </select>
          </div>

          <div class="field">
            <label for="pat-phone">Phone <span aria-hidden="true">*</span></label>
            <input id="pat-phone" type="tel" formControlName="phone" autocomplete="tel" inputmode="tel" maxlength="20"
                   [attr.aria-invalid]="invalid('phone')" aria-describedby="pat-phone-err" />
            @if (invalid('phone')) {
              <span id="pat-phone-err" class="field-error">Enter a valid 7–20 digit phone number.</span>
            }
          </div>

          <div class="field">
            <label for="pat-email">Email (Optional)</label>
            <input id="pat-email" type="email" formControlName="email" autocomplete="email" maxlength="120"
                   autocorrect="off" autocapitalize="none" spellcheck="false"
                   [attr.aria-invalid]="invalid('email')" aria-describedby="pat-email-err" />
            @if (invalid('email')) {
              <span id="pat-email-err" class="field-error">Enter a valid email address.</span>
            }
          </div>

          <div class="field" style="grid-column: 1 / -1;">
            <label for="pat-address">Address <span aria-hidden="true">*</span></label>
            <textarea id="pat-address" formControlName="address" autocomplete="street-address" maxlength="255"
                      [attr.aria-invalid]="invalid('address')" aria-describedby="pat-addr-err"></textarea>
            @if (invalid('address')) {
              <span id="pat-addr-err" class="field-error">Address is required (4–255 chars).</span>
            }
          </div>

          <div class="field">
            <label for="pat-active">Status</label>
            <select id="pat-active" formControlName="active">
              <option [ngValue]="true">Active</option>
              <option [ngValue]="false">Inactive</option>
            </select>
          </div>
        </div>

        <div class="form-actions">
          <button type="submit" class="btn btn-primary" [disabled]="submitting()">
            {{ editingPatientId() ? 'Save Patient Changes' : 'Register Patient' }}
          </button>
          @if (editingPatientId()) {
            <button type="button" class="btn btn-secondary" (click)="resetForm()">Cancel Edit</button>
          }
        </div>
      </form>
    </section>

    <section class="card" aria-labelledby="patient-list-title">
      <h2 id="patient-list-title" class="card-title">Registered Patients</h2>

      <search>
        <form class="filter-bar" (ngSubmit)="loadPatients()">
          <div class="field">
            <label for="pat-search">Search by Name, Code, or Phone</label>
            <input id="pat-search" type="search" [(ngModel)]="searchText" name="searchText"
                   placeholder="e.g. Aarav, PAT-1001, 990011" />
          </div>
          <div class="field">
            <label for="pat-filter-status">Status</label>
            <select id="pat-filter-status" [(ngModel)]="filterActive" name="filterActive">
              <option [ngValue]="undefined">All</option>
              <option [ngValue]="true">Active Only</option>
              <option [ngValue]="false">Inactive Only</option>
            </select>
          </div>
          <button type="submit" class="btn btn-secondary">Search</button>
        </form>
      </search>

      <div tabindex="0" role="region" aria-labelledby="pat-table-caption" class="table-wrapper">
        <table class="data-table">
          <caption id="pat-table-caption">Patient Directory ({{ patients().length }})</caption>
          <thead>
            <tr>
              <th>Code</th>
              <th>Full Name</th>
              <th>DOB / Gender</th>
              <th>Phone</th>
              <th>Address</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            @for (p of patients(); track p.patientId) {
              <tr>
                <th scope="row">{{ p.patientCode }}</th>
                <td data-label="Full Name">{{ p.fullName }}</td>
                <td data-label="DOB / Gender">{{ p.dateOfBirth }} · {{ p.gender }}</td>
                <td data-label="Phone">{{ p.phone }}@if (p.email) {<br /><small>{{ p.email }}</small>}</td>
                <td data-label="Address">{{ p.address }}</td>
                <td data-label="Status"><app-status-badge [status]="p.active ? 'ACTIVE' : 'INACTIVE'" /></td>
                <td data-label="Actions" class="actions-cell">
                  <button type="button" class="btn btn-secondary btn-sm" (click)="viewHistory(p)">History</button>
                  <button type="button" class="btn btn-secondary btn-sm" (click)="editPatient(p)">Edit</button>
                  <button type="button" class="btn btn-danger btn-sm" (click)="confirmDelete(p)">Delete / Deactivate</button>
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </section>

    <!-- Patient Appointment History Dialog -->
    <dialog #historyDialog aria-labelledby="history-dialog-title">
      <h1 id="history-dialog-title" style="margin: 0 0 0.75rem; font-size: 1.2rem;">
        Appointment History — {{ selectedPatient()?.fullName }} ({{ selectedPatient()?.patientCode }})
      </h1>
      @if (patientHistory().length === 0) {
        <p class="page-subtitle">No appointments recorded for this patient.</p>
      } @else {
        <div tabindex="0" role="region" aria-label="Patient appointment history" class="table-wrapper" style="max-block-size: 320px;">
          <table class="data-table">
            <thead>
              <tr>
                <th>Appt #</th>
                <th>Date &amp; Time</th>
                <th>Doctor</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              @for (a of patientHistory(); track a.appointmentId) {
                <tr>
                  <th scope="row">{{ a.appointmentNumber }}</th>
                  <td data-label="Date & Time">{{ a.appointmentDate }} {{ a.startTime.slice(0,5) }}</td>
                  <td data-label="Doctor">{{ a.doctorName }}</td>
                  <td data-label="Status"><app-status-badge [status]="a.status" /></td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      }
      <form method="dialog" style="display: flex; justify-content: flex-end; margin-block-start: 1rem;">
        <button type="submit" class="btn btn-secondary" autofocus>Close</button>
      </form>
    </dialog>

    <app-confirm-dialog
      #confirmDialog
      title="Delete or Deactivate Patient"
      [message]="confirmMessage()"
      confirmLabel="Proceed"
      (confirmed)="executePendingDelete()" />
  `
})
export class PatientsComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly api = inject(ClinicApiService);

  @ViewChild('confirmDialog') confirmDialog!: ConfirmDialogComponent;
  @ViewChild('historyDialog') historyDialog!: ElementRef<HTMLDialogElement>;

  today = new Date().toISOString().slice(0, 10);
  patients = signal<Patient[]>([]);
  selectedPatient = signal<Patient | null>(null);
  patientHistory = signal<Appointment[]>([]);
  editingPatientId = signal<number | null>(null);
  submitting = signal(false);
  feedbackMessage = signal('');
  isError = signal(false);
  confirmMessage = signal('');
  private pendingDeleteId: number | null = null;

  searchText = '';
  filterActive?: boolean;

  patientForm = this.fb.group({
    patientCode: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(20)]],
    fullName: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(120)]],
    dateOfBirth: ['', [Validators.required]],
    gender: ['MALE' as 'MALE' | 'FEMALE' | 'OTHER', [Validators.required]],
    phone: ['', [Validators.required, Validators.pattern(/^[0-9+\-\s]{7,20}$/)]],
    email: ['', [Validators.email, Validators.maxLength(120)]],
    address: ['', [Validators.required, Validators.minLength(4), Validators.maxLength(255)]],
    active: [true]
  });

  ngOnInit(): void {
    this.loadPatients();
  }

  loadPatients(): void {
    this.api.getPatients({ active: this.filterActive, search: this.searchText }).subscribe({
      next: (data) => this.patients.set(data),
      error: (err) => this.showMessage(this.api.extractError(err), true)
    });
  }

  invalid(name: string): boolean {
    const c = this.patientForm.get(name);
    return !!(c && c.invalid && (c.dirty || c.touched));
  }

  savePatient(): void {
    if (this.patientForm.invalid) {
      this.patientForm.markAllAsTouched();
      return;
    }
    this.submitting.set(true);
    const v = this.patientForm.getRawValue();
    const payload = {
      patientCode: v.patientCode!,
      fullName: v.fullName!,
      dateOfBirth: v.dateOfBirth!,
      gender: v.gender!,
      phone: v.phone!,
      email: v.email?.trim() ? v.email.trim() : null,
      address: v.address!,
      active: v.active ?? true
    };
    const req$ = this.editingPatientId()
      ? this.api.updatePatient(this.editingPatientId()!, payload)
      : this.api.createPatient(payload);

    req$.subscribe({
      next: () => {
        this.submitting.set(false);
        this.showMessage(this.editingPatientId() ? 'Patient updated.' : 'Patient registered.', false);
        this.resetForm();
        this.loadPatients();
      },
      error: (err) => {
        this.submitting.set(false);
        this.showMessage(this.api.extractError(err), true);
      }
    });
  }

  editPatient(p: Patient): void {
    this.editingPatientId.set(p.patientId);
    this.patientForm.patchValue({
      patientCode: p.patientCode,
      fullName: p.fullName,
      dateOfBirth: p.dateOfBirth,
      gender: p.gender,
      phone: p.phone,
      email: p.email ?? '',
      address: p.address,
      active: p.active
    });
  }

  resetForm(): void {
    this.editingPatientId.set(null);
    this.patientForm.reset({
      patientCode: '',
      fullName: '',
      dateOfBirth: '',
      gender: 'MALE',
      phone: '',
      email: '',
      address: '',
      active: true
    });
  }

  viewHistory(p: Patient): void {
    this.selectedPatient.set(p);
    this.api.getAppointments({ patientId: p.patientId }).subscribe({
      next: (data) => {
        this.patientHistory.set(data);
        this.historyDialog.nativeElement.showModal();
      },
      error: (err) => this.showMessage(this.api.extractError(err), true)
    });
  }

  confirmDelete(p: Patient): void {
    this.pendingDeleteId = p.patientId;
    this.confirmMessage.set(`Remove ${p.fullName} (${p.patientCode})? If they have appointment history, they will be deactivated instead of hard deleted.`);
    this.confirmDialog.open();
  }

  executePendingDelete(): void {
    if (this.pendingDeleteId === null) return;
    this.api.deletePatient(this.pendingDeleteId).subscribe({
      next: (res) => {
        this.showMessage(res.message, false);
        this.loadPatients();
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
