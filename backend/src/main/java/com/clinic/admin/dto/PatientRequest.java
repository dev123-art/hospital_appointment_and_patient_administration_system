package com.clinic.admin.dto;

import jakarta.validation.constraints.*;
import java.time.LocalDate;

public record PatientRequest(
        @NotBlank(message = "Patient code is required.")
        @Size(min = 2, max = 20, message = "Patient code must be 2 to 20 characters.")
        String patientCode,

        @NotBlank(message = "Full name is required.")
        @Size(min = 2, max = 120, message = "Full name must be 2 to 120 characters.")
        String fullName,

        @NotNull(message = "Date of birth is required.")
        @PastOrPresent(message = "Date of birth cannot be in the future.")
        LocalDate dateOfBirth,

        @NotBlank(message = "Gender is required.")
        @Pattern(regexp = "^(MALE|FEMALE|OTHER)$", message = "Gender must be MALE, FEMALE, or OTHER.")
        String gender,

        @NotBlank(message = "Phone number is required.")
        @Pattern(regexp = "^[0-9+\\-\\s]{7,20}$", message = "Phone number must be 7 to 20 valid digits/characters.")
        String phone,

        @Email(message = "Please enter a valid email address.")
        @Size(max = 120, message = "Email must be at most 120 characters.")
        String email,

        @NotBlank(message = "Address is required.")
        @Size(min = 4, max = 255, message = "Address must be 4 to 255 characters.")
        String address,

        Boolean active
) {}
