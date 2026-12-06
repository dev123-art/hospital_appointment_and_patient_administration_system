package com.clinic.admin.repository;

import com.clinic.admin.model.Doctor;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface DoctorRepository extends JpaRepository<Doctor, Long> {
    boolean existsByDoctorCodeIgnoreCase(String doctorCode);
    boolean existsByEmailIgnoreCase(String email);
    boolean existsByDoctorCodeIgnoreCaseAndDoctorIdNot(String doctorCode, Long doctorId);
    boolean existsByEmailIgnoreCaseAndDoctorIdNot(String email, Long doctorId);
    boolean existsByDepartmentDepartmentId(Long departmentId);
    long countByActiveTrue();

    @Query("""
        SELECT d FROM Doctor d
        JOIN FETCH d.department dep
        WHERE (:departmentId IS NULL OR dep.departmentId = :departmentId)
          AND (:active IS NULL OR d.active = :active)
          AND (:search IS NULL OR LOWER(d.fullName) LIKE LOWER(CONCAT('%', :search, '%'))
               OR LOWER(d.doctorCode) LIKE LOWER(CONCAT('%', :search, '%'))
               OR LOWER(d.qualification) LIKE LOWER(CONCAT('%', :search, '%')))
        ORDER BY d.fullName ASC
    """)
    List<Doctor> searchDoctors(@Param("departmentId") Long departmentId,
                               @Param("active") Boolean active,
                               @Param("search") String search);
}
