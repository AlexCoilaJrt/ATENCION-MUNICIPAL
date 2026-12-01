package com.pe.atencion.turnos.entity;

import com.pe.atencion.areas.entity.Area;
import com.pe.atencion.ciudadano.entity.Ciudadano;
import com.pe.atencion.turnos.enums.EstadoTurno;
import com.pe.atencion.usuarios.entity.Usuario;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "turnos")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Turno {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "codigo_ticket", nullable = false, length = 20, unique = true)
    private String codigoTicket; // Ej: OTI-001

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "dni_ciudadano", nullable = false)
    private Ciudadano ciudadano;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "area_id", nullable = false)
    private Area area;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "usuario_id")
    private Usuario usuario; // El funcionario que atiende (puede ser nulo al inicio)

    @Enumerated(EnumType.STRING)
    @Column(name = "estado", nullable = false, length = 20)
    @Builder.Default
    private EstadoTurno estado = EstadoTurno.EN_ESPERA;

    @CreationTimestamp
    @Column(name = "fecha_hora_creacion", updatable = false)
    private LocalDateTime fechaHoraCreacion;

    @Column(name = "hora_inicio_atencion")
    private LocalDateTime horaInicioAtencion;

    @Column(name = "hora_fin_atencion")
    private LocalDateTime horaFinAtencion;

    @Column(name = "observaciones", columnDefinition = "TEXT")
    private String observaciones;
}
