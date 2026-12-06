package com.clinic.admin.dto;

public record DeleteResultResponse(
        String action,
        String message,
        Long id
) {}
