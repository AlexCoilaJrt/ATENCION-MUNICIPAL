package com.pe.atencion.turnos.dto;

import com.fasterxml.jackson.annotation.JsonFormat;
import com.pe.atencion.turnos.enums.EstadoTurno;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class TurnoResponseDto {

    private Long id;
    private String codigoTicket;
    private String dniCiudadano;
    private String nombreCiudadano;
    private Long areaId;
    private String nombreArea;
    private String funcionarioAsignado;
    private String ventanilla;
    private EstadoTurno estado;

    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime fechaHoraCreacion;

    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime horaInicioAtencion;

    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime horaFinAtencion;

    private String observaciones;

    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss.SSS")
    private LocalDateTime fechaUltimoLlamado;

    private Long idUltimoLlamado;
}
