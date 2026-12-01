package com.pe.atencion.pantallas.service.impl;

import com.pe.atencion.areas.entity.Area;
import com.pe.atencion.areas.repository.AreaRepository;
import com.pe.atencion.pantallas.dto.PantallaTVDto;
import com.pe.atencion.pantallas.entity.PantallaTV;
import com.pe.atencion.pantallas.mapper.PantallaTVMapper;
import com.pe.atencion.pantallas.repository.PantallaTVRepository;
import com.pe.atencion.pantallas.service.PantallaTVService;
import com.pe.atencion.reportes.entity.LogLlamadaVoz;
import com.pe.atencion.reportes.repository.LogLlamadaVozRepository;
import com.pe.atencion.turnos.dto.TurnoResponseDto;
import com.pe.atencion.turnos.entity.Turno;
import com.pe.atencion.turnos.enums.EstadoTurno;
import com.pe.atencion.turnos.mapper.TurnoMapper;
import com.pe.atencion.turnos.repository.TurnoRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
@Transactional
public class PantallaTVServiceImpl implements PantallaTVService {

    private final PantallaTVRepository pantallaRepository;
    private final AreaRepository areaRepository;
    private final TurnoRepository turnoRepository;
    private final LogLlamadaVozRepository logLlamadaVozRepository;
    private final PantallaTVMapper pantallaMapper;
    private final TurnoMapper turnoMapper;

    @Override
    public PantallaTVDto crearPantalla(PantallaTVDto dto) {
        log.info("Creando nueva pantalla TV: {}", dto.getNombre());
        PantallaTV pantalla = PantallaTV.builder()
                .nombre(dto.getNombre())
                .ubicacion(dto.getUbicacion())
                .repeticionesVoz(dto.getRepeticionesVoz() != null ? dto.getRepeticionesVoz() : 3)
                .build();
        return pantallaMapper.toDto(pantallaRepository.save(pantalla));
    }

    @Override
    public PantallaTVDto actualizarPantalla(Long id, PantallaTVDto dto) {
        PantallaTV pantalla = pantallaRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Pantalla no encontrada"));
        pantalla.setNombre(dto.getNombre());
        pantalla.setUbicacion(dto.getUbicacion());
        if (dto.getRepeticionesVoz() != null) {
            pantalla.setRepeticionesVoz(dto.getRepeticionesVoz());
        }
        pantalla.setActivo(dto.getActivo() != null && dto.getActivo());
        pantalla.setCampanasPausadas(dto.getCampanasPausadas() != null ? dto.getCampanasPausadas() : false);
        pantalla.setHoraInicio(dto.getHoraInicio());
        pantalla.setHoraFin(dto.getHoraFin());
        return pantallaMapper.toDto(pantallaRepository.save(pantalla));
    }

