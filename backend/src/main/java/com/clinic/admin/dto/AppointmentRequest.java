package com.clinic.admin.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

public record AppointmentRequest(
        @NotNull(message = "Patient ID is required.")
        Long patientId,

        @NotNull(message = "Doctor ID is required.")
        Long doctorId,

        @NotNull(message = "Availability slot ID is required.")
        Long slotId,

        LocalDate appointmentDate,

        @NotBlank(message = "Reason for visit is required.")
        @Size(min = 3, max = 255, message = "Reason for visit must be 3 to 255 characters.")
        String reasonForVisit
) {}
