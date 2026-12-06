# Entity-Relationship Diagram — Hospital Appointment & Patient Administration System

## Core Entities (5 Tables)

```mermaid
erDiagram
    DEPARTMENT ||--o{ DOCTOR : "has many"
    DOCTOR ||--o{ AVAILABILITY_SLOT : "defines"
    DOCTOR ||--o{ APPOINTMENT : "assigned to"
    PATIENT ||--o{ APPOINTMENT : "books"
    AVAILABILITY_SLOT ||--o{ APPOINTMENT : "reserved by (0..1 active)"

    DEPARTMENT {
        BIGINT department_id PK
        VARCHAR department_name UK "NOT NULL"
        VARCHAR department_code UK "NOT NULL"
        VARCHAR location "NOT NULL"
        BOOLEAN active "NOT NULL DEFAULT TRUE"
    }

    DOCTOR {
        BIGINT doctor_id PK
        VARCHAR doctor_code UK "NOT NULL"
        VARCHAR full_name "NOT NULL"
        VARCHAR qualification "NOT NULL"
        VARCHAR phone "NOT NULL"
        VARCHAR email UK "NOT NULL"
        BIGINT department_id FK "NOT NULL"
        BOOLEAN active "NOT NULL DEFAULT TRUE"
    }

    PATIENT {
        BIGINT patient_id PK
        VARCHAR patient_code UK "NOT NULL"
        VARCHAR full_name "NOT NULL"
        DATE date_of_birth "NOT NULL"
        VARCHAR gender "NOT NULL"
        VARCHAR phone "NOT NULL"
        VARCHAR email UK "NULLABLE (optional)"
        VARCHAR address "NOT NULL"
        BOOLEAN active "NOT NULL DEFAULT TRUE"
    }

    AVAILABILITY_SLOT {
        BIGINT slot_id PK
        BIGINT doctor_id FK "NOT NULL"
        DATE slot_date "NOT NULL"
        TIME start_time "NOT NULL"
        TIME end_time "NOT NULL"
        ENUM slot_status "AVAILABLE | BOOKED | BLOCKED"
    }

    APPOINTMENT {
        BIGINT appointment_id PK
        VARCHAR appointment_number UK "NOT NULL"
        BIGINT patient_id FK "NOT NULL"
        BIGINT doctor_id FK "NOT NULL"
        BIGINT slot_id FK "NOT NULL"
        DATE appointment_date "NOT NULL"
        VARCHAR reason_for_visit "NOT NULL"
        ENUM status "SCHEDULED | RESCHEDULED | COMPLETED | CANCELLED"
    }
```

## Relationship Summary
- **Department → Doctor (`1 : N`, optional on Doctor side)**: One department can have zero or many doctors (`departments.department_id` -> `doctors.department_id`, `NOT NULL`).
- **Doctor → AvailabilitySlot (`1 : N`, optional on Slot side)**: One doctor can have zero or many availability slots (`doctors.doctor_id` -> `availability_slots.doctor_id`, `NOT NULL`).
- **Doctor → Appointment (`1 : N`, optional on Appointment side)**: One doctor can have zero or many appointments (`doctors.doctor_id` -> `appointments.doctor_id`, `NOT NULL`).
- **Patient → Appointment (`1 : N`, optional on Appointment side)**: One patient can book zero or many appointments (`patients.patient_id` -> `appointments.patient_id`, `NOT NULL`).
- **AvailabilitySlot → Appointment (`1 : N` historical, `1 : 0..1` active)**: An availability slot may have zero appointments, one active (`SCHEDULED`/`RESCHEDULED`) appointment, or historical `CANCELLED` appointments if previously cancelled and re-booked. Double-booking of active appointments on the same slot is prevented at the service layer.
