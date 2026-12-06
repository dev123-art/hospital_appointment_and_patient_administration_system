package com.clinic.admin.service;

import com.clinic.admin.dto.DeleteResultResponse;
import com.clinic.admin.dto.PatientRequest;
import com.clinic.admin.dto.PatientResponse;
import com.clinic.admin.exception.ConflictException;
import com.clinic.admin.exception.ResourceNotFoundException;
import com.clinic.admin.model.Patient;
import com.clinic.admin.repository.AppointmentRepository;
import com.clinic.admin.repository.PatientRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class PatientService {

    private final PatientRepository patientRepository;
    private final AppointmentRepository appointmentRepository;

    public PatientService(PatientRepository patientRepository, AppointmentRepository appointmentRepository) {
        this.patientRepository = patientRepository;
        this.appointmentRepository = appointmentRepository;
    }

    @Transactional(readOnly = true)
    public List<PatientResponse> findAll(Boolean active, String search) {
        String normalizedSearch = (search == null || search.isBlank()) ? null : search.trim();
        return patientRepository.searchPatients(active, normalizedSearch)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public PatientResponse findById(Long id) {
        return toResponse(getEntity(id));
    }

    @Transactional
    public PatientResponse create(PatientRequest request) {
        String code = request.patientCode().trim().toUpperCase();
        String email = normalizeEmail(request.email());

        if (patientRepository.existsByPatientCodeIgnoreCase(code)) {
            throw new ConflictException("Patient code already exists: " + code);
        }
        if (email != null && patientRepository.existsByEmailIgnoreCase(email)) {
            throw new ConflictException("Patient email already exists: " + email);
        }

        Patient patient = new Patient();
        patient.setPatientCode(code);
        patient.setFullName(request.fullName().trim());
        patient.setDateOfBirth(request.dateOfBirth());
        patient.setGender(request.gender().trim().toUpperCase());
        patient.setPhone(request.phone().trim());
        patient.setEmail(email);
        patient.setAddress(request.address().trim());
        patient.setActive(request.active() != null ? request.active() : Boolean.TRUE);
        return toResponse(patientRepository.save(patient));
    }

    @Transactional
    public PatientResponse update(Long id, PatientRequest request) {
        Patient patient = getEntity(id);
        String code = request.patientCode().trim().toUpperCase();
        String email = normalizeEmail(request.email());

        if (patientRepository.existsByPatientCodeIgnoreCaseAndPatientIdNot(code, id)) {
            throw new ConflictException("Patient code already exists: " + code);
        }
        if (email != null && patientRepository.existsByEmailIgnoreCaseAndPatientIdNot(email, id)) {
            throw new ConflictException("Patient email already exists: " + email);
        }

        patient.setPatientCode(code);
        patient.setFullName(request.fullName().trim());
        patient.setDateOfBirth(request.dateOfBirth());
        patient.setGender(request.gender().trim().toUpperCase());
        patient.setPhone(request.phone().trim());
        patient.setEmail(email);
        patient.setAddress(request.address().trim());
        if (request.active() != null) {
            patient.setActive(request.active());
        }
        return toResponse(patientRepository.save(patient));
    }

    @Transactional
    public DeleteResultResponse deleteOrDeactivate(Long id) {
        Patient patient = getEntity(id);
        if (appointmentRepository.existsByPatientPatientId(id)) {
            patient.setActive(Boolean.FALSE);
            patientRepository.save(patient);
            return new DeleteResultResponse("DEACTIVATED", "Patient has appointment history and was deactivated instead of hard deleted.", id);
        }
        patientRepository.delete(patient);
        return new DeleteResultResponse("DELETED", "Patient deleted successfully.", id);
    }

    public Patient getEntity(Long id) {
        return patientRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Patient not found with id: " + id));
    }

    private String normalizeEmail(String email) {
        if (email == null || email.isBlank()) {
            return null;
        }
        return email.trim().toLowerCase();
    }

    private PatientResponse toResponse(Patient p) {
        return new PatientResponse(
                p.getPatientId(),
                p.getPatientCode(),
                p.getFullName(),
                p.getDateOfBirth(),
                p.getGender(),
                p.getPhone(),
                p.getEmail(),
                p.getAddress(),
                p.getActive()
        );
    }
}
