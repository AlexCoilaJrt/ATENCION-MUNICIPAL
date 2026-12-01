package com.pe.atencion.ciudadano.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "ciudadanos")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Ciudadano {

    public enum TipoDocumento {
        DNI, CARNET_EXTRANJERIA
    }

    @Id
    @Column(name = "dni", length = 12, nullable = false)
    private String dni;

    @Enumerated(EnumType.STRING)
    @Column(name = "tipo_documento", length = 20)
    @Builder.Default
    private TipoDocumento tipoDocumento = TipoDocumento.DNI;

    @Column(name = "nombres", nullable = false, length = 150)
    private String nombres;

    @Column(name = "apellidos", nullable = false, length = 150)
    private String apellidos;

    // Campos opcionales de contacto
    @Column(name = "telefono", length = 15)
    private String telefono;

    @Column(name = "email", length = 150)
    private String email;

    @Column(name = "pais", length = 80)
    private String pais;

    @Column(name = "activo")
    @Builder.Default
    private boolean activo = true;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    // Nombre completo para uso rápido
    @Transient
    public String getNombreCompleto() {
        return nombres + " " + apellidos;
    }
}
