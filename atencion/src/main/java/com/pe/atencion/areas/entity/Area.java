package com.pe.atencion.areas.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.EqualsAndHashCode;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.ToString;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;
import org.springframework.data.annotation.CreatedBy;
import org.springframework.data.annotation.LastModifiedBy;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "areas_atencion", uniqueConstraints = {
    @UniqueConstraint(columnNames = {"num_area"})
})
@Getter @Setter
@NoArgsConstructor
@EntityListeners(AuditingEntityListener.class)
@AllArgsConstructor
@ToString(exclude = {"areaPadre", "areasHijas"})
@EqualsAndHashCode(exclude = {"areaPadre", "areasHijas"})
public class Area {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_area")
    private Long idArea;

    @Column(name = "nombre", nullable = false, length = 200)
    private String nombre;

    @Column(name = "descripcion", length = 500)
    private String descripcion;

    @Column(name = "num_area", length = 50)
    private String numArea;

    @Column(name = "tipo", length = 50)
    private String tipo;

    @Column(name = "id_tipo_ate", length = 50)
    private String idTipoAte;

    @Column(name = "centro_costo", length = 100)
    private String centroCosto;

    @Column(name = "cent_cost_limite", precision = 15, scale = 2)
    private BigDecimal centCostLimite;

    @Column(name = "estado", length = 1)
    private String estado = "A";

    // JERARQUÍA
    @Column(name = "id_area_padre")
    private Long idAreaPadre;

    @Column(name = "nivel_jerarquia")
    private Integer nivelJerarquia = 1;

    @Column(name = "orden")
    private Integer orden = 0;

    // AUDITORÍA
    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @Column(name = "created_by", length = 100)
    @CreatedBy
    private String createdBy;

    @Column(name = "updated_by", length = 100)
    @LastModifiedBy
    private String updatedBy;

    // RELACIÓN RECURSIVA (padre-hijo)
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "id_area_padre", referencedColumnName = "id_area", insertable = false, updatable = false)
    private Area areaPadre;

    @OneToMany(mappedBy = "areaPadre", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<Area> areasHijas = new ArrayList<>();

    // CAMPOS TRANSIENT PARA FRONTEND
    @Transient
    private boolean tieneHijos;

    @Transient
    private int totalHijos;
}
