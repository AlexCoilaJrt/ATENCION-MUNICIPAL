package com.pe.atencion.reportes.service.impl;

import com.pe.atencion.reportes.dto.EstadisticasGlobalesDto;
import com.pe.atencion.reportes.dto.RendimientoFuncionarioDto;
import com.pe.atencion.reportes.dto.ReporteAtencionDetalleDto;
import com.pe.atencion.reportes.service.ReporteService;
import com.pe.atencion.turnos.entity.Turno;
import com.pe.atencion.turnos.enums.EstadoTurno;
import com.pe.atencion.turnos.mapper.TurnoMapper;
import com.pe.atencion.turnos.repository.TurnoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ReporteServiceImpl implements ReporteService {

    private final TurnoRepository turnoRepository;
    private final TurnoMapper turnoMapper;

    @Override
    @Transactional(readOnly = true)
    public EstadisticasGlobalesDto obtenerEstadisticasGlobales() {
        long totalIngresados = turnoRepository.count();
        long totalAtendidos = turnoRepository.countByEstado(EstadoTurno.FINALIZADO);
        long totalEnEspera = turnoRepository.countByEstado(EstadoTurno.EN_ESPERA);

        Map<String, Long> porArea = turnoRepository.countByArea().stream()
                .collect(Collectors.toMap(
                        row -> (String) row[0],
                        row -> (Long) row[1]));

        List<RendimientoFuncionarioDto> ranking = turnoRepository.rendimientoPorFuncionario().stream()
                .map(row -> {
                    Long usuarioId = ((Number) row[0]).longValue();
                    String nombre = (String) row[1];
                    long count = ((Number) row[2]).longValue();
                    double promedioSegundos = ((Number) row[3]).doubleValue();
                    return RendimientoFuncionarioDto.builder()
                            .usuarioId(usuarioId)
                            .nombreCompleto(nombre)
                            .totalAtendidos(count)
                            .promedioSegundos(promedioSegundos)
                            .tiempoPromedioAtencion(formatearTiempo((long) promedioSegundos))
                            .build();
                })
                .sorted(Comparator.comparingLong(RendimientoFuncionarioDto::getTotalAtendidos).reversed())
                .collect(Collectors.toList());

        List<Turno> ultimos = turnoRepository.findUltimosConFetch().stream()
                .limit(50)
                .collect(Collectors.toList());

        return EstadisticasGlobalesDto.builder()
                .totalCiudadanosIngresados(totalIngresados)
                .totalAtendidos(totalAtendidos)
                .totalEnEspera(totalEnEspera)
                .turnosPorArea(porArea)
                .rankingFuncionarios(ranking)
                .ultimosTurnos(ultimos.stream().map(turnoMapper::toDto).collect(Collectors.toList()))
                .build();
    }

    @Override
    @Transactional(readOnly = true)
    public List<ReporteAtencionDetalleDto> obtenerAtencionesHoy(Long usuarioId) {
        LocalDateTime inicioHoy = java.time.LocalDate.now().atStartOfDay();
        List<Turno> turnos = turnoRepository.findByUsuarioIdAndEstadoAndFechaHoraCreacionAfterOrderByFechaHoraCreacionDesc(
                usuarioId, EstadoTurno.FINALIZADO, inicioHoy);

        return turnos.stream().map(t -> {
            String duracion = "0s";
            if (t.getHoraInicioAtencion() != null && t.getHoraFinAtencion() != null) {
                long segundos = Duration.between(t.getHoraInicioAtencion(), t.getHoraFinAtencion()).getSeconds();
                duracion = formatearTiempo(segundos);
            }

            return ReporteAtencionDetalleDto.builder()
                    .codigoTicket(t.getCodigoTicket())
                    .dni(t.getCiudadano().getDni())
                    .nombreCompleto(t.getCiudadano().getNombreCompleto())
                    .fechaSolicitud(t.getFechaHoraCreacion())
                    .fechaAtencionInicio(t.getHoraInicioAtencion())
                    .fechaFinalizacion(t.getHoraFinAtencion())
                    .tiempoAtencion(duracion)
                    .build();
        }).collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<ReporteAtencionDetalleDto> obtenerAtencionesFiltradas(Long usuarioId, LocalDateTime inicio, LocalDateTime fin) {
        List<Turno> turnos = turnoRepository.findByUsuarioIdAndFechas(usuarioId, inicio, fin);

        return turnos.stream().map(t -> {
            String duracion = "0s";
            if (t.getHoraInicioAtencion() != null && t.getHoraFinAtencion() != null) {
                long segundos = Duration.between(t.getHoraInicioAtencion(), t.getHoraFinAtencion()).getSeconds();
                duracion = formatearTiempo(segundos);
            }

            return ReporteAtencionDetalleDto.builder()
                    .codigoTicket(t.getCodigoTicket())
                    .dni(t.getCiudadano().getDni())
                    .nombreCompleto(t.getCiudadano().getNombreCompleto())
                    .fechaSolicitud(t.getFechaHoraCreacion())
                    .fechaAtencionInicio(t.getHoraInicioAtencion())
                    .fechaFinalizacion(t.getHoraFinAtencion())
                    .tiempoAtencion(duracion)
                    .build();
        }).collect(Collectors.toList());
    }

    private String formatearTiempo(long segundos) {
        if (segundos == 0) return "0s";
        long m = segundos / 60;
        long s = segundos % 60;
        if (m > 0) return String.format("%02dm %02ds", m, s);
        return s + "s";
    }
}
