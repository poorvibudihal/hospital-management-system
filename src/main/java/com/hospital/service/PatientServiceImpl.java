
package com.hospital.service;

import com.hospital.dto.PatientDTO;
import com.hospital.entity.Patient;
import com.hospital.exception.InvalidPatientException;
import com.hospital.exception.ResourceNotFoundException;
import com.hospital.repository.PatientRepository;
import com.hospital.repository.PatientIdCounterRepository;

import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;
import java.util.stream.Collectors;

@Service
@Transactional
public class PatientServiceImpl implements PatientService {

    private final PatientRepository repository;
    private final PatientIdCounterRepository counterRepository;

    @PersistenceContext
    private EntityManager entityManager;

    public PatientServiceImpl(
            PatientRepository repository,
            PatientIdCounterRepository counterRepository) {

        this.repository = repository;
        this.counterRepository = counterRepository;
    }

    // VALIDATE PATIENT DETAILS
    private void validate(PatientDTO dto) {

        if (dto.getAge() == null ||
                dto.getAge() < 0 ||
                dto.getAge() > 120) {

            throw new InvalidPatientException(
                    "Age must be between 0 and 120");
        }

        if (dto.getAilment() == null ||
                dto.getAilment().trim().isEmpty()) {

            throw new InvalidPatientException(
                    "Ailment must not be empty");
        }

        if (dto.getAssignedDoctor() == null ||
                dto.getAssignedDoctor().trim().isEmpty()) {

            throw new InvalidPatientException(
                    "Assigned doctor must not be empty");
        }
    }

    // CONVERT PATIENT ENTITY TO DTO
    private PatientDTO toDTO(Patient p) {

        PatientDTO d = new PatientDTO();

        d.setPatientId(p.getPatientId());
        d.setPatientName(p.getPatientName());
        d.setAge(p.getAge());
        d.setGender(p.getGender());
        d.setAdmissionDate(p.getAdmissionDate());
        d.setAilment(p.getAilment());
        d.setAssignedDoctor(p.getAssignedDoctor());

        return d;
    }

    // COPY DTO DATA INTO PATIENT ENTITY
    private void copy(PatientDTO d, Patient p) {

        p.setPatientName(d.getPatientName().trim());
        p.setAge(d.getAge());
        p.setGender(d.getGender().trim());
        p.setAdmissionDate(d.getAdmissionDate());
        p.setAilment(d.getAilment().trim());
        p.setAssignedDoctor(d.getAssignedDoctor().trim());
    }

    // FIND PATIENT BY ID
    private Patient findOrThrow(Integer id) {

        return repository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Patient not found with id " + id));
    }

    // ADD PATIENT WITH SEQUENTIAL ID
    @Override
    public PatientDTO addPatient(PatientDTO dto) {

        validate(dto);

        // Lock and read the counter row
        Long lastId = counterRepository.getLastIdForUpdate();

        if (lastId == null) {
            throw new IllegalStateException(
                    "Patient ID counter is missing");
        }

        // Generate the next ID safely
        Long nextIdLong = Math.addExact(lastId, 1L);

        // Convert to Integer because Patient uses Integer IDs
        Integer nextId = Math.toIntExact(nextIdLong);

        // Update the counter
        int updated = counterRepository.updateLastId(nextIdLong);

        if (updated != 1) {
            throw new IllegalStateException(
                    "Unable to update patient ID counter");
        }

        // Create patient with manually assigned ID
        Patient patient = new Patient();

        patient.setPatientId(nextId);

        copy(dto, patient);

        // Save patient in the same transaction
        entityManager.persist(patient);
        entityManager.flush();

        return toDTO(patient);
    }

    // GET ALL PATIENTS IN ASCENDING ID ORDER
    @Override
    @Transactional(readOnly = true)
    public List<PatientDTO> getAllPatients() {

        return repository.findAllByOrderByPatientIdAsc()
                .stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    // SEARCH PATIENT BY ID
    @Override
    @Transactional(readOnly = true)
    public PatientDTO getPatientById(Integer id) {

        return toDTO(findOrThrow(id));
    }

    // UPDATE PATIENT
    @Override
    public PatientDTO updatePatient(Integer id, PatientDTO dto) {

        validate(dto);

        Patient p = findOrThrow(id);

        copy(dto, p);

        return toDTO(repository.save(p));
    }

    // DELETE PATIENT
    @Override
    public void deletePatient(Integer id) {

        repository.delete(findOrThrow(id));
    }

    // SEARCH BY ADMISSION DATE
    @Override
    @Transactional(readOnly = true)
    public List<PatientDTO> getByAdmissionDates(
            LocalDate start, LocalDate end) {

        if (start == null || end == null) {
            throw new InvalidPatientException(
                    "Both start and end dates are required");
        }

        if (start.isAfter(end)) {
            throw new InvalidPatientException(
                    "Start date must not be after end date");
        }

        return repository.findByAdmissionDateBetween(start, end)
                .stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    // SEARCH BY AILMENT
    @Override
    @Transactional(readOnly = true)
    public List<PatientDTO> getByAilment(String ailment) {

        if (ailment == null || ailment.trim().isEmpty()) {
            throw new InvalidPatientException(
                    "Ailment keyword must not be empty");
        }

        return repository.findByAilmentContainingIgnoreCase(ailment.trim())
                .stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    // SEARCH BY DOCTOR
    @Override
    @Transactional(readOnly = true)
    public List<PatientDTO> getByDoctor(String doctor) {

        if (doctor == null || doctor.trim().isEmpty()) {
            throw new InvalidPatientException(
                    "Doctor name must not be empty");
        }

        return repository.findByAssignedDoctorIgnoreCase(doctor.trim())
                .stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    // COUNT PATIENTS BY DOCTOR
    @Override
    @Transactional(readOnly = true)
    public Map<String, Long> getPatientCountByDoctor() {

        Map<String, Long> grouped = repository.findAll()
                .stream()
                .collect(Collectors.groupingBy(
                        Patient::getAssignedDoctor,
                        TreeMap::new,
                        Collectors.counting()));

        return new LinkedHashMap<>(grouped);
    }
}
