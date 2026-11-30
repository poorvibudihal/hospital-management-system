package com.hospital.service;

import com.hospital.dto.PatientDTO;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

public interface PatientService {

    PatientDTO addPatient(PatientDTO dto);

    List<PatientDTO> getAllPatients();

    PatientDTO getPatientById(Integer id);

    PatientDTO updatePatient(Integer id, PatientDTO dto);

    void deletePatient(Integer id);

    List<PatientDTO> getByAdmissionDates(LocalDate start, LocalDate end);

    List<PatientDTO> getByAilment(String ailment);

    List<PatientDTO> getByDoctor(String doctor);

    /** Patient count grouped by assigned doctor. */
    Map<String, Long> getPatientCountByDoctor();
}
