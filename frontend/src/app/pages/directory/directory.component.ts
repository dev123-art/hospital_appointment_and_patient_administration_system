import { Component, OnInit, ViewChild, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { ClinicApiService } from '../../services/clinic-api.service';
import { Department, Doctor } from '../../models/clinic.models';
import { StatusBadgeComponent } from '../../components/status-badge/status-badge.component';
import { ConfirmDialogComponent } from '../../components/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-directory',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, StatusBadgeComponent, ConfirmDialogComponent],
  template: `
    <div class="page-header">
      <div>
        <h1>Department &amp; Doctor Directory</h1>
        <p class="page-subtitle">Maintain clinic departments and doctor profiles. Records with appointment history are deactivated rather than hard deleted.</p>
      </div>
    </div>

    @if (feedbackMessage()) {
      <div class="alert" [class.alert-success]="!isError()" [class.alert-error]="isError()" role="status" aria-live="polite">
        {{ feedbackMessage() }}
      </div>
    }

    <!-- Departments Section -->
    <section class="card" aria-labelledby="dept-section-title">
      <h2 id="dept-section-title" class="card-title">
        {{ editingDeptId() ? 'Edit Department' : 'Add Department' }}
      </h2>
      <form [formGroup]="deptForm" (ngSubmit)="saveDepartment()" aria-labelledby="dept-section-title" novalidate>
        <div class="form-grid">
          <div class="field">
            <label for="dept-code">Department Code <span aria-hidden="true">*</span></label>
            <input id="dept-code" type="text" formControlName="departmentCode" maxlength="20"
                   autocorrect="off" autocapitalize="characters" spellcheck="false"
                   [attr.aria-invalid]="deptInvalid('departmentCode')" aria-describedby="dept-code-err" />
            @if (deptInvalid('departmentCode')) {
              <span id="dept-code-err" class="field-error">Code is required (2–20 chars, e.g. DEPT-ENT).</span>
            }
          </div>

          <div class="field">
            <label for="dept-name">Department Name <span aria-hidden="true">*</span></label>
            <input id="dept-name" type="text" formControlName="departmentName" maxlength="100"
                   [attr.aria-invalid]="deptInvalid('departmentName')" aria-describedby="dept-name-err" />
            @if (deptInvalid('departmentName')) {
              <span id="dept-name-err" class="field-error">Department name is required (2–100 chars).</span>
            }
          </div>

          <div class="field">
            <label for="dept-location">Location <span aria-hidden="true">*</span></label>
            <input id="dept-location" type="text" formControlName="location" maxlength="120"
                   [attr.aria-invalid]="deptInvalid('location')" aria-describedby="dept-loc-err" />
            @if (deptInvalid('location')) {
              <span id="dept-loc-err" class="field-error">Location is required (2–120 chars).</span>
            }
          </div>

          <div class="field">
            <label for="dept-active">Status</label>
            <select id="dept-active" formControlName="active">
              <option [ngValue]="true">Active</option>
              <option [ngValue]="false">Inactive</option>
            </select>
          </div>
        </div>

        <div class="form-actions">
          <button type="submit" class="btn btn-primary" [disabled]="submittingDept()">
            {{ editingDeptId() ? 'Save Department Changes' : 'Add Department' }}
          </button>
          @if (editingDeptId()) {
            <button type="button" class="btn btn-secondary" (click)="resetDeptForm()">Cancel Edit</button>
          }
        </div>
      </form>

      <div tabindex="0" role="region" aria-labelledby="dept-table-caption" class="table-wrapper" style="margin-block-start: 1.25rem;">
        <table class="data-table">
          <caption id="dept-table-caption">Clinic Departments ({{ departments().length }})</caption>
          <thead>
            <tr>
              <th>Code</th>
              <th>Name</th>
              <th>Location</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            @for (d of departments(); track d.departmentId) {
              <tr>
                <th scope="row">{{ d.departmentCode }}</th>
                <td data-label="Name">{{ d.departmentName }}</td>
                <td data-label="Location">{{ d.location }}</td>
                <td data-label="Status"><app-status-badge [status]="d.active ? 'ACTIVE' : 'INACTIVE'" /></td>
                <td data-label="Actions" class="actions-cell">
                  <button type="button" class="btn btn-secondary btn-sm" (click)="editDepartment(d)">Edit</button>
                  <button type="button" class="btn btn-danger btn-sm" (click)="confirmDeleteDepartment(d)">Delete / Deactivate</button>
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </section>

    <!-- Doctors Section -->
    <section class="card" aria-labelledby="doc-section-title">
      <h2 id="doc-section-title" class="card-title">
        {{ editingDoctorId() ? 'Edit Doctor' : 'Add Doctor' }}
      </h2>
      <form [formGroup]="doctorForm" (ngSubmit)="saveDoctor()" aria-labelledby="doc-section-title" novalidate>
        <div class="form-grid">
          <div class="field">
            <label for="doc-code">Doctor Code <span aria-hidden="true">*</span></label>
            <input id="doc-code" type="text" formControlName="doctorCode" maxlength="20"
                   autocorrect="off" autocapitalize="characters" spellcheck="false"
                   [attr.aria-invalid]="docInvalid('doctorCode')" aria-describedby="doc-code-err" />
            @if (docInvalid('doctorCode')) {
              <span id="doc-code-err" class="field-error">Doctor code is required (2–20 chars).</span>
            }
          </div>

          <div class="field">
            <label for="doc-name">Full Name <span aria-hidden="true">*</span></label>
            <input id="doc-name" type="text" formControlName="fullName" maxlength="120"
                   [attr.aria-invalid]="docInvalid('fullName')" aria-describedby="doc-name-err" />
            @if (docInvalid('fullName')) {
              <span id="doc-name-err" class="field-error">Full name is required (2–120 chars).</span>
            }
          </div>

          <div class="field">
            <label for="doc-qual">Qualification <span aria-hidden="true">*</span></label>
            <input id="doc-qual" type="text" formControlName="qualification" maxlength="120"
                   [attr.aria-invalid]="docInvalid('qualification')" aria-describedby="doc-qual-err" />
            @if (docInvalid('qualification')) {
              <span id="doc-qual-err" class="field-error">Qualification is required.</span>
            }
          </div>

          <div class="field">
            <label for="doc-dept">Department <span aria-hidden="true">*</span></label>
            <select id="doc-dept" formControlName="departmentId"
                    [attr.aria-invalid]="docInvalid('departmentId')" aria-describedby="doc-dept-err">
              <option [ngValue]="null">Select department...</option>
              @for (dep of departments(); track dep.departmentId) {
                <option [ngValue]="dep.departmentId">{{ dep.departmentName }} ({{ dep.departmentCode }})</option>
              }
            </select>
            @if (docInvalid('departmentId')) {
              <span id="doc-dept-err" class="field-error">Department is required.</span>
            }
          </div>

          <div class="field">
            <label for="doc-phone">Phone <span aria-hidden="true">*</span></label>
            <input id="doc-phone" type="tel" formControlName="phone" inputmode="tel" maxlength="20"
                   [attr.aria-invalid]="docInvalid('phone')" aria-describedby="doc-phone-err" />
            @if (docInvalid('phone')) {
              <span id="doc-phone-err" class="field-error">Enter a valid 7–20 digit phone number.</span>
            }
          </div>

          <div class="field">
            <label for="doc-email">Email <span aria-hidden="true">*</span></label>
            <input id="doc-email" type="email" formControlName="email" maxlength="120"
                   autocorrect="off" autocapitalize="none" spellcheck="false"
                   [attr.aria-invalid]="docInvalid('email')" aria-describedby="doc-email-err" />
            @if (docInvalid('email')) {
              <span id="doc-email-err" class="field-error">Enter a valid email address.</span>
            }
          </div>

          <div class="field">
            <label for="doc-active">Status</label>
            <select id="doc-active" formControlName="active">
              <option [ngValue]="true">Active</option>
              <option [ngValue]="false">Inactive</option>
            </select>
          </div>
        </div>

        <div class="form-actions">
          <button type="submit" class="btn btn-primary" [disabled]="submittingDoctor()">
            {{ editingDoctorId() ? 'Save Doctor Changes' : 'Add Doctor' }}
          </button>
          @if (editingDoctorId()) {
            <button type="button" class="btn btn-secondary" (click)="resetDoctorForm()">Cancel Edit</button>
          }
        </div>
      </form>

      <search style="display: block; margin-block-start: 1.5rem;">
        <form class="filter-bar" (ngSubmit)="loadDoctors()">
          <div class="field">
            <label for="doc-search">Search Doctors</label>
            <input id="doc-search" type="search" [(ngModel)]="doctorSearch" name="doctorSearch"
                   placeholder="Name, code, or qualification" />
          </div>
          <div class="field">
            <label for="doc-filter-dept">Filter by Department</label>
            <select id="doc-filter-dept" [(ngModel)]="doctorFilterDeptId" name="doctorFilterDeptId">
              <option [ngValue]="undefined">All Departments</option>
              @for (dep of departments(); track dep.departmentId) {
                <option [ngValue]="dep.departmentId">{{ dep.departmentName }}</option>
              }
            </select>
          </div>
          <button type="submit" class="btn btn-secondary">Apply Filters</button>
        </form>
      </search>

      <div tabindex="0" role="region" aria-labelledby="doc-table-caption" class="table-wrapper">
        <table class="data-table">
          <caption id="doc-table-caption">Doctor Directory ({{ doctors().length }})</caption>
          <thead>
            <tr>
              <th>Code</th>
              <th>Full Name</th>
              <th>Department</th>
              <th>Qualification</th>
              <th>Contact</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            @for (doc of doctors(); track doc.doctorId) {
              <tr>
                <th scope="row">{{ doc.doctorCode }}</th>
                <td data-label="Full Name">{{ doc.fullName }}</td>
                <td data-label="Department">{{ doc.departmentName }}</td>
                <td data-label="Qualification">{{ doc.qualification }}</td>
                <td data-label="Contact">{{ doc.phone }}<br /><small>{{ doc.email }}</small></td>
                <td data-label="Status"><app-status-badge [status]="doc.active ? 'ACTIVE' : 'INACTIVE'" /></td>
                <td data-label="Actions" class="actions-cell">
                  <button type="button" class="btn btn-secondary btn-sm" (click)="editDoctor(doc)">Edit</button>
                  <button type="button" class="btn btn-danger btn-sm" (click)="confirmDeleteDoctor(doc)">Delete / Deactivate</button>
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </section>

    <app-confirm-dialog
      #confirmDialog
      [title]="confirmTitle()"
      [message]="confirmMessage()"
      confirmLabel="Proceed"
      (confirmed)="executePendingDelete()" />
  `
})
export class DirectoryComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly api = inject(ClinicApiService);

  @ViewChild('confirmDialog') confirmDialog!: ConfirmDialogComponent;

  departments = signal<Department[]>([]);
  doctors = signal<Doctor[]>([]);
  editingDeptId = signal<number | null>(null);
  editingDoctorId = signal<number | null>(null);
  submittingDept = signal(false);
  submittingDoctor = signal(false);
  feedbackMessage = signal('');
  isError = signal(false);

  confirmTitle = signal('');
  confirmMessage = signal('');
  private pendingDeleteAction: (() => void) | null = null;

  doctorSearch = '';
  doctorFilterDeptId?: number;

  deptForm = this.fb.group({
    departmentCode: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(20)]],
    departmentName: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(100)]],
    location: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(120)]],
    active: [true]
  });

  doctorForm = this.fb.group({
    doctorCode: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(20)]],
    fullName: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(120)]],
    qualification: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(120)]],
    phone: ['', [Validators.required, Validators.pattern(/^[0-9+\-\s]{7,20}$/)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(120)]],
    departmentId: [null as number | null, [Validators.required]],
    active: [true]
  });

  ngOnInit(): void {
    this.loadDepartments();
    this.loadDoctors();
  }

  loadDepartments(): void {
    this.api.getDepartments().subscribe({
      next: (data) => this.departments.set(data),
      error: (err) => this.showMessage(this.api.extractError(err), true)
    });
  }

  loadDoctors(): void {
    this.api.getDoctors({ departmentId: this.doctorFilterDeptId, search: this.doctorSearch }).subscribe({
      next: (data) => this.doctors.set(data),
      error: (err) => this.showMessage(this.api.extractError(err), true)
    });
  }

  deptInvalid(name: string): boolean {
    const c = this.deptForm.get(name);
    return !!(c && c.invalid && (c.dirty || c.touched));
  }

  docInvalid(name: string): boolean {
    const c = this.doctorForm.get(name);
    return !!(c && c.invalid && (c.dirty || c.touched));
  }

  saveDepartment(): void {
    if (this.deptForm.invalid) {
      this.deptForm.markAllAsTouched();
      return;
    }
    this.submittingDept.set(true);
    const v = this.deptForm.getRawValue();
    const payload = {
      departmentCode: v.departmentCode!,
      departmentName: v.departmentName!,
      location: v.location!,
      active: v.active ?? true
    };
    const req$ = this.editingDeptId()
      ? this.api.updateDepartment(this.editingDeptId()!, payload)
      : this.api.createDepartment(payload);

    req$.subscribe({
      next: () => {
        this.submittingDept.set(false);
        this.showMessage(this.editingDeptId() ? 'Department updated.' : 'Department created.', false);
        this.resetDeptForm();
        this.loadDepartments();
      },
      error: (err) => {
        this.submittingDept.set(false);
        this.showMessage(this.api.extractError(err), true);
      }
    });
  }

  editDepartment(d: Department): void {
    this.editingDeptId.set(d.departmentId);
    this.deptForm.patchValue({
      departmentCode: d.departmentCode,
      departmentName: d.departmentName,
      location: d.location,
      active: d.active
    });
  }

  resetDeptForm(): void {
    this.editingDeptId.set(null);
    this.deptForm.reset({ departmentCode: '', departmentName: '', location: '', active: true });
  }

  confirmDeleteDepartment(d: Department): void {
    this.confirmTitle.set('Delete or Deactivate Department');
    this.confirmMessage.set(`Remove ${d.departmentName} (${d.departmentCode})? If doctors are assigned, it will be deactivated instead.`);
    this.pendingDeleteAction = () => {
      this.api.deleteDepartment(d.departmentId).subscribe({
        next: (res) => {
          this.showMessage(res.message, false);
          this.loadDepartments();
        },
        error: (err) => this.showMessage(this.api.extractError(err), true)
      });
    };
    this.confirmDialog.open();
  }

  saveDoctor(): void {
    if (this.doctorForm.invalid) {
      this.doctorForm.markAllAsTouched();
      return;
    }
    this.submittingDoctor.set(true);
    const v = this.doctorForm.getRawValue();
    const payload = {
      doctorCode: v.doctorCode!,
      fullName: v.fullName!,
      qualification: v.qualification!,
      phone: v.phone!,
      email: v.email!,
      departmentId: v.departmentId!,
      active: v.active ?? true
    };
    const req$ = this.editingDoctorId()
      ? this.api.updateDoctor(this.editingDoctorId()!, payload)
      : this.api.createDoctor(payload);

    req$.subscribe({
      next: () => {
        this.submittingDoctor.set(false);
        this.showMessage(this.editingDoctorId() ? 'Doctor updated.' : 'Doctor added.', false);
        this.resetDoctorForm();
        this.loadDoctors();
      },
      error: (err) => {
        this.submittingDoctor.set(false);
        this.showMessage(this.api.extractError(err), true);
      }
    });
  }

  editDoctor(doc: Doctor): void {
    this.editingDoctorId.set(doc.doctorId);
    this.doctorForm.patchValue({
      doctorCode: doc.doctorCode,
      fullName: doc.fullName,
      qualification: doc.qualification,
      phone: doc.phone,
      email: doc.email,
      departmentId: doc.departmentId,
      active: doc.active
    });
  }

  resetDoctorForm(): void {
    this.editingDoctorId.set(null);
    this.doctorForm.reset({
      doctorCode: '',
      fullName: '',
      qualification: '',
      phone: '',
      email: '',
      departmentId: null,
      active: true
    });
  }

  confirmDeleteDoctor(doc: Doctor): void {
    this.confirmTitle.set('Delete or Deactivate Doctor');
    this.confirmMessage.set(`Remove ${doc.fullName}? If the doctor has appointment history, they will be deactivated instead of hard deleted.`);
    this.pendingDeleteAction = () => {
      this.api.deleteDoctor(doc.doctorId).subscribe({
        next: (res) => {
          this.showMessage(res.message, false);
          this.loadDoctors();
        },
        error: (err) => this.showMessage(this.api.extractError(err), true)
      });
    };
    this.confirmDialog.open();
  }

  executePendingDelete(): void {
    if (this.pendingDeleteAction) {
      this.pendingDeleteAction();
      this.pendingDeleteAction = null;
    }
  }

  private showMessage(msg: string, error: boolean): void {
    this.feedbackMessage.set(msg);
    this.isError.set(error);
  }
}
