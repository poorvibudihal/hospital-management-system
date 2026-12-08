
package com.hospital.repository;

import com.hospital.entity.PatientIdCounter;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

@Repository
public interface PatientIdCounterRepository
        extends JpaRepository<PatientIdCounter, Integer> {

    // Lock the counter row and get the last generated patient ID
    @Query(value = """
            SELECT last_id
            FROM patient_id_counter
            WHERE id = 1
            FOR UPDATE
            """, nativeQuery = true)
    Long getLastIdForUpdate();

    // Update the last generated patient ID
    @Modifying
    @Query(value = """
            UPDATE patient_id_counter
            SET last_id = :newId
            WHERE id = 1
            """, nativeQuery = true)
    int updateLastId(@Param("newId") Long newId);
}
