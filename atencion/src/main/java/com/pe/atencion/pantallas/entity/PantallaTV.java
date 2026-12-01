package com.pe.atencion.pantallas.entity;

import com.pe.atencion.areas.entity.Area;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "pantallas_tv")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PantallaTV {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "nombre", nullable = false, length = 100)
    private String nombre; // Ej: "TV Hall Principal"

    @Column(name = "ubicacion", length = 200)
    private String ubicacion;

    @Column(name = "repeticiones_voz")
    @Builder.Default
    private Integer repeticionesVoz = 3;

    @Column(name = "activo")
    @Builder.Default
    private Boolean activo = true;

    @Builder.Default
    @ManyToMany(fetch = FetchType.LAZY)
    @JoinTable(
        name = "pantallas_areas",
        joinColumns = @JoinColumn(name = "pantalla_id"),
        inverseJoinColumns = @JoinColumn(name = "area_id")
    )
    private List<Area> areas = new ArrayList<>();

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "campana_forzada_id")
    private Long campanaForzadaId;

    @Column(name = "campanas_pausadas")
    @Builder.Default
    private Boolean campanasPausadas = false;

    @Column(name = "hora_inicio", length = 5)
    private String horaInicio;

    @Column(name = "hora_fin", length = 5)
    private String horaFin;

    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
}
