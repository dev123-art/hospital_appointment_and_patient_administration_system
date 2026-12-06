package com.clinic.admin.repository;

import com.clinic.admin.model.Patient;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface PatientRepository extends JpaRepository<Patient, Long> {
    boolean existsByPatientCodeIgnoreCase(String patientCode);
    boolean existsByEmailIgnoreCase(String email);
    boolean existsByPatientCodeIgnoreCaseAndPatientIdNot(String patientCode, Long patientId);
    boolean existsByEmailIgnoreCaseAndPatientIdNot(String email, Long patientId);
    long countByActiveTrue();

    @Query("""
        SELECT p FROM Patient p
        WHERE (:active IS NULL OR p.active = :active)
          AND (:search IS NULL OR LOWER(p.fullName) LIKE LOWER(CONCAT('%', :search, '%'))
               OR LOWER(p.patientCode) LIKE LOWER(CONCAT('%', :search, '%'))
               OR LOWER(p.phone) LIKE LOWER(CONCAT('%', :search, '%')))
        ORDER BY p.fullName ASC
    """)
    List<Patient> searchPatients(@Param("active") Boolean active, @Param("search") String search);
}
