package com.clinic.admin.dto;

import java.time.LocalDate;
import java.util.List;

public record DashboardSummaryResponse(
        LocalDate date,
        long activeDepartments,
        long activeDoctors,
        long activePatients,
        long todayTotalSlots,
        long todayAvailableSlots,
        long todayBookedSlots,
        long todayBlockedSlots,
        double slotUtilizationPercent,
        long todayTotalAppointments,
        long todayScheduledAppointments,
        long todayRescheduledAppointments,
        long todayCompletedAppointments,
        long todayCancelledAppointments,
        List<AppointmentResponse> todayAppointments
) {}
