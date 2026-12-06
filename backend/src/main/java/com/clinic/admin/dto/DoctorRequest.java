package com.clinic.admin.dto;

import jakarta.validation.constraints.*;

public record DoctorRequest(
        @NotBlank(message = "Doctor code is required.")
        @Size(min = 2, max = 20, message = "Doctor code must be 2 to 20 characters.")
        String doctorCode,

        @NotBlank(message = "Full name is required.")
        @Size(min = 2, max = 120, message = "Full name must be 2 to 120 characters.")
        String fullName,

        @NotBlank(message = "Qualification is required.")
        @Size(min = 2, max = 120, message = "Qualification must be 2 to 120 characters.")
        String qualification,

        @NotBlank(message = "Phone number is required.")
        @Pattern(regexp = "^[0-9+\\-\\s]{7,20}$", message = "Phone number must be 7 to 20 valid digits/characters.")
        String phone,

        @NotBlank(message = "Email is required.")
        @Email(message = "Please enter a valid email address.")
        @Size(max = 120, message = "Email must be at most 120 characters.")
        String email,

        @NotNull(message = "Department ID is required.")
        Long departmentId,

        Boolean active
) {}
