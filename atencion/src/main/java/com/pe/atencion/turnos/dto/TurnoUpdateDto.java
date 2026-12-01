package com.pe.atencion.turnos.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TurnoUpdateDto {
    private String dniCiudadano;
    private String nombreCiudadano;
    private Long areaId;
    private String estado;
}
