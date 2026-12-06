package com.clinic.admin.controller;

import com.clinic.admin.dto.DeleteResultResponse;
import com.clinic.admin.dto.PatientRequest;
import com.clinic.admin.dto.PatientResponse;
import com.clinic.admin.service.PatientService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/patients")
public class PatientController {

    private final PatientService patientService;

    public PatientController(PatientService patientService) {
        this.patientService = patientService;
    }

    @GetMapping
    public List<PatientResponse> getAll(@RequestParam(required = false) Boolean active,
                                        @RequestParam(required = false) String search) {
        return patientService.findAll(active, search);
    }

    @GetMapping("/{id}")
    public PatientResponse getById(@PathVariable Long id) {
        return patientService.findById(id);
    }

    @PostMapping
    public ResponseEntity<PatientResponse> create(@Valid @RequestBody PatientRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(patientService.create(request));
    }

    @PutMapping("/{id}")
    public PatientResponse update(@PathVariable Long id, @Valid @RequestBody PatientRequest request) {
        return patientService.update(id, request);
    }

    @DeleteMapping("/{id}")
    public DeleteResultResponse delete(@PathVariable Long id) {
        return patientService.deleteOrDeactivate(id);
    }
}
