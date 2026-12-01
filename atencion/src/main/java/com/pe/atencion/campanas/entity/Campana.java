package com.pe.atencion.campanas.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "campanas_multimedia")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Campana {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 100)
    private String titulo;

    @Column(length = 200)
    private String subtitulo;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String url;

    @Column(nullable = false, length = 20)
    private String tipo; // VIDEO, IMAGE

    @Builder.Default
    @com.fasterxml.jackson.annotation.JsonProperty("isGlobal")
    private Boolean isGlobal = true;

    @com.fasterxml.jackson.annotation.JsonProperty("isGlobal")
    public Boolean getIsGlobal() {
        return isGlobal;
    }

    @com.fasterxml.jackson.annotation.JsonProperty("isGlobal")
    public void setIsGlobal(Boolean isGlobal) {
        this.isGlobal = isGlobal;
    }

    @ManyToMany(fetch = FetchType.LAZY)
    @JoinTable(
        name = "campanas_pantallas",
        joinColumns = @JoinColumn(name = "campana_id"),
        inverseJoinColumns = @JoinColumn(name = "pantalla_id")
    )
    @com.fasterxml.jackson.annotation.JsonIgnoreProperties({"areas"})
    private java.util.List<com.pe.atencion.pantallas.entity.PantallaTV> pantallas = new java.util.ArrayList<>();

    @Builder.Default
    private Boolean activo = true;

    @Column
    @Builder.Default
    private Integer duracion = 30;

    @Column(name = "orden")
    @Builder.Default
    private Integer orden = 0;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;
}
