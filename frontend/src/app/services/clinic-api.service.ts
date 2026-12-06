import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  Appointment,
  AppointmentPayload,
  AppointmentStatus,
  AvailabilitySlot,
  AvailabilitySlotPayload,
  DashboardSummary,
  DeleteResult,
  Department,
  DepartmentPayload,
  Doctor,
  DoctorPayload,
  Patient,
  PatientPayload,
  ReschedulePayload,
  SlotStatus
} from '../models/clinic.models';

@Injectable({ providedIn: 'root' })
export class ClinicApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = 'http://localhost:8080/api';

  // Dashboard
  getDashboardSummary(date?: string): Observable<DashboardSummary> {
    let params = new HttpParams();
    if (date) params = params.set('date', date);
    return this.http.get<DashboardSummary>(`${this.baseUrl}/dashboard/summary`, { params });
  }

  // Departments
  getDepartments(active?: boolean): Observable<Department[]> {
    let params = new HttpParams();
    if (active !== undefined) params = params.set('active', String(active));
    return this.http.get<Department[]>(`${this.baseUrl}/departments`, { params });
  }

  createDepartment(payload: DepartmentPayload): Observable<Department> {
    return this.http.post<Department>(`${this.baseUrl}/departments`, payload);
  }

  updateDepartment(id: number, payload: DepartmentPayload): Observable<Department> {
    return this.http.put<Department>(`${this.baseUrl}/departments/${id}`, payload);
  }

  deleteDepartment(id: number): Observable<DeleteResult> {
    return this.http.delete<DeleteResult>(`${this.baseUrl}/departments/${id}`);
  }

  // Doctors
  getDoctors(filters?: { departmentId?: number; active?: boolean; search?: string }): Observable<Doctor[]> {
    let params = new HttpParams();
    if (filters?.departmentId) params = params.set('departmentId', String(filters.departmentId));
    if (filters?.active !== undefined) params = params.set('active', String(filters.active));
    if (filters?.search?.trim()) params = params.set('search', filters.search.trim());
    return this.http.get<Doctor[]>(`${this.baseUrl}/doctors`, { params });
  }

  createDoctor(payload: DoctorPayload): Observable<Doctor> {
    return this.http.post<Doctor>(`${this.baseUrl}/doctors`, payload);
  }

  updateDoctor(id: number, payload: DoctorPayload): Observable<Doctor> {
    return this.http.put<Doctor>(`${this.baseUrl}/doctors/${id}`, payload);
  }

  deleteDoctor(id: number): Observable<DeleteResult> {
    return this.http.delete<DeleteResult>(`${this.baseUrl}/doctors/${id}`);
  }

  // Patients
  getPatients(filters?: { active?: boolean; search?: string }): Observable<Patient[]> {
    let params = new HttpParams();
    if (filters?.active !== undefined) params = params.set('active', String(filters.active));
    if (filters?.search?.trim()) params = params.set('search', filters.search.trim());
    return this.http.get<Patient[]>(`${this.baseUrl}/patients`, { params });
  }

  createPatient(payload: PatientPayload): Observable<Patient> {
    return this.http.post<Patient>(`${this.baseUrl}/patients`, payload);
  }

  updatePatient(id: number, payload: PatientPayload): Observable<Patient> {
    return this.http.put<Patient>(`${this.baseUrl}/patients/${id}`, payload);
  }

  deletePatient(id: number): Observable<DeleteResult> {
    return this.http.delete<DeleteResult>(`${this.baseUrl}/patients/${id}`);
  }

  // Availability Slots
  getSlots(filters?: { doctorId?: number; date?: string; status?: SlotStatus }): Observable<AvailabilitySlot[]> {
    let params = new HttpParams();
    if (filters?.doctorId) params = params.set('doctorId', String(filters.doctorId));
    if (filters?.date) params = params.set('date', filters.date);
    if (filters?.status) params = params.set('status', filters.status);
    return this.http.get<AvailabilitySlot[]>(`${this.baseUrl}/availability-slots`, { params });
  }

  createSlot(payload: AvailabilitySlotPayload): Observable<AvailabilitySlot> {
    return this.http.post<AvailabilitySlot>(`${this.baseUrl}/availability-slots`, payload);
  }

  updateSlot(id: number, payload: AvailabilitySlotPayload): Observable<AvailabilitySlot> {
    return this.http.put<AvailabilitySlot>(`${this.baseUrl}/availability-slots/${id}`, payload);
  }

  deleteSlot(id: number): Observable<DeleteResult> {
    return this.http.delete<DeleteResult>(`${this.baseUrl}/availability-slots/${id}`);
  }

  // Appointments
  getAppointments(filters?: {
    doctorId?: number;
    patientId?: number;
    date?: string;
    status?: AppointmentStatus;
  }): Observable<Appointment[]> {
    let params = new HttpParams();
    if (filters?.doctorId) params = params.set('doctorId', String(filters.doctorId));
    if (filters?.patientId) params = params.set('patientId', String(filters.patientId));
    if (filters?.date) params = params.set('date', filters.date);
    if (filters?.status) params = params.set('status', filters.status);
    return this.http.get<Appointment[]>(`${this.baseUrl}/appointments`, { params });
  }

  bookAppointment(payload: AppointmentPayload): Observable<Appointment> {
    return this.http.post<Appointment>(`${this.baseUrl}/appointments`, payload);
  }

  rescheduleAppointment(id: number, payload: ReschedulePayload): Observable<Appointment> {
    return this.http.put<Appointment>(`${this.baseUrl}/appointments/${id}/reschedule`, payload);
  }

  cancelAppointment(id: number): Observable<Appointment> {
    return this.http.put<Appointment>(`${this.baseUrl}/appointments/${id}/cancel`, {});
  }

  completeAppointment(id: number): Observable<Appointment> {
    return this.http.put<Appointment>(`${this.baseUrl}/appointments/${id}/complete`, {});
  }

  extractError(err: unknown): string {
    if (err instanceof HttpErrorResponse) {
      if (err.status === 0) {
        return 'Unable to reach the Spring Boot API at http://localhost:8080. Ensure the backend server is running.';
      }
      const body = err.error;
      if (body && typeof body === 'object') {
        if (body.fieldErrors && typeof body.fieldErrors === 'object') {
          const details = Object.entries(body.fieldErrors)
            .map(([k, v]) => `${k}: ${v}`)
            .join('; ');
          return `${body.message || 'Validation failed'} (${details})`;
        }
        if (body.message) {
          return String(body.message);
        }
      }
      return `Request failed (${err.status} ${err.statusText})`;
    }
    return 'An unexpected error occurred.';
  }
}
