package com.clinic.admin.dto;

public record DepartmentResponse(
        Long departmentId,
        String departmentName,
        String departmentCode,
        String location,
        Boolean active
) {}
