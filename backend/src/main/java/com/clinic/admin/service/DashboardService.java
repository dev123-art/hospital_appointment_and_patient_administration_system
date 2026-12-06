package com.clinic.admin.service;

import com.clinic.admin.dto.AppointmentResponse;
import com.clinic.admin.dto.DashboardSummaryResponse;
import com.clinic.admin.model.AppointmentStatus;
import com.clinic.admin.model.SlotStatus;
import com.clinic.admin.repository.AppointmentRepository;
import com.clinic.admin.repository.AvailabilitySlotRepository;
import com.clinic.admin.repository.DepartmentRepository;
import com.clinic.admin.repository.DoctorRepository;
import com.clinic.admin.repository.PatientRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
public class DashboardService {

    private final DepartmentRepository departmentRepository;
    private final DoctorRepository doctorRepository;
    private final PatientRepository patientRepository;
    private final AvailabilitySlotRepository slotRepository;
    private final AppointmentRepository appointmentRepository;
    private final AppointmentService appointmentService;

    public DashboardService(DepartmentRepository departmentRepository,
                            DoctorRepository doctorRepository,
                            PatientRepository patientRepository,
                            AvailabilitySlotRepository slotRepository,
                            AppointmentRepository appointmentRepository,
                            AppointmentService appointmentService) {
        this.departmentRepository = departmentRepository;
        this.doctorRepository = doctorRepository;
        this.patientRepository = patientRepository;
        this.slotRepository = slotRepository;
        this.appointmentRepository = appointmentRepository;
        this.appointmentService = appointmentService;
    }

    @Transactional(readOnly = true)
    public DashboardSummaryResponse getSummary(LocalDate date) {
        LocalDate targetDate = date != null ? date : LocalDate.now();

        long activeDepartments = departmentRepository.findByActiveTrueOrderByDepartmentNameAsc().size();
        long activeDoctors = doctorRepository.countByActiveTrue();
        long activePatients = patientRepository.countByActiveTrue();

        long totalSlots = slotRepository.countBySlotDate(targetDate);
        long availableSlots = slotRepository.countBySlotDateAndSlotStatus(targetDate, SlotStatus.AVAILABLE);
        long bookedSlots = slotRepository.countBySlotDateAndSlotStatus(targetDate, SlotStatus.BOOKED);
        long blockedSlots = slotRepository.countBySlotDateAndSlotStatus(targetDate, SlotStatus.BLOCKED);

        long usableSlots = totalSlots - blockedSlots;
        double utilization = usableSlots > 0 ? Math.round((bookedSlots * 1000.0) / usableSlots) / 10.0 : 0.0;

        long totalAppointments = appointmentRepository.countByAppointmentDate(targetDate);
        long scheduled = appointmentRepository.countByAppointmentDateAndStatus(targetDate, AppointmentStatus.SCHEDULED);
        long rescheduled = appointmentRepository.countByAppointmentDateAndStatus(targetDate, AppointmentStatus.RESCHEDULED);
        long completed = appointmentRepository.countByAppointmentDateAndStatus(targetDate, AppointmentStatus.COMPLETED);
        long cancelled = appointmentRepository.countByAppointmentDateAndStatus(targetDate, AppointmentStatus.CANCELLED);

        List<AppointmentResponse> todayAppointments = appointmentRepository
                .searchAppointments(null, null, targetDate, null)
                .stream()
                .map(appointmentService::toResponse)
                .toList();

        return new DashboardSummaryResponse(
                targetDate,
                activeDepartments,
                activeDoctors,
                activePatients,
                totalSlots,
                availableSlots,
                bookedSlots,
                blockedSlots,
                utilization,
                totalAppointments,
                scheduled,
                rescheduled,
                completed,
                cancelled,
                todayAppointments
        );
    }
}
