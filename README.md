# Hospital Appointment and Patient Administration System

Administrative outpatient clinic system built with **Angular 19**, **Spring Boot 3.4 (Java 21)**, and **MySQL 8+ (InnoDB)**.

> **Scope Note:** Designed strictly for administrative demonstration (departments, doctors, patients, availability slots, and appointments). Does not store clinical diagnoses, medical records, prescriptions, or billing.

## Project Structure
- `backend/` — Spring Boot REST API (`http://localhost:8080/api`)
- `frontend/` — Angular 19 standalone SPA (`http://localhost:4200`)
- `database/` — MySQL InnoDB DDL (`schema.sql`), sample seed data (`seed.sql`), and ER diagram (`ER-Diagram.md`)
- `postman/` — Postman collection (`Hospital-Appointment-Admin.postman_collection.json`)

## Prerequisites
- Java 21 (`C:\Program Files\Java\jdk-21.0.12.1`)
- Maven 3.10+ (`C:\Tools\apache-maven-3.10.0`)
- Node.js 20+ & npm
- MySQL Server 8+ running on `localhost:3306`

## 1. Database Setup (MySQL)
Run the schema and seed scripts in MySQL Workbench or CLI:
```sql
SOURCE database/schema.sql;
SOURCE database/seed.sql;
```

## 2. Run Spring Boot Backend
Set your MySQL credentials (defaults: `root` / `root`) and start the API:
```powershell
$env:JAVA_HOME = "C:\Program Files\Java\jdk-21.0.12.1"
$env:DB_USERNAME = "root"
$env:DB_PASSWORD = "<your_mysql_password>"
mvn -f backend\pom.xml spring-boot:run
```

## 3. Run Angular Frontend
```powershell
npm --prefix frontend start
```
Open `http://localhost:4200` in your browser.

## 4. Verify with Postman
Import `postman/Hospital-Appointment-Admin.postman_collection.json` into Postman to test:
- Full CRUD for `/api/departments`, `/api/doctors`, `/api/patients`, `/api/availability-slots`, and `/api/appointments`
- Double-booking rejection (`409 Conflict`)
- Overlapping slot & invalid time order rejection (`409 Conflict` / `400 Bad Request`)
- Rescheduling (releases old slot, reserves new slot) & Cancellation (releases slot)
- Safe deactivation of doctors/patients with appointment history
