package com.clinic.admin.dto;

import com.clinic.admin.model.SlotStatus;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;
import java.time.LocalTime;

public record AvailabilitySlotRequest(
        @NotNull(message = "Doctor ID is required.")
        Long doctorId,

        @NotNull(message = "Slot date is required.")
        LocalDate slotDate,

        @NotNull(message = "Start time is required.")
        LocalTime startTime,

        @NotNull(message = "End time is required.")
        LocalTime endTime,

        SlotStatus slotStatus
) {}
