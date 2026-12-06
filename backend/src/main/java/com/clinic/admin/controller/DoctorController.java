package com.clinic.admin.controller;

import com.clinic.admin.dto.DeleteResultResponse;
import com.clinic.admin.dto.DoctorRequest;
import com.clinic.admin.dto.DoctorResponse;
import com.clinic.admin.service.DoctorService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/doctors")
public class DoctorController {

    private final DoctorService doctorService;

    public DoctorController(DoctorService doctorService) {
        this.doctorService = doctorService;
    }

    @GetMapping
    public List<DoctorResponse> getAll(@RequestParam(required = false) Long departmentId,
                                       @RequestParam(required = false) Boolean active,
                                       @RequestParam(required = false) String search) {
        return doctorService.findAll(departmentId, active, search);
    }

    @GetMapping("/{id}")
    public DoctorResponse getById(@PathVariable Long id) {
        return doctorService.findById(id);
    }

    @PostMapping
    public ResponseEntity<DoctorResponse> create(@Valid @RequestBody DoctorRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(doctorService.create(request));
    }

    @PutMapping("/{id}")
    public DoctorResponse update(@PathVariable Long id, @Valid @RequestBody DoctorRequest request) {
        return doctorService.update(id, request);
    }

    @DeleteMapping("/{id}")
    public DeleteResultResponse delete(@PathVariable Long id) {
        return doctorService.deleteOrDeactivate(id);
    }
}
