package com.clinic.admin.service;

import com.clinic.admin.dto.DeleteResultResponse;
import com.clinic.admin.dto.DepartmentRequest;
import com.clinic.admin.dto.DepartmentResponse;
import com.clinic.admin.exception.ConflictException;
import com.clinic.admin.exception.ResourceNotFoundException;
import com.clinic.admin.model.Department;
import com.clinic.admin.repository.DepartmentRepository;
import com.clinic.admin.repository.DoctorRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class DepartmentService {

    private final DepartmentRepository departmentRepository;
    private final DoctorRepository doctorRepository;

    public DepartmentService(DepartmentRepository departmentRepository, DoctorRepository doctorRepository) {
        this.departmentRepository = departmentRepository;
        this.doctorRepository = doctorRepository;
    }

    @Transactional(readOnly = true)
    public List<DepartmentResponse> findAll(Boolean activeOnly) {
        List<Department> list = Boolean.TRUE.equals(activeOnly)
                ? departmentRepository.findByActiveTrueOrderByDepartmentNameAsc()
                : departmentRepository.findAllByOrderByDepartmentNameAsc();
        return list.stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public DepartmentResponse findById(Long id) {
        return toResponse(getEntity(id));
    }

    @Transactional
    public DepartmentResponse create(DepartmentRequest request) {
        String code = request.departmentCode().trim().toUpperCase();
        String name = request.departmentName().trim();
        if (departmentRepository.existsByDepartmentCodeIgnoreCase(code)) {
            throw new ConflictException("Department code already exists: " + code);
        }
        if (departmentRepository.existsByDepartmentNameIgnoreCase(name)) {
            throw new ConflictException("Department name already exists: " + name);
        }

        Department dept = new Department();
        dept.setDepartmentCode(code);
        dept.setDepartmentName(name);
        dept.setLocation(request.location().trim());
        dept.setActive(request.active() != null ? request.active() : Boolean.TRUE);
        return toResponse(departmentRepository.save(dept));
    }

    @Transactional
    public DepartmentResponse update(Long id, DepartmentRequest request) {
        Department dept = getEntity(id);
        String code = request.departmentCode().trim().toUpperCase();
        String name = request.departmentName().trim();

        if (departmentRepository.existsByDepartmentCodeIgnoreCaseAndDepartmentIdNot(code, id)) {
            throw new ConflictException("Department code already exists: " + code);
        }
        if (departmentRepository.existsByDepartmentNameIgnoreCaseAndDepartmentIdNot(name, id)) {
            throw new ConflictException("Department name already exists: " + name);
        }

        dept.setDepartmentCode(code);
        dept.setDepartmentName(name);
        dept.setLocation(request.location().trim());
        if (request.active() != null) {
            dept.setActive(request.active());
        }
        return toResponse(departmentRepository.save(dept));
    }

    @Transactional
    public DeleteResultResponse deleteOrDeactivate(Long id) {
        Department dept = getEntity(id);
        if (doctorRepository.existsByDepartmentDepartmentId(id)) {
            dept.setActive(Boolean.FALSE);
            departmentRepository.save(dept);
            return new DeleteResultResponse("DEACTIVATED", "Department has assigned doctors and was deactivated instead of deleted.", id);
        }
        departmentRepository.delete(dept);
        return new DeleteResultResponse("DELETED", "Department deleted successfully.", id);
    }

    public Department getEntity(Long id) {
        return departmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Department not found with id: " + id));
    }

    private DepartmentResponse toResponse(Department d) {
        return new DepartmentResponse(d.getDepartmentId(), d.getDepartmentName(), d.getDepartmentCode(), d.getLocation(), d.getActive());
    }
}