    @Override
    @Transactional(readOnly = true)
    public List<PantallaTVDto> listarTodas() {
        return pantallaRepository.findAll().stream()
                .map(pantallaMapper::toDto).collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<PantallaTVDto> listarActivas() {
        return pantallaRepository.findByActivoTrue().stream()
                .map(pantallaMapper::toDto).collect(Collectors.toList());
    }

    @Override
    public void eliminarPantalla(Long id) {
        pantallaRepository.deleteById(id);
    }

    @Override
    public PantallaTVDto vincularAreas(Long pantallaId, List<Long> areaIds) {
        log.info("Vinculando áreas {} a la pantalla {}", areaIds, pantallaId);
        
        PantallaTV pantalla = pantallaRepository.findById(pantallaId)
                .orElseThrow(() -> new IllegalArgumentException("Pantalla no encontrada"));

        List<Area> areas = areaRepository.findAllById(areaIds);
        pantalla.setAreas(areas);

        return pantallaMapper.toDto(pantallaRepository.save(pantalla));
    }

    @Override
    @Transactional(readOnly = true)
    public List<TurnoResponseDto> obtenerTurnosParaPantalla(Long pantallaId) {
        PantallaTV pantalla = pantallaRepository.findById(pantallaId)
                .orElseThrow(() -> new IllegalArgumentException("Pantalla no encontrada"));

        List<Long> areaIds = pantalla.getAreas().stream()
                .map(Area::getIdArea).collect(Collectors.toList());

        LocalDateTime inicioHoy = LocalDate.now().atStartOfDay();

        List<Turno> turnosAtencion;
        List<Turno> turnosEspera;

        if (areaIds.isEmpty()) {
            // Caso GLOBAL
            log.info("VISUALIZACIÓN: TV {} es GLOBAL. Cargando turnos.", pantalla.getNombre());
            turnosAtencion = turnoRepository.findByEstadoInAndFechaHoraCreacionAfter(List.of(EstadoTurno.EN_ATENCION), inicioHoy);
            turnosEspera = turnoRepository.findByEstadoInAndFechaHoraCreacionAfter(List.of(EstadoTurno.EN_ESPERA), inicioHoy);
        } else {
            // Caso VINCULADO
            turnosAtencion = turnoRepository.findByAreaIdAreaInAndEstadoInAndFechaHoraCreacionAfter(areaIds, List.of(EstadoTurno.EN_ATENCION), inicioHoy);
            turnosEspera = turnoRepository.findByAreaIdAreaInAndEstadoInAndFechaHoraCreacionAfter(areaIds, List.of(EstadoTurno.EN_ESPERA), inicioHoy);
        }

        List<Turno> turnos = new ArrayList<>();
        turnos.addAll(turnosAtencion);
        turnos.addAll(turnosEspera);

        List<Turno> sortedTurnos = turnos.stream()
                .sorted((t1, t2) -> {
                    // Prioridad 1: EN_ATENCION primero
                    if (t1.getEstado() != t2.getEstado()) {
                        return t1.getEstado() == EstadoTurno.EN_ATENCION ? -1 : 1;
                    }
                    // Prioridad 2: El más antiguo primero (orden de llegada)
                    return t1.getFechaHoraCreacion().compareTo(t2.getFechaHoraCreacion());
                })
                .limit(25)
                .collect(Collectors.toList());

        // Batch: cargar el último log de voz para todos los turnos en una sola consulta
        List<Long> turnoIds = sortedTurnos.stream().map(Turno::getId).collect(Collectors.toList());
        Map<Long, LogLlamadaVoz> ultimoLogPorTurno = logLlamadaVozRepository
                .findByTurnoIdInOrderByFechaHoraDesc(turnoIds)
                .stream()
                .collect(Collectors.toMap(
                        log -> log.getTurno().getId(),
                        log -> log,
                        (existente, reemplazo) -> existente
                ));

        return sortedTurnos.stream()
                .map(t -> turnoMapper.toDto(t, ultimoLogPorTurno.get(t.getId())))
                .collect(Collectors.toList());
    }

    @Override
    public void cambiarEstado(Long id, boolean activo) {
        log.info("Cambiando estado de pantalla {} a activo={}", id, activo);
        PantallaTV pantalla = pantallaRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Pantalla no encontrada"));
        pantalla.setActivo(activo);
        pantallaRepository.save(pantalla);
    }

    @Override
    public void proyectarCampana(Long pantallaId, Long campanaId) {
        log.info("FORZADO: Proyectando campaña {} en pantalla {}", campanaId, pantallaId);
        PantallaTV pantalla = pantallaRepository.findById(pantallaId)
                .orElseThrow(() -> new IllegalArgumentException("Pantalla no encontrada"));
        pantalla.setCampanaForzadaId(campanaId);
        pantallaRepository.save(pantalla);
    }

    @Override
    public void pausarCampanas(Long pantallaId, boolean pausada) {
        log.info("{} campañas en la pantalla {}", pausada ? "Pausando" : "Reanudando", pantallaId);
        PantallaTV pantalla = pantallaRepository.findById(pantallaId)
                .orElseThrow(() -> new IllegalArgumentException("Pantalla no encontrada"));
        pantalla.setCampanasPausadas(pausada);
        pantallaRepository.save(pantalla);
    }

    @Override
    public void liberarPantalla(Long pantallaId) {
        log.info("LIBERACIÓN: Quitando forzado de la pantalla {}", pantallaId);
        PantallaTV pantalla = pantallaRepository.findById(pantallaId)
                .orElseThrow(() -> new IllegalArgumentException("Pantalla no encontrada"));
        pantalla.setCampanaForzadaId(null);
        pantallaRepository.save(pantalla);
    }
}
