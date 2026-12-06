package com.clinic.admin.repository;

import com.clinic.admin.model.Appointment;
import com.clinic.admin.model.AppointmentStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface AppointmentRepository extends JpaRepository<Appointment, Long> {
    boolean existsByAppointmentNumberIgnoreCase(String appointmentNumber);
    boolean existsByDoctorDoctorId(Long doctorId);
    boolean existsByPatientPatientId(Long patientId);
    boolean existsBySlotSlotId(Long slotId);
    boolean existsBySlotSlotIdAndStatusIn(Long slotId, Collection<AppointmentStatus> statuses);
    boolean existsBySlotSlotIdAndStatusInAndAppointmentIdNot(Long slotId, Collection<AppointmentStatus> statuses, Long appointmentId);

    @Query("""
        SELECT a FROM Appointment a
        JOIN FETCH a.patient p
        JOIN FETCH a.doctor d
        JOIN FETCH d.department dep
        JOIN FETCH a.slot s
        WHERE a.appointmentId = :id
    """)
    Optional<Appointment> findDetailedById(@Param("id") Long id);

    @Query("""
        SELECT a FROM Appointment a
        JOIN FETCH a.patient p
        JOIN FETCH a.doctor d
        JOIN FETCH d.department dep
        JOIN FETCH a.slot s
        WHERE (:doctorId IS NULL OR d.doctorId = :doctorId)
          AND (:patientId IS NULL OR p.patientId = :patientId)
          AND (:date IS NULL OR a.appointmentDate = :date)
          AND (:status IS NULL OR a.status = :status)
        ORDER BY a.appointmentDate ASC, s.startTime ASC
    """)
    List<Appointment> searchAppointments(@Param("doctorId") Long doctorId,
                                         @Param("patientId") Long patientId,
                                         @Param("date") LocalDate date,
                                         @Param("status") AppointmentStatus status);

    long countByAppointmentDate(LocalDate appointmentDate);
    long countByAppointmentDateAndStatus(LocalDate appointmentDate, AppointmentStatus status);
}
