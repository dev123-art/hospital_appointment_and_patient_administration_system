package com.clinic.admin.dto;

import com.clinic.admin.model.AppointmentStatus;
import java.time.LocalDate;
import java.time.LocalTime;

public record AppointmentResponse(
        Long appointmentId,
        String appointmentNumber,
        Long patientId,
        String patientCode,
        String patientName,
        String patientPhone,
        Long doctorId,
        String doctorCode,
        String doctorName,
        String departmentName,
        Long slotId,
        LocalDate appointmentDate,
        LocalTime startTime,
        LocalTime endTime,
        String reasonForVisit,
        AppointmentStatus status
) {}
