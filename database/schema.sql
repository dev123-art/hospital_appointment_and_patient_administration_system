-- Hospital Appointment and Patient Administration System
-- MySQL 8+ InnoDB Schema (5 Core Entities)

CREATE DATABASE IF NOT EXISTS hospital_admin_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE hospital_admin_db;

-- 1. Department
CREATE TABLE IF NOT EXISTS departments (
  department_id BIGINT NOT NULL AUTO_INCREMENT,
  department_name VARCHAR(100) NOT NULL,
  department_code VARCHAR(20) NOT NULL,
  location VARCHAR(120) NOT NULL,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  PRIMARY KEY (department_id),
  CONSTRAINT uq_departments_name UNIQUE (department_name),
  CONSTRAINT uq_departments_code UNIQUE (department_code)
) ENGINE=InnoDB;

-- 2. Doctor
CREATE TABLE IF NOT EXISTS doctors (
  doctor_id BIGINT NOT NULL AUTO_INCREMENT,
  doctor_code VARCHAR(20) NOT NULL,
  full_name VARCHAR(120) NOT NULL,
  qualification VARCHAR(120) NOT NULL,
  phone VARCHAR(20) NOT NULL,
  email VARCHAR(120) NOT NULL,
  department_id BIGINT NOT NULL,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  PRIMARY KEY (doctor_id),
  CONSTRAINT uq_doctors_code UNIQUE (doctor_code),
  CONSTRAINT uq_doctors_email UNIQUE (email),
  CONSTRAINT fk_doctors_department FOREIGN KEY (department_id)
    REFERENCES departments (department_id)
    ON UPDATE CASCADE
    ON DELETE RESTRICT
) ENGINE=InnoDB;

-- 3. Patient
CREATE TABLE IF NOT EXISTS patients (
  patient_id BIGINT NOT NULL AUTO_INCREMENT,
  patient_code VARCHAR(20) NOT NULL,
  full_name VARCHAR(120) NOT NULL,
  date_of_birth DATE NOT NULL,
  gender VARCHAR(20) NOT NULL,
  phone VARCHAR(20) NOT NULL,
  email VARCHAR(120) NULL,
  address VARCHAR(255) NOT NULL,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  PRIMARY KEY (patient_id),
  CONSTRAINT uq_patients_code UNIQUE (patient_code),
  CONSTRAINT uq_patients_email UNIQUE (email)
) ENGINE=InnoDB;

-- 4. AvailabilitySlot
CREATE TABLE IF NOT EXISTS availability_slots (
  slot_id BIGINT NOT NULL AUTO_INCREMENT,
  doctor_id BIGINT NOT NULL,
  slot_date DATE NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  slot_status ENUM('AVAILABLE', 'BOOKED', 'BLOCKED') NOT NULL DEFAULT 'AVAILABLE',
  PRIMARY KEY (slot_id),
  CONSTRAINT fk_slots_doctor FOREIGN KEY (doctor_id)
    REFERENCES doctors (doctor_id)
    ON UPDATE CASCADE
    ON DELETE RESTRICT,
  CONSTRAINT uq_doctor_slot_window UNIQUE (doctor_id, slot_date, start_time, end_time),
  CONSTRAINT chk_slot_time_order CHECK (end_time > start_time)
) ENGINE=InnoDB;

-- 5. Appointment
CREATE TABLE IF NOT EXISTS appointments (
  appointment_id BIGINT NOT NULL AUTO_INCREMENT,
  appointment_number VARCHAR(30) NOT NULL,
  patient_id BIGINT NOT NULL,
  doctor_id BIGINT NOT NULL,
  slot_id BIGINT NOT NULL,
  appointment_date DATE NOT NULL,
  reason_for_visit VARCHAR(255) NOT NULL,
  status ENUM('SCHEDULED', 'RESCHEDULED', 'COMPLETED', 'CANCELLED') NOT NULL DEFAULT 'SCHEDULED',
  PRIMARY KEY (appointment_id),
  CONSTRAINT uq_appointments_number UNIQUE (appointment_number),
  CONSTRAINT fk_appointments_patient FOREIGN KEY (patient_id)
    REFERENCES patients (patient_id)
    ON UPDATE CASCADE
    ON DELETE RESTRICT,
  CONSTRAINT fk_appointments_doctor FOREIGN KEY (doctor_id)
    REFERENCES doctors (doctor_id)
    ON UPDATE CASCADE
    ON DELETE RESTRICT,
  CONSTRAINT fk_appointments_slot FOREIGN KEY (slot_id)
    REFERENCES availability_slots (slot_id)
    ON UPDATE CASCADE
    ON DELETE RESTRICT
) ENGINE=InnoDB;

CREATE INDEX idx_slots_doctor_date ON availability_slots (doctor_id, slot_date, slot_status);
CREATE INDEX idx_appointments_doctor_date ON appointments (doctor_id, appointment_date, status);
CREATE INDEX idx_appointments_patient ON appointments (patient_id, appointment_date);
