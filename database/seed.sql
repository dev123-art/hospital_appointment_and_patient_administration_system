USE hospital_admin_db;

INSERT INTO departments (department_name, department_code, location, active) VALUES
('General Medicine', 'DEPT-GEN', 'Block A, Ground Floor', TRUE),
('Cardiology', 'DEPT-CAR', 'Block B, 2nd Floor', TRUE),
('Orthopedics', 'DEPT-ORT', 'Block A, 1st Floor', TRUE),
('Pediatrics', 'DEPT-PED', 'Block C, Ground Floor', TRUE);

INSERT INTO doctors (doctor_code, full_name, qualification, phone, email, department_id, active) VALUES
('DOC-101', 'Dr. Ananya Rao', 'MBBS, MD (General Medicine)', '9845011223', 'ananya.rao@clinicadmin.local', 1, TRUE),
('DOC-102', 'Dr. Vikram Mehta', 'MBBS, DM (Cardiology)', '9845022334', 'vikram.mehta@clinicadmin.local', 2, TRUE),
('DOC-103', 'Dr. Priya Nair', 'MBBS, MS (Orthopedics)', '9845033445', 'priya.nair@clinicadmin.local', 3, TRUE),
('DOC-104', 'Dr. Rohan Kulkarni', 'MBBS, DCH (Pediatrics)', '9845044556', 'rohan.kulkarni@clinicadmin.local', 4, TRUE);

INSERT INTO patients (patient_code, full_name, date_of_birth, gender, phone, email, address, active) VALUES
('PAT-1001', 'Aarav Sharma', '1990-05-14', 'MALE', '9900112233', 'aarav.sharma@example.com', '12 MG Road, Bengaluru', TRUE),
('PAT-1002', 'Meera Iyer', '1985-11-02', 'FEMALE', '9900223344', 'meera.iyer@example.com', '45 Indiranagar, Bengaluru', TRUE),
('PAT-1003', 'Kabir Verma', '2016-03-21', 'MALE', '9900334455', 'kabir.verma@example.com', '88 Koramangala, Bengaluru', TRUE),
('PAT-1004', 'Sneha Reddy', '1994-08-19', 'FEMALE', '9900445566', 'sneha.reddy@example.com', '19 Jayanagar, Bengaluru', TRUE);

INSERT INTO availability_slots (doctor_id, slot_date, start_time, end_time, slot_status) VALUES
(1, CURDATE(), '09:00:00', '09:30:00', 'BOOKED'),
(1, CURDATE(), '09:30:00', '10:00:00', 'AVAILABLE'),
(1, CURDATE(), '10:00:00', '10:30:00', 'AVAILABLE'),
(2, CURDATE(), '10:00:00', '10:30:00', 'BOOKED'),
(2, CURDATE(), '10:30:00', '11:00:00', 'AVAILABLE'),
(3, CURDATE(), '11:00:00', '11:30:00', 'BLOCKED'),
(3, CURDATE(), '11:30:00', '12:00:00', 'AVAILABLE'),
(4, DATE_ADD(CURDATE(), INTERVAL 1 DAY), '09:30:00', '10:00:00', 'AVAILABLE');

INSERT INTO appointments (appointment_number, patient_id, doctor_id, slot_id, appointment_date, reason_for_visit, status) VALUES
('APT-2026-0001', 1, 1, 1, CURDATE(), 'Routine outpatient registration & general consultation', 'SCHEDULED'),
('APT-2026-0002', 2, 2, 4, CURDATE(), 'Scheduled follow-up visit', 'SCHEDULED');
