package com.clinic.admin.controller;

import com.clinic.admin.dto.AvailabilitySlotRequest;
import com.clinic.admin.dto.AvailabilitySlotResponse;
import com.clinic.admin.dto.DeleteResultResponse;
import com.clinic.admin.model.SlotStatus;
import com.clinic.admin.service.AvailabilitySlotService;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/availability-slots")
public class AvailabilitySlotController {

    private final AvailabilitySlotService slotService;

    public AvailabilitySlotController(AvailabilitySlotService slotService) {
        this.slotService = slotService;
    }

    @GetMapping
    public List<AvailabilitySlotResponse> getAll(
            @RequestParam(required = false) Long doctorId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
            @RequestParam(required = false) SlotStatus status) {
        return slotService.findAll(doctorId, date, status);
    }

    @GetMapping("/{id}")
    public AvailabilitySlotResponse getById(@PathVariable Long id) {
        return slotService.findById(id);
    }

    @PostMapping
    public ResponseEntity<AvailabilitySlotResponse> create(@Valid @RequestBody AvailabilitySlotRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(slotService.create(request));
    }

    @PutMapping("/{id}")
    public AvailabilitySlotResponse update(@PathVariable Long id, @Valid @RequestBody AvailabilitySlotRequest request) {
        return slotService.update(id, request);
    }

    @DeleteMapping("/{id}")
    public DeleteResultResponse delete(@PathVariable Long id) {
        return slotService.delete(id);
    }
}
