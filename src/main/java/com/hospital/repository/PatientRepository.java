
package com.hospital.repository;

import com.hospital.entity.Patient;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface PatientRepository extends JpaRepository<Patient, Integer> {

    // Display patients in ascending ID order
    List<Patient> findAllByOrderByPatientIdAsc();

    List<Patient> findByAdmissionDateBetween(
            LocalDate startDate, LocalDate endDate);

    List<Patient> findByAilmentContainingIgnoreCase(String ailment);

    List<Patient> findByAssignedDoctorIgnoreCase(String doctorName);
}
