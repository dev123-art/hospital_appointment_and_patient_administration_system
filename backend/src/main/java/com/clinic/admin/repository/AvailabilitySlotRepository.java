package com.clinic.admin.repository;

import com.clinic.admin.model.AvailabilitySlot;
import com.clinic.admin.model.SlotStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

public interface AvailabilitySlotRepository extends JpaRepository<AvailabilitySlot, Long> {

    @Query("""
        SELECT s FROM AvailabilitySlot s
        JOIN FETCH s.doctor d
        JOIN FETCH d.department dep
        WHERE (:doctorId IS NULL OR d.doctorId = :doctorId)
          AND (:slotDate IS NULL OR s.slotDate = :slotDate)
          AND (:status IS NULL OR s.slotStatus = :status)
        ORDER BY s.slotDate ASC, s.startTime ASC
    """)
    List<AvailabilitySlot> searchSlots(@Param("doctorId") Long doctorId,
                                       @Param("slotDate") LocalDate slotDate,
                                       @Param("status") SlotStatus status);

    @Query("""
        SELECT COUNT(s) > 0 FROM AvailabilitySlot s
        WHERE s.doctor.doctorId = :doctorId
          AND s.slotDate = :slotDate
          AND (:excludeSlotId IS NULL OR s.slotId <> :excludeSlotId)
          AND s.startTime < :endTime
          AND s.endTime > :startTime
    """)
    boolean existsOverlappingSlot(@Param("doctorId") Long doctorId,
                                  @Param("slotDate") LocalDate slotDate,
                                  @Param("startTime") LocalTime startTime,
                                  @Param("endTime") LocalTime endTime,
                                  @Param("excludeSlotId") Long excludeSlotId);

    long countBySlotDate(LocalDate slotDate);
    long countBySlotDateAndSlotStatus(LocalDate slotDate, SlotStatus slotStatus);
}
