package com.clinic.admin.dto;

import com.clinic.admin.model.SlotStatus;
import java.time.LocalDate;
import java.time.LocalTime;

public record AvailabilitySlotResponse(
        Long slotId,
        Long doctorId,
        String doctorCode,
        String doctorName,
        String departmentName,
        LocalDate slotDate,
        LocalTime startTime,
        LocalTime endTime,
        SlotStatus slotStatus
) {}
