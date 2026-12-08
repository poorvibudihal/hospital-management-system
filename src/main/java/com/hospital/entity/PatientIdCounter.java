
package com.hospital.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "patient_id_counter")
public class PatientIdCounter {

    @Id
    private Integer id;

    @Column(name = "last_id", nullable = false)
    private Long lastId;

    public PatientIdCounter() {
    }

    public Integer getId() {
        return id;
    }

    public void setId(Integer id) {
        this.id = id;
    }

    public Long getLastId() {
        return lastId;
    }

    public void setLastId(Long lastId) {
        this.lastId = lastId;
    }
}
