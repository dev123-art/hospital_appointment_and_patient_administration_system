export type SlotStatus = 'AVAILABLE' | 'BOOKED' | 'BLOCKED';
export type AppointmentStatus = 'SCHEDULED' | 'RESCHEDULED' | 'COMPLETED' | 'CANCELLED';

export interface Department {
  departmentId: number;
  departmentName: string;
  departmentCode: string;
  location: string;
  active: boolean;
}

export interface DepartmentPayload {
  departmentName: string;
  departmentCode: string;
  location: string;
  active: boolean;
}

export interface Doctor {
  doctorId: number;
  doctorCode: string;
  fullName: string;
  qualification: string;
  phone: string;
  email: string;
  departmentId: number;
  departmentName: string;
  departmentCode: string;
  active: boolean;
}

export interface DoctorPayload {
  doctorCode: string;
  fullName: string;
  qualification: string;
  phone: string;
  email: string;
  departmentId: number;
  active: boolean;
}

export interface Patient {
  patientId: number;
  patientCode: string;
  fullName: string;
  dateOfBirth: string;
  gender: 'MALE' | 'FEMALE' | 'OTHER';
  phone: string;
  email: string | null;
  address: string;
  active: boolean;
}

export interface PatientPayload {
  patientCode: string;
  fullName: string;
  dateOfBirth: string;
  gender: 'MALE' | 'FEMALE' | 'OTHER';
  phone: string;
  email: string | null;
  address: string;
  active: boolean;
}

export interface AvailabilitySlot {
  slotId: number;
  doctorId: number;
  doctorCode: string;
  doctorName: string;
  departmentName: string;
  slotDate: string;
  startTime: string;
  endTime: string;
  slotStatus: SlotStatus;
}

export interface AvailabilitySlotPayload {
  doctorId: number;
  slotDate: string;
  startTime: string;
  endTime: string;
  slotStatus: SlotStatus;
}

export interface Appointment {
  appointmentId: number;
  appointmentNumber: string;
  patientId: number;
  patientCode: string;
  patientName: string;
  patientPhone: string;
  doctorId: number;
  doctorCode: string;
  doctorName: string;
  departmentName: string;
  slotId: number;
  appointmentDate: string;
  startTime: string;
  endTime: string;
  reasonForVisit: string;
  status: AppointmentStatus;
}

export interface AppointmentPayload {
  patientId: number;
  doctorId: number;
  slotId: number;
  appointmentDate?: string;
  reasonForVisit: string;
}

export interface ReschedulePayload {
  newSlotId: number;
  newDoctorId?: number;
  reasonForVisit?: string;
}

export interface DeleteResult {
  action: 'DELETED' | 'DEACTIVATED' | 'BLOCKED';
  message: string;
  id: number;
}

export interface DashboardSummary {
  date: string;
  activeDepartments: number;
  activeDoctors: number;
  activePatients: number;
  todayTotalSlots: number;
  todayAvailableSlots: number;
  todayBookedSlots: number;
  todayBlockedSlots: number;
  slotUtilizationPercent: number;
  todayTotalAppointments: number;
  todayScheduledAppointments: number;
  todayRescheduledAppointments: number;
  todayCompletedAppointments: number;
  todayCancelledAppointments: number;
  todayAppointments: Appointment[];
}
