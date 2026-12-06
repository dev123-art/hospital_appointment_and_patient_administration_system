package com.clinic.admin.service;

import com.clinic.admin.dto.DeleteResultResponse;
import com.clinic.admin.dto.DoctorRequest;
import com.clinic.admin.dto.DoctorResponse;
import com.clinic.admin.exception.ConflictException;
import com.clinic.admin.exception.ResourceNotFoundException;
import com.clinic.admin.model.Department;
import com.clinic.admin.model.Doctor;
import com.clinic.admin.repository.AppointmentRepository;
import com.clinic.admin.repository.DoctorRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class DoctorService {

    private final DoctorRepository doctorRepository;
    private final DepartmentService departmentService;
    private final AppointmentRepository appointmentRepository;

    public DoctorService(DoctorRepository doctorRepository,
                         DepartmentService departmentService,
                         AppointmentRepository appointmentRepository) {
        this.doctorRepository = doctorRepository;
        this.departmentService = departmentService;
        this.appointmentRepository = appointmentRepository;
    }

    @Transactional(readOnly = true)
    public List<DoctorResponse> findAll(Long departmentId, Boolean active, String search) {
        String normalizedSearch = (search == null || search.isBlank()) ? null : search.trim();
        return doctorRepository.searchDoctors(departmentId, active, normalizedSearch)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public DoctorResponse findById(Long id) {
        Doctor doctor = getEntity(id);
        return toResponse(doctor);
    }

    @Transactional
    public DoctorResponse create(DoctorRequest request) {
        String code = request.doctorCode().trim().toUpperCase();
        String email = request.email().trim().toLowerCase();

        if (doctorRepository.existsByDoctorCodeIgnoreCase(code)) {
            throw new ConflictException("Doctor code already exists: " + code);
        }
        if (doctorRepository.existsByEmailIgnoreCase(email)) {
            throw new ConflictException("Doctor email already exists: " + email);
        }

        Department department = departmentService.getEntity(request.departmentId());
        if (!Boolean.TRUE.equals(department.getActive())) {
            throw new ConflictException("Cannot assign doctor to an inactive department.");
        }

        Doctor doctor = new Doctor();
        doctor.setDoctorCode(code);
        doctor.setFullName(request.fullName().trim());
        doctor.setQualification(request.qualification().trim());
        doctor.setPhone(request.phone().trim());
        doctor.setEmail(email);
        doctor.setDepartment(department);
        doctor.setActive(request.active() != null ? request.active() : Boolean.TRUE);
        return toResponse(doctorRepository.save(doctor));
    }

    @Transactional
    public DoctorResponse update(Long id, DoctorRequest request) {
        Doctor doctor = getEntity(id);
        String code = request.doctorCode().trim().toUpperCase();
        String email = request.email().trim().toLowerCase();

        if (doctorRepository.existsByDoctorCodeIgnoreCaseAndDoctorIdNot(code, id)) {
            throw new ConflictException("Doctor code already exists: " + code);
        }
        if (doctorRepository.existsByEmailIgnoreCaseAndDoctorIdNot(email, id)) {
            throw new ConflictException("Doctor email already exists: " + email);
        }

        Department department = departmentService.getEntity(request.departmentId());
        if (!Boolean.TRUE.equals(department.getActive())) {
            throw new ConflictException("Cannot assign doctor to an inactive department.");
        }

        doctor.setDoctorCode(code);
        doctor.setFullName(request.fullName().trim());
        doctor.setQualification(request.qualification().trim());
        doctor.setPhone(request.phone().trim());
        doctor.setEmail(email);
        doctor.setDepartment(department);
        if (request.active() != null) {
            doctor.setActive(request.active());
        }
        return toResponse(doctorRepository.save(doctor));
    }

    @Transactional
    public DeleteResultResponse deleteOrDeactivate(Long id) {
        Doctor doctor = getEntity(id);
        if (appointmentRepository.existsByDoctorDoctorId(id)) {
            doctor.setActive(Boolean.FALSE);
            doctorRepository.save(doctor);
            return new DeleteResultResponse("DEACTIVATED", "Doctor has appointment history and was deactivated instead of hard deleted.", id);
        }
        doctorRepository.delete(doctor);
        return new DeleteResultResponse("DELETED", "Doctor deleted successfully.", id);
    }

    public Doctor getEntity(Long id) {
        return doctorRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor not found with id: " + id));
    }

    private DoctorResponse toResponse(Doctor d) {
        return new DoctorResponse(
                d.getDoctorId(),
                d.getDoctorCode(),
                d.getFullName(),
                d.getQualification(),
                d.getPhone(),
                d.getEmail(),
                d.getDepartment().getDepartmentId(),
                d.getDepartment().getDepartmentName(),
                d.getDepartment().getDepartmentCode(),
                d.getActive()
        );
    }
}
