package com.clinic.admin.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record DepartmentRequest(
        @NotBlank(message = "Department name is required.")
        @Size(min = 2, max = 100, message = "Department name must be 2 to 100 characters.")
        String departmentName,

        @NotBlank(message = "Department code is required.")
        @Size(min = 2, max = 20, message = "Department code must be 2 to 20 characters.")
        String departmentCode,

        @NotBlank(message = "Location is required.")
        @Size(min = 2, max = 120, message = "Location must be 2 to 120 characters.")
        String location,

        Boolean active
) {}
