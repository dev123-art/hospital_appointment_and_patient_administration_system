package com.clinic.admin.service;

import com.clinic.admin.dto.AvailabilitySlotRequest;
import com.clinic.admin.dto.AvailabilitySlotResponse;
import com.clinic.admin.dto.DeleteResultResponse;
import com.clinic.admin.exception.BadRequestException;
import com.clinic.admin.exception.ConflictException;
import com.clinic.admin.exception.ResourceNotFoundException;
import com.clinic.admin.model.AppointmentStatus;
import com.clinic.admin.model.AvailabilitySlot;
import com.clinic.admin.model.Doctor;
import com.clinic.admin.model.SlotStatus;
import com.clinic.admin.repository.AppointmentRepository;
import com.clinic.admin.repository.AvailabilitySlotRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
public class AvailabilitySlotService {

    private static final List<AppointmentStatus> ACTIVE_APPOINTMENT_STATUSES =
            List.of(AppointmentStatus.SCHEDULED, AppointmentStatus.RESCHEDULED);

    private final AvailabilitySlotRepository slotRepository;
    private final DoctorService doctorService;
    private final AppointmentRepository appointmentRepository;

    public AvailabilitySlotService(AvailabilitySlotRepository slotRepository,
                                   DoctorService doctorService,
                                   AppointmentRepository appointmentRepository) {
        this.slotRepository = slotRepository;
        this.doctorService = doctorService;
        this.appointmentRepository = appointmentRepository;
    }

    @Transactional(readOnly = true)
    public List<AvailabilitySlotResponse> findAll(Long doctorId, LocalDate date, SlotStatus status) {
        return slotRepository.searchSlots(doctorId, date, status)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public AvailabilitySlotResponse findById(Long id) {
        return toResponse(getEntity(id));
    }

    @Transactional
    public AvailabilitySlotResponse create(AvailabilitySlotRequest request) {
        validateTimeRange(request);
        Doctor doctor = doctorService.getEntity(request.doctorId());
        if (!Boolean.TRUE.equals(doctor.getActive())) {
            throw new ConflictException("Cannot create availability slots for an inactive doctor.");
        }

        if (slotRepository.existsOverlappingSlot(doctor.getDoctorId(), request.slotDate(), request.startTime(), request.endTime(), null)) {
            throw new ConflictException("Overlapping availability slot already exists for this doctor on " + request.slotDate() + ".");
        }

        AvailabilitySlot slot = new AvailabilitySlot();
        slot.setDoctor(doctor);
        slot.setSlotDate(request.slotDate());
        slot.setStartTime(request.startTime());
        slot.setEndTime(request.endTime());
        slot.setSlotStatus(request.slotStatus() != null && request.slotStatus() != SlotStatus.BOOKED
                ? request.slotStatus()
                : SlotStatus.AVAILABLE);
        return toResponse(slotRepository.save(slot));
    }

    @Transactional
    public AvailabilitySlotResponse update(Long id, AvailabilitySlotRequest request) {
        validateTimeRange(request);
        AvailabilitySlot slot = getEntity(id);
        Doctor doctor = doctorService.getEntity(request.doctorId());

        if (slot.getSlotStatus() == SlotStatus.BOOKED || appointmentRepository.existsBySlotSlotIdAndStatusIn(id, ACTIVE_APPOINTMENT_STATUSES)) {
            throw new ConflictException("Cannot modify a slot that currently has an active appointment.");
        }

        if (slotRepository.existsOverlappingSlot(doctor.getDoctorId(), request.slotDate(), request.startTime(), request.endTime(), id)) {
            throw new ConflictException("Overlapping availability slot already exists for this doctor on " + request.slotDate() + ".");
        }

        slot.setDoctor(doctor);
        slot.setSlotDate(request.slotDate());
        slot.setStartTime(request.startTime());
        slot.setEndTime(request.endTime());
        if (request.slotStatus() != null) {
            if (request.slotStatus() == SlotStatus.BOOKED) {
                throw new BadRequestException("Slot status BOOKED can only be set by booking an appointment.");
            }
            slot.setSlotStatus(request.slotStatus());
        }
        return toResponse(slotRepository.save(slot));
    }

    @Transactional
    public DeleteResultResponse delete(Long id) {
        AvailabilitySlot slot = getEntity(id);
        if (slot.getSlotStatus() == SlotStatus.BOOKED || appointmentRepository.existsBySlotSlotIdAndStatusIn(id, ACTIVE_APPOINTMENT_STATUSES)) {
            throw new ConflictException("Cannot delete a booked availability slot.");
        }
        if (appointmentRepository.existsBySlotSlotId(id)) {
            slot.setSlotStatus(SlotStatus.BLOCKED);
            slotRepository.save(slot);
            return new DeleteResultResponse("BLOCKED", "Slot has historical appointments and was marked BLOCKED instead of deleted.", id);
        }
        slotRepository.delete(slot);
        return new DeleteResultResponse("DELETED", "Availability slot deleted successfully.", id);
    }

    public AvailabilitySlot getEntity(Long id) {
        return slotRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Availability slot not found with id: " + id));
    }

    private void validateTimeRange(AvailabilitySlotRequest request) {
        if (!request.endTime().isAfter(request.startTime())) {
            throw new BadRequestException("End time must be strictly after start time.");
        }
    }

    private AvailabilitySlotResponse toResponse(AvailabilitySlot s) {
        return new AvailabilitySlotResponse(
                s.getSlotId(),
                s.getDoctor().getDoctorId(),
                s.getDoctor().getDoctorCode(),
                s.getDoctor().getFullName(),
                s.getDoctor().getDepartment().getDepartmentName(),
                s.getSlotDate(),
                s.getStartTime(),
                s.getEndTime(),
                s.getSlotStatus()
        );
    }
}
