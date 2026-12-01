package com.pe.atencion.reportes.service;

import com.pe.atencion.reportes.dto.EstadisticasGlobalesDto;
import com.pe.atencion.reportes.dto.ReporteAtencionDetalleDto;
import java.util.List;

public interface ReporteService {
    EstadisticasGlobalesDto obtenerEstadisticasGlobales();
    List<ReporteAtencionDetalleDto> obtenerAtencionesHoy(Long usuarioId);
    List<ReporteAtencionDetalleDto> obtenerAtencionesFiltradas(Long usuarioId, java.time.LocalDateTime inicio, java.time.LocalDateTime fin);
}
