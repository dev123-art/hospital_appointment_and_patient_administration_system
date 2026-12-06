import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ClinicApiService } from '../../services/clinic-api.service';
import { DashboardSummary } from '../../models/clinic.models';
import { StatusBadgeComponent } from '../../components/status-badge/status-badge.component';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, StatusBadgeComponent],
  template: `
    <div class="page-header">
      <div>
        <h1>Clinic Administration Dashboard</h1>
        <p class="page-subtitle">Daily outpatient appointments, slot utilization, and directory overview.</p>
      </div>
      <div class="filter-bar">
        <div class="field">
          <label for="dash-date">Schedule Date</label>
          <input id="dash-date" type="date" [(ngModel)]="selectedDate" (change)="loadSummary()" />
        </div>
        <button type="button" class="btn btn-secondary" (click)="loadSummary()" [disabled]="loading()">
          Refresh
        </button>
        <a routerLink="/appointments" class="btn btn-primary">+ Book Appointment</a>
      </div>
    </div>

    @if (errorMessage()) {
      <div class="alert alert-error" role="alert">{{ errorMessage() }}</div>
    }

    @if (loading()) {
      <div class="card" aria-live="polite">Loading clinic summary...</div>
    } @else {
      @if (summary(); as s) {
      <div class="grid-cards">
        <div class="stat-card">
          <div class="stat-label">Appointments ({{ s.date }})</div>
          <div class="stat-value">{{ s.todayTotalAppointments }}</div>
          <div class="stat-meta">
            Scheduled: {{ s.todayScheduledAppointments }} · Rescheduled: {{ s.todayRescheduledAppointments }} · Cancelled: {{ s.todayCancelledAppointments }}
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-label">Slot Utilization</div>
          <div class="stat-value">{{ s.slotUtilizationPercent }}%</div>
          <div class="stat-meta">
            Booked: {{ s.todayBookedSlots }} · Available: {{ s.todayAvailableSlots }} · Blocked: {{ s.todayBlockedSlots }}
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-label">Active Doctors</div>
          <div class="stat-value">{{ s.activeDoctors }}</div>
          <div class="stat-meta">Across {{ s.activeDepartments }} active departments</div>
        </div>

        <div class="stat-card">
          <div class="stat-label">Registered Patients</div>
          <div class="stat-value">{{ s.activePatients }}</div>
          <div class="stat-meta">Active patient profiles</div>
        </div>
      </div>

      <section class="card" aria-labelledby="today-schedule-heading">
        <div class="page-header" style="margin-block-end: 0.75rem;">
          <h2 id="today-schedule-heading" class="card-title" style="margin: 0;">Appointments for {{ s.date }}</h2>
          <a routerLink="/appointments" class="btn btn-secondary btn-sm">Manage All Appointments</a>
        </div>

        @if (s.todayAppointments.length === 0) {
          <p class="page-subtitle">No appointments scheduled for {{ s.date }}.</p>
        } @else {
          <div tabindex="0" role="region" aria-labelledby="dash-table-caption" class="table-wrapper">
            <table class="data-table">
              <caption id="dash-table-caption">Daily appointment schedule</caption>
              <thead>
                <tr>
                  <th>Appt #</th>
                  <th>Time</th>
                  <th>Patient</th>
                  <th>Doctor</th>
                  <th>Department</th>
                  <th>Reason for Visit</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                @for (appt of s.todayAppointments; track appt.appointmentId) {
                  <tr>
                    <th scope="row">{{ appt.appointmentNumber }}</th>
                    <td data-label="Time">{{ appt.startTime.slice(0, 5) }} - {{ appt.endTime.slice(0, 5) }}</td>
                    <td data-label="Patient">{{ appt.patientName }} ({{ appt.patientCode }})</td>
                    <td data-label="Doctor">{{ appt.doctorName }}</td>
                    <td data-label="Department">{{ appt.departmentName }}</td>
                    <td data-label="Reason">{{ appt.reasonForVisit }}</td>
                    <td data-label="Status"><app-status-badge [status]="appt.status" /></td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        }
      </section>
      }
    }
  `
})
export class DashboardComponent implements OnInit {
  private readonly api = inject(ClinicApiService);

  selectedDate = new Date().toISOString().slice(0, 10);
  summary = signal<DashboardSummary | null>(null);
  loading = signal(false);
  errorMessage = signal('');

  ngOnInit(): void {
    this.loadSummary();
  }

  loadSummary(): void {
    this.loading.set(true);
    this.errorMessage.set('');
    this.api.getDashboardSummary(this.selectedDate).subscribe({
      next: (data) => {
        this.summary.set(data);
        this.loading.set(false);
      },
      error: (err) => {
        this.errorMessage.set(this.api.extractError(err));
        this.loading.set(false);
      }
    });
  }
}
