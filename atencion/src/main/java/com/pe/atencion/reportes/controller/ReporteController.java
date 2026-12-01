package com.pe.atencion.reportes.controller;

import com.pe.atencion.areas.dto.RespuestaGeneralDto;
import com.pe.atencion.reportes.entity.LogLlamadaVoz;
import com.pe.atencion.reportes.repository.LogLlamadaVozRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/reportes")
@RequiredArgsConstructor
public class ReporteController {

    private final LogLlamadaVozRepository voiceLogRepository;
    private final com.pe.atencion.reportes.service.ReporteService reporteService;

    @GetMapping("/global")
    public ResponseEntity<RespuestaGeneralDto<com.pe.atencion.reportes.dto.EstadisticasGlobalesDto>> obtenerEstadisticasGlobales() {
        return ResponseEntity.ok(RespuestaGeneralDto.exitoso("Estadísticas globales obtenidas", reporteService.obtenerEstadisticasGlobales()));
    }

    @GetMapping("/llamadas")
    public ResponseEntity<RespuestaGeneralDto<List<LogLlamadaVoz>>> obtenerHistorialLlamadas(
            @RequestParam(required = false) Long usuarioId) {
        
        List<LogLlamadaVoz> logs = (usuarioId != null)
                ? voiceLogRepository.findByUsuarioIdOrderByFechaHoraDesc(usuarioId)
                : voiceLogRepository.findAll();

        return ResponseEntity.ok(RespuestaGeneralDto.exitoso("Auditoría de llamados obtenida", logs));
    }

    @GetMapping("/mis-atenciones")
    public ResponseEntity<RespuestaGeneralDto<List<com.pe.atencion.reportes.dto.ReporteAtencionDetalleDto>>> obtenerMisAtenciones(
            @RequestParam Long usuarioId,
            @RequestParam(required = false) String fechaInicio,
            @RequestParam(required = false) String fechaFin) {
        
        java.time.LocalDateTime inicio = null;
        java.time.LocalDateTime fin = null;

        if (fechaInicio != null && !fechaInicio.trim().isEmpty()) {
            inicio = java.time.LocalDate.parse(fechaInicio).atStartOfDay();
        }
        if (fechaFin != null && !fechaFin.trim().isEmpty()) {
            fin = java.time.LocalDate.parse(fechaFin).atTime(23, 59, 59);
        }

        if (inicio != null || fin != null) {
            return ResponseEntity.ok(RespuestaGeneralDto.exitoso("Reporte de atenciones filtrado obtenido", 
                    reporteService.obtenerAtencionesFiltradas(usuarioId, inicio, fin)));
        }

        return ResponseEntity.ok(RespuestaGeneralDto.exitoso("Reporte de atenciones obtenido", 
                reporteService.obtenerAtencionesHoy(usuarioId)));
    }
}
