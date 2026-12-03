![image alt](https://github.com/poorvibudihal/hospital-management-system/blob/4179c42f25b5cbd95985bd70c34861b6096832cf/Screenshot%202026-11-30%20174302.png)
# Hospital Management System (Spring Boot REST API + Bootstrap UI)
![image alt](https://github.com/poorvibudihal/hospital-management-system/blob/978ed70ce49ad1d1950ec377d3b47cdaf508ee64/Screenshot%202026-12-03%20231425.png).

Layers: REST Controller -> Service -> Spring Data JPA Repository -> MySQL (`Patients` table).
Frontend (HTML5 + Bootstrap 5 + Vanilla JS fetch) is in `src/main/resources/static/`.

## Run
1. Install Java 17+ and MySQL, and start MySQL.
2. Edit `src/main/resources/application.properties` (or set env vars DB_USER / DB_PASSWORD).
   Database `hospital_db` and table `Patients` are created automatically.
3. Run `HospitalManagementApplication` (STS: right-click project > Run As > Spring Boot App)
   or `mvn spring-boot:run`.
4. Open http://localhost:8080

## API
| Operation | Method | Path | Status |
|---|---|---|---|
| Add | POST | /api/v1/patients | 201 |
| List | GET | /api/v1/patients | 200 |
| Get by id | GET | /api/v1/patients/{patientId} | 200 / 404 |
| Update | PUT | /api/v1/patients/{patientId} | 200 / 400 / 404 |
| Delete | DELETE | /api/v1/patients/{patientId} | 204 / 404 |
| Report: dates | GET | /api/v1/patients/reports/admissions?start=yyyy-MM-dd&end=yyyy-MM-dd | 200 |
| Report: ailment | GET | /api/v1/patients/reports/ailment?ailment= | 200 |
| Report: doctor | GET | /api/v1/patients/reports/doctor?doctor= | 200 |
| Report: count per doctor | GET | /api/v1/patients/reports/doctor-count | 200 |

Sample body:
{"patientName":"Ravi Kumar","age":45,"gender":"Male","admissionDate":"2026-11-20","ailment":"Viral fever","assignedDoctor":"Dr. Rao"}
|LIVE DEMO| 
|Deployed website:https://hospital-management-system-fxfp.onrender.com/|
