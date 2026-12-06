package com.clinic.admin.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record RescheduleAppointmentRequest(
        @NotNull(message = "New slot ID is required.")
        Long newSlotId,

        Long newDoctorId,

        @Size(min = 3, max = 255, message = "Reason for visit must be 3 to 255 characters.")
        String reasonForVisit
) {}
