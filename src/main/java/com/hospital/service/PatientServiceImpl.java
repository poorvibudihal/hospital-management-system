package com.hospital.service;

import com.hospital.dto.PatientDTO;
import com.hospital.entity.Patient;
import com.hospital.exception.InvalidPatientException;
import com.hospital.exception.ResourceNotFoundException;
import com.hospital.repository.PatientRepository;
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

    public PatientServiceImpl(PatientRepository repository) {
        this.repository = repository;
    }

    private void validate(PatientDTO dto) {
        if (dto.getAge() == null || dto.getAge() < 0 || dto.getAge() > 120) {
            throw new InvalidPatientException("Age must be between 0 and 120");
        }
        if (dto.getAilment() == null || dto.getAilment().trim().isEmpty()) {
            throw new InvalidPatientException("Ailment must not be empty");
        }
        if (dto.getAssignedDoctor() == null || dto.getAssignedDoctor().trim().isEmpty()) {
            throw new InvalidPatientException("Assigned doctor must not be empty");
        }
    }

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

    private void copy(PatientDTO d, Patient p) {
        p.setPatientName(d.getPatientName().trim());
        p.setAge(d.getAge());
        p.setGender(d.getGender().trim());
        p.setAdmissionDate(d.getAdmissionDate());
        p.setAilment(d.getAilment().trim());
        p.setAssignedDoctor(d.getAssignedDoctor().trim());
    }

    private Patient findOrThrow(Integer id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Patient not found with id " + id));
    }

    @Override
    public PatientDTO addPatient(PatientDTO dto) {
        validate(dto);
        Patient p = new Patient();
        copy(dto, p);
        return toDTO(repository.save(p));
    }

    @Override
    @Transactional(readOnly = true)
    public List<PatientDTO> getAllPatients() {
        return repository.findAll().stream().map(this::toDTO).collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public PatientDTO getPatientById(Integer id) {
        return toDTO(findOrThrow(id));
    }

    @Override
    public PatientDTO updatePatient(Integer id, PatientDTO dto) {
        validate(dto);
        Patient p = findOrThrow(id);
        copy(dto, p);
        return toDTO(repository.save(p));
    }

    @Override
    public void deletePatient(Integer id) {
        repository.delete(findOrThrow(id));
    }

    @Override
    @Transactional(readOnly = true)
    public List<PatientDTO> getByAdmissionDates(LocalDate start, LocalDate end) {
        if (start == null || end == null) {
            throw new InvalidPatientException("Both start and end dates are required");
        }
        if (start.isAfter(end)) {
            throw new InvalidPatientException("Start date must not be after end date");
        }
        return repository.findByAdmissionDateBetween(start, end).stream()
                .map(this::toDTO).collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<PatientDTO> getByAilment(String ailment) {
        if (ailment == null || ailment.trim().isEmpty()) {
            throw new InvalidPatientException("Ailment keyword must not be empty");
        }
        return repository.findByAilmentContainingIgnoreCase(ailment.trim()).stream()
                .map(this::toDTO).collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<PatientDTO> getByDoctor(String doctor) {
        if (doctor == null || doctor.trim().isEmpty()) {
            throw new InvalidPatientException("Doctor name must not be empty");
        }
        return repository.findByAssignedDoctorIgnoreCase(doctor.trim()).stream()
                .map(this::toDTO).collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public Map<String, Long> getPatientCountByDoctor() {
        Map<String, Long> grouped = repository.findAll().stream()
                .collect(Collectors.groupingBy(Patient::getAssignedDoctor, TreeMap::new, Collectors.counting()));
        return new LinkedHashMap<>(grouped);
    }
}
