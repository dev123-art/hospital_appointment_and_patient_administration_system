package com.clinic.admin.dto;

public record DoctorResponse(
        Long doctorId,
        String doctorCode,
        String fullName,
        String qualification,
        String phone,
        String email,
        Long departmentId,
        String departmentName,
        String departmentCode,
        Boolean active
) {}
