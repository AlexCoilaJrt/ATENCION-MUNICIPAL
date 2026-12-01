package com.pe.atencion.turnos.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TurnoStatsDto {
    private long enEspera;
    private long enAtencion;
    private long misAtenciones;
}
