package com.clinic.admin.dto;

import java.time.LocalDate;

public record PatientResponse(
        Long patientId,
        String patientCode,
        String fullName,
        LocalDate dateOfBirth,
        String gender,
        String phone,
        String email,
        String address,
        Boolean active
) {}
