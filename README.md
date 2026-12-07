# 🏥 Hospital Management System

A web-based **Hospital Management System** developed using Spring Boot REST API, Spring Data JPA, MySQL-compatible database (TiDB Cloud), HTML5, Bootstrap 5, and JavaScript.

#  LIVE DEMO

  [CLICK HERE TO OPEN THE LIVE WEBSITE](https://hospital-management-system-fxfp.onrender.com/)

**Live Application:** https://hospital-management-system-fxfp.onrender.com


# HOME PAGE:
![Hospital Management System Dashboard](https://raw.githubusercontent.com/poorvibudihal/hospital-management-system/4179c42f25b5cbd95985bd70c34861b6096832cf/Screenshot%202026-11-30%20174302.png)

# ADD PATIENT:
![Hospital Management System Interface](https://raw.githubusercontent.com/poorvibudihal/hospital-management-system/978ed70ce49ad1d1950ec377d3b47cdaf508ee64/Screenshot%202026-12-03%20231425.png)

# VIEW RECORD:
![Hospital Management System Interface](https://github.com/poorvibudihal/hospital-management-system/blob/c1c700388a1b9093261e5dfbe07a193b753f9ad1/Screenshot%202026-12-07%20102951.png).

#  Features

- Add new patients
- View all patients
- Search patients by ID
- Update patient details
- Delete patient records
- Generate admission date reports
- Generate ailment-wise reports
- Generate doctor-wise reports
- View patient count per doctor

#  Technologies Used

| Technology | Purpose |
|---|---|
| Java 17 | Backend programming |
| Spring Boot | Application development |
| Spring MVC | REST API development |
| Spring Data JPA | Database operations |
| Hibernate | ORM |
| MySQL / TiDB Cloud | Database |
| HTML5 | Frontend structure |
| CSS3 | Styling |
| Bootstrap 5 | Responsive UI |
| JavaScript | Frontend interactions |
| Maven | Dependency management |
| Docker | Application containerization |
| Render | Cloud deployment |
| Git & GitHub | Version control |

# Project Architecture

The application follows a layered architecture:

**REST Controller → Service → Spring Data JPA Repository → Database**

Frontend: HTML5 + Bootstrap 5 + Vanilla JavaScript Fetch API.

Frontend files are located in:

`src/main/resources/static/`

# REST API Endpoints

| Operation | Method | Endpoint | Status |
|---|---|---|---|
| Add Patient | POST | `/api/v1/patients` | 201 |
| List Patients | GET | `/api/v1/patients` | 200 |
| Get Patient by ID | GET | `/api/v1/patients/{patientId}` | 200 / 404 |
| Update Patient | PUT | `/api/v1/patients/{patientId}` | 200 / 400 / 404 |
| Delete Patient | DELETE | `/api/v1/patients/{patientId}` | 204 / 404 |
| Admission Date Report | GET | `/api/v1/patients/reports/admissions?start=yyyy-MM-dd&end=yyyy-MM-dd` | 200 |
| Ailment Report | GET | `/api/v1/patients/reports/ailment?ailment=` | 200 |
| Doctor Report | GET | `/api/v1/patients/reports/doctor?doctor=` | 200 |
| Patient Count per Doctor | GET | `/api/v1/patients/reports/doctor-count` | 200 |

# Sample JSON Request

```json
{
  "patientName": "Ravi Kumar",
  "age": 45,
  "gender": "Male",
  "admissionDate": "2026-11-20",
  "ailment": "Viral fever",
  "assignedDoctor": "Dr. Rao"
}
```

# Run Locally

# Prerequisites

- Java 17 or later
- Maven
- MySQL database

# Steps

1. Clone the repository:

```bash
git clone https://github.com/poorvibudihal/hospital-management-system.git
```

2. Open the project in Eclipse or Spring Tool Suite.

3. Configure database credentials in `application.properties` or using environment variables.

4. Run the application:

```bash
mvn spring-boot:run
```

5. Open your browser:

`http://localhost:8080`

The `hospital_db` database and tables are created automatically when the application connects successfully, using Hibernate's `ddl-auto=update` configuration.

# Deployment

- **Backend:** Spring Boot
- **Database:** TiDB Cloud Starter
- **Hosting:** Render
- **Containerization:** Docker


