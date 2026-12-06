package com.clinic.admin.service;

import com.clinic.admin.dto.AppointmentRequest;
import com.clinic.admin.dto.AppointmentResponse;
import com.clinic.admin.dto.RescheduleAppointmentRequest;
import com.clinic.admin.exception.BadRequestException;
import com.clinic.admin.exception.ConflictException;
import com.clinic.admin.exception.ResourceNotFoundException;
import com.clinic.admin.model.*;
import com.clinic.admin.repository.AppointmentRepository;
import com.clinic.admin.repository.AvailabilitySlotRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@Service
public class AppointmentService {

    private static final List<AppointmentStatus> ACTIVE_STATUSES =
            List.of(AppointmentStatus.SCHEDULED, AppointmentStatus.RESCHEDULED);

    private final AppointmentRepository appointmentRepository;
    private final AvailabilitySlotRepository slotRepository;
    private final PatientService patientService;
    private final DoctorService doctorService;
    private final AvailabilitySlotService slotService;

    public AppointmentService(AppointmentRepository appointmentRepository,
                              AvailabilitySlotRepository slotRepository,
                              PatientService patientService,
                              DoctorService doctorService,
                              AvailabilitySlotService slotService) {
        this.appointmentRepository = appointmentRepository;
        this.slotRepository = slotRepository;
        this.patientService = patientService;
        this.doctorService = doctorService;
        this.slotService = slotService;
    }

