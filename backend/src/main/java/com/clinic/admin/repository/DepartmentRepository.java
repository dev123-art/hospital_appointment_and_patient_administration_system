package com.clinic.admin.repository;

import com.clinic.admin.model.Department;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface DepartmentRepository extends JpaRepository<Department, Long> {
    boolean existsByDepartmentCodeIgnoreCase(String departmentCode);
    boolean existsByDepartmentNameIgnoreCase(String departmentName);
    boolean existsByDepartmentCodeIgnoreCaseAndDepartmentIdNot(String departmentCode, Long departmentId);
    boolean existsByDepartmentNameIgnoreCaseAndDepartmentIdNot(String departmentName, Long departmentId);
    List<Department> findByActiveTrueOrderByDepartmentNameAsc();
    List<Department> findAllByOrderByDepartmentNameAsc();
}
