package com.pe.atencion.reportes.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RendimientoFuncionarioDto {
    private Long usuarioId;
    private String nombreCompleto;
    private long totalAtendidos;
    private String tiempoPromedioAtencion; // Ej: "05m 20s"
    private double promedioSegundos;
}