    @Transactional(readOnly = true)
    public List<AppointmentResponse> findAll(Long doctorId, Long patientId, LocalDate date, AppointmentStatus status) {
        return appointmentRepository.searchAppointments(doctorId, patientId, date, status)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public AppointmentResponse findById(Long id) {
        Appointment appointment = appointmentRepository.findDetailedById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Appointment not found with id: " + id));
        return toResponse(appointment);
    }

    @Transactional
    public AppointmentResponse book(AppointmentRequest request) {
        Patient patient = patientService.getEntity(request.patientId());
        if (!Boolean.TRUE.equals(patient.getActive())) {
            throw new ConflictException("Cannot book appointment for an inactive patient.");
        }

        Doctor doctor = doctorService.getEntity(request.doctorId());
        if (!Boolean.TRUE.equals(doctor.getActive())) {
            throw new ConflictException("Cannot book appointment for an inactive doctor.");
        }

        AvailabilitySlot slot = slotService.getEntity(request.slotId());
        validateSlotForBooking(doctor, slot, request.appointmentDate(), null);

        slot.setSlotStatus(SlotStatus.BOOKED);
        slotRepository.save(slot);

        Appointment appointment = new Appointment();
        appointment.setAppointmentNumber(generateAppointmentNumber());
        appointment.setPatient(patient);
        appointment.setDoctor(doctor);
        appointment.setSlot(slot);
        appointment.setAppointmentDate(slot.getSlotDate());
        appointment.setReasonForVisit(request.reasonForVisit().trim());
        appointment.setStatus(AppointmentStatus.SCHEDULED);

        Appointment saved = appointmentRepository.save(appointment);
        return toResponse(appointmentRepository.findDetailedById(saved.getAppointmentId()).orElse(saved));
    }

    @Transactional
    public AppointmentResponse update(Long id, AppointmentRequest request) {
        Appointment existing = appointmentRepository.findDetailedById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Appointment not found with id: " + id));

        if (existing.getStatus() == AppointmentStatus.CANCELLED || existing.getStatus() == AppointmentStatus.COMPLETED) {
            throw new ConflictException("Cannot update a " + existing.getStatus().name().toLowerCase() + " appointment.");
        }

        Patient patient = patientService.getEntity(request.patientId());
        if (!Boolean.TRUE.equals(patient.getActive())) {
            throw new ConflictException("Cannot assign an inactive patient.");
        }

        Doctor doctor = doctorService.getEntity(request.doctorId());
        if (!Boolean.TRUE.equals(doctor.getActive())) {
            throw new ConflictException("Cannot assign an inactive doctor.");
        }

        AvailabilitySlot oldSlot = existing.getSlot();
        AvailabilitySlot targetSlot = slotService.getEntity(request.slotId());

        if (!oldSlot.getSlotId().equals(targetSlot.getSlotId())) {
            validateSlotForBooking(doctor, targetSlot, request.appointmentDate(), id);
            oldSlot.setSlotStatus(SlotStatus.AVAILABLE);
            slotRepository.save(oldSlot);

            targetSlot.setSlotStatus(SlotStatus.BOOKED);
            slotRepository.save(targetSlot);

            existing.setSlot(targetSlot);
            existing.setAppointmentDate(targetSlot.getSlotDate());
            existing.setStatus(AppointmentStatus.RESCHEDULED);
        } else if (!oldSlot.getDoctor().getDoctorId().equals(doctor.getDoctorId())) {
            throw new BadRequestException("Selected slot does not belong to the chosen doctor.");
        }

        existing.setPatient(patient);
        existing.setDoctor(doctor);
        existing.setReasonForVisit(request.reasonForVisit().trim());

        Appointment saved = appointmentRepository.save(existing);
        return toResponse(appointmentRepository.findDetailedById(saved.getAppointmentId()).orElse(saved));
    }

    @Transactional
    public AppointmentResponse reschedule(Long id, RescheduleAppointmentRequest request) {
        Appointment existing = appointmentRepository.findDetailedById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Appointment not found with id: " + id));

        if (!ACTIVE_STATUSES.contains(existing.getStatus())) {
            throw new ConflictException("Only SCHEDULED or RESCHEDULED appointments can be rescheduled.");
        }

        AvailabilitySlot newSlot = slotService.getEntity(request.newSlotId());
        Doctor targetDoctor = request.newDoctorId() != null
                ? doctorService.getEntity(request.newDoctorId())
                : newSlot.getDoctor();

        if (!Boolean.TRUE.equals(targetDoctor.getActive())) {
            throw new ConflictException("Cannot reschedule to an inactive doctor.");
        }

        AvailabilitySlot oldSlot = existing.getSlot();
        if (oldSlot.getSlotId().equals(newSlot.getSlotId())) {
            throw new BadRequestException("New slot must be different from the current slot.");
        }

        validateSlotForBooking(targetDoctor, newSlot, newSlot.getSlotDate(), id);

        // Release old slot and reserve new slot
        oldSlot.setSlotStatus(SlotStatus.AVAILABLE);
        slotRepository.save(oldSlot);

        newSlot.setSlotStatus(SlotStatus.BOOKED);
        slotRepository.save(newSlot);

        existing.setDoctor(targetDoctor);
        existing.setSlot(newSlot);
        existing.setAppointmentDate(newSlot.getSlotDate());
        if (request.reasonForVisit() != null && !request.reasonForVisit().isBlank()) {
            existing.setReasonForVisit(request.reasonForVisit().trim());
        }
        existing.setStatus(AppointmentStatus.RESCHEDULED);

        Appointment saved = appointmentRepository.save(existing);
        return toResponse(appointmentRepository.findDetailedById(saved.getAppointmentId()).orElse(saved));
    }

    @Transactional
    public AppointmentResponse cancel(Long id) {
        Appointment existing = appointmentRepository.findDetailedById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Appointment not found with id: " + id));

        if (existing.getStatus() == AppointmentStatus.CANCELLED) {
            throw new ConflictException("Appointment is already cancelled.");
        }
        if (existing.getStatus() == AppointmentStatus.COMPLETED) {
            throw new ConflictException("Completed appointments cannot be cancelled.");
        }

        existing.setStatus(AppointmentStatus.CANCELLED);
        AvailabilitySlot slot = existing.getSlot();
        if (slot.getSlotStatus() == SlotStatus.BOOKED) {
            slot.setSlotStatus(SlotStatus.AVAILABLE);
            slotRepository.save(slot);
        }

        Appointment saved = appointmentRepository.save(existing);
        return toResponse(appointmentRepository.findDetailedById(saved.getAppointmentId()).orElse(saved));
    }

    @Transactional
    public AppointmentResponse complete(Long id) {
        Appointment existing = appointmentRepository.findDetailedById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Appointment not found with id: " + id));

        if (!ACTIVE_STATUSES.contains(existing.getStatus())) {
            throw new ConflictException("Only active appointments can be marked completed.");
        }

        existing.setStatus(AppointmentStatus.COMPLETED);
        Appointment saved = appointmentRepository.save(existing);
        return toResponse(appointmentRepository.findDetailedById(saved.getAppointmentId()).orElse(saved));
    }

    private void validateSlotForBooking(Doctor doctor, AvailabilitySlot slot, LocalDate requestedDate, Long excludeAppointmentId) {
        if (!slot.getDoctor().getDoctorId().equals(doctor.getDoctorId())) {
            throw new BadRequestException("Selected availability slot does not belong to the selected doctor.");
        }
        if (requestedDate != null && !slot.getSlotDate().equals(requestedDate)) {
            throw new BadRequestException("Appointment date must match the selected slot date (" + slot.getSlotDate() + ").");
        }
        if (slot.getSlotStatus() != SlotStatus.AVAILABLE) {
            throw new ConflictException("Selected slot is not available (current status: " + slot.getSlotStatus() + ").");
        }
        boolean alreadyBooked = excludeAppointmentId == null
                ? appointmentRepository.existsBySlotSlotIdAndStatusIn(slot.getSlotId(), ACTIVE_STATUSES)
                : appointmentRepository.existsBySlotSlotIdAndStatusInAndAppointmentIdNot(slot.getSlotId(), ACTIVE_STATUSES, excludeAppointmentId);

        if (alreadyBooked) {
            throw new ConflictException("Double-booking prevented: an active appointment already exists for this slot.");
        }
    }

    private String generateAppointmentNumber() {
        String number;
        do {
            number = "APT-" + LocalDate.now().getYear() + "-" + UUID.randomUUID().toString().substring(0, 6).toUpperCase();
        } while (appointmentRepository.existsByAppointmentNumberIgnoreCase(number));
        return number;
    }

    public AppointmentResponse toResponse(Appointment a) {
        return new AppointmentResponse(
                a.getAppointmentId(),
                a.getAppointmentNumber(),
                a.getPatient().getPatientId(),
                a.getPatient().getPatientCode(),
                a.getPatient().getFullName(),
                a.getPatient().getPhone(),
                a.getDoctor().getDoctorId(),
                a.getDoctor().getDoctorCode(),
                a.getDoctor().getFullName(),
                a.getDoctor().getDepartment().getDepartmentName(),
                a.getSlot().getSlotId(),
                a.getAppointmentDate(),
                a.getSlot().getStartTime(),
                a.getSlot().getEndTime(),
                a.getReasonForVisit(),
                a.getStatus()
        );
    }
}
