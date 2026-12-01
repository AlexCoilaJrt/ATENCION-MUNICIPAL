package com.pe.atencion.reportes.dto;

import com.pe.atencion.turnos.dto.TurnoResponseDto;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;
import java.util.Map;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class EstadisticasGlobalesDto {
    private long totalCiudadanosIngresados;
    private long totalAtendidos;
    private long totalEnEspera;
    private Map<String, Long> turnosPorArea;
    private List<RendimientoFuncionarioDto> rankingFuncionarios;
    private List<TurnoResponseDto> ultimosTurnos;
}
