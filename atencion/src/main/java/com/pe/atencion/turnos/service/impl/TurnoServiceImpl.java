package com.pe.atencion.turnos.service.impl;

import com.pe.atencion.areas.entity.Area;
import com.pe.atencion.areas.repository.AreaRepository;
import com.pe.atencion.ciudadano.entity.Ciudadano;
import com.pe.atencion.ciudadano.repository.CiudadanoRepository;
import com.pe.atencion.reportes.entity.LogLlamadaVoz;
import com.pe.atencion.reportes.repository.LogLlamadaVozRepository;
import com.pe.atencion.turnos.dto.TurnoCreateDto;
import com.pe.atencion.turnos.dto.TurnoResponseDto;
import com.pe.atencion.turnos.dto.TurnoStatsDto;
import com.pe.atencion.turnos.dto.TurnoUpdateDto;
import com.pe.atencion.turnos.entity.Turno;
import com.pe.atencion.turnos.enums.EstadoTurno;
import com.pe.atencion.turnos.mapper.TurnoMapper;
import com.pe.atencion.turnos.repository.TurnoRepository;
import com.pe.atencion.turnos.service.CodigoTicketGenerator;
import com.pe.atencion.turnos.service.TurnoService;
import com.pe.atencion.usuarios.entity.Usuario;
import com.pe.atencion.usuarios.repository.UsuarioRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;
import org.springframework.data.jpa.domain.Specification;
import jakarta.persistence.criteria.Predicate;
import java.util.ArrayList;

@Service
@RequiredArgsConstructor
@Slf4j
@Transactional
public class TurnoServiceImpl implements TurnoService {

        private final TurnoRepository turnoRepository;
        private final CiudadanoRepository ciudadanoRepository;
        private final AreaRepository areaRepository;
        private final UsuarioRepository usuarioRepository;
        private final TurnoMapper turnoMapper;
        private final CodigoTicketGenerator ticketGenerator;
        private final LogLlamadaVozRepository logLlamadaVozRepository;

        @Override
        public TurnoResponseDto generarTurno(TurnoCreateDto dto) {
                log.info("Generando ticket para ciudadano: {}", dto.getDniCiudadano());

                Ciudadano ciudadano = ciudadanoRepository.findById(dto.getDniCiudadano())
                                .orElseGet(() -> {
                                        if ("00000000".equals(dto.getDniCiudadano())) {
                                                Ciudadano anonimo = Ciudadano.builder()
                                                                .dni("00000000")
                                                                .nombres("Público")
                                                                .apellidos("General")
                                                                .activo(true)
                                                                .build();
                                                return ciudadanoRepository.save(anonimo);
                                        }
                                        throw new IllegalArgumentException(
                                                        "Ciudadano no encontrado. Debe registrarse primero.");
                                });

                Area area = areaRepository.findById(dto.getAreaId())
                                .orElseThrow(() -> new IllegalArgumentException("Área de atención no válida."));

                // Generar código Ej: ADM-001
                String codigo = ticketGenerator.generarCodigo(area);

                Turno turno = Turno.builder()
                                .codigoTicket(codigo)
                                .ciudadano(ciudadano)
                                .area(area)
                                .estado(EstadoTurno.EN_ESPERA)
                                .build();

                return turnoMapper.toDto(turnoRepository.save(turno));
        }

        @Override
        public TurnoResponseDto llamarSiguiente(Long areaId, String emailFuncionario) {
                log.info("Funcionario {} llamando siguiente del área {}", emailFuncionario, areaId);

                Usuario funcionario = usuarioRepository.findByEmail(emailFuncionario)
                                .orElseThrow(() -> new IllegalArgumentException("Funcionario no encontrado"));

                // 1. Verificar si ya tiene una atención en curso (Usando .getId() correcto)
                turnoRepository.findByUsuarioIdAndEstadoIn(funcionario.getId(),
                                List.of(EstadoTurno.EN_ATENCION, EstadoTurno.EN_PAUSA))
                                .ifPresent(t -> {
                                        throw new IllegalStateException(
                                                        "Ya tienes una atención en curso. Finalízala antes de llamar al siguiente.");
                                });

                // 2. Obtener el siguiente de la cola de espera de forma ATÓMICA (Bloqueo
                // Pesimista)
                Turno siguiente = turnoRepository.findSiguienteParaAtender(areaId)
                                .orElseThrow(() -> new IllegalStateException(
                                                "No hay ciudadanos en espera para esta área."));
                siguiente.setUsuario(funcionario);
                siguiente.setEstado(EstadoTurno.EN_ATENCION);
                siguiente.setHoraInicioAtencion(LocalDateTime.now());

                System.out.println("DEBUG: Guardando turno y registrando voz");
                Turno guardado = turnoRepository.save(siguiente);

                // AUDITORÍA: Registrar llamado de voz
                registrarLlamadaVoz(guardado, funcionario);

                return turnoMapper.toDto(guardado);
        }

        @Override
        @Transactional
        public TurnoResponseDto llamarTicketEspecifico(Long turnoId, String emailFuncionario) {
                log.info("Funcionario {} llamando ticket específico ID {}", emailFuncionario, turnoId);

                Usuario funcionario = usuarioRepository.findByEmail(emailFuncionario)
                                .orElseThrow(() -> new IllegalArgumentException("Funcionario no encontrado"));

                // Verificar si ya tiene una atención en curso
                turnoRepository.findByUsuarioIdAndEstadoIn(funcionario.getId(),
                                List.of(EstadoTurno.EN_ATENCION, EstadoTurno.EN_PAUSA))
                                .ifPresent(t -> {
                                        throw new IllegalStateException(
                                                        "Ya tienes una atención en curso. Finalízala antes de llamar al siguiente.");
                                });

                // Buscar el ticket específico y validar que esté en espera
                Turno turno = turnoRepository.findById(turnoId)
                                .orElseThrow(() -> new IllegalArgumentException("Ticket no encontrado"));

                if (turno.getEstado() != EstadoTurno.EN_ESPERA) {
                        throw new IllegalStateException("Este ticket ya no está en espera.");
                }

                turno.setUsuario(funcionario);
                turno.setEstado(EstadoTurno.EN_ATENCION);
                turno.setHoraInicioAtencion(LocalDateTime.now());

                Turno guardado = turnoRepository.save(turno);
                registrarLlamadaVoz(guardado, funcionario);

                return turnoMapper.toDto(guardado);
        }

        @Override
        public TurnoResponseDto rellamar(Long turnoId, String emailFuncionario) {
                log.info("Funcionario {} re-llamando turno ID {}", emailFuncionario, turnoId);

                Turno turno = turnoRepository.findById(turnoId)
                                .orElseThrow(() -> new IllegalArgumentException("Turno no encontrado"));

                Usuario funcionario = usuarioRepository.findByEmail(emailFuncionario)
                                .orElseThrow(() -> new IllegalArgumentException("Funcionario no encontrado"));

                if (turno.getEstado() != EstadoTurno.EN_ATENCION) {
                        throw new IllegalStateException("Solo se puede re-llamar un turno que esté en atención.");
                }

                registrarLlamadaVoz(turno, funcionario);
                return turnoMapper.toDto(turno);
        }

        private void registrarLlamadaVoz(Turno turno, Usuario funcionario) {
                LogLlamadaVoz logVoz = LogLlamadaVoz.builder()
                                .turno(turno)
                                .usuario(funcionario)
                                .build();
                logLlamadaVozRepository.save(logVoz);
                logLlamadaVozRepository.flush();
        }

        @Override
        public TurnoResponseDto finalizarAtencion(Long turnoId, String observaciones) {
                Turno turno = turnoRepository.findById(turnoId)
                                .orElseThrow(() -> new IllegalArgumentException("Turno no encontrado"));

                if (turno.getEstado() != EstadoTurno.EN_ATENCION) {
                        throw new IllegalStateException("Solo se pueden finalizar turnos en estado de atención.");
                }

                turno.setEstado(EstadoTurno.FINALIZADO);
                turno.setHoraFinAtencion(LocalDateTime.now());
                turno.setObservaciones(observaciones);

                return turnoMapper.toDto(turnoRepository.save(turno));
        }

        @Override
        public TurnoResponseDto cancelarTurno(Long turnoId) {
                Turno turno = turnoRepository.findById(turnoId)
                                .orElseThrow(() -> new IllegalArgumentException("Turno no encontrado"));

                turno.setEstado(EstadoTurno.CANCELADO);
                turno.setUsuario(null); // Liberar funcionario si estaba asignado
                turno.setHoraFinAtencion(LocalDateTime.now());
                return turnoMapper.toDto(turnoRepository.save(turno));
        }

        @Override
        public TurnoResponseDto regresarACola(Long turnoId) {
                Turno turno = turnoRepository.findById(turnoId)
                                .orElseThrow(() -> new IllegalArgumentException("Turno no encontrado"));

                if (turno.getEstado() != EstadoTurno.EN_ATENCION) {
                        throw new IllegalStateException(
                                        "Solo se pueden regresar a cola turnos que estaban en atención.");
                }

                // Reseteamos el turno para que vuelva a estar en espera
                turno.setEstado(EstadoTurno.EN_ESPERA);
                turno.setUsuario(null);
                turno.setHoraInicioAtencion(null);
                turno.setHoraFinAtencion(null);

                return turnoMapper.toDto(turnoRepository.save(turno));
        }

        @Override
        @Transactional(readOnly = true)
        public List<TurnoResponseDto> obtenerColaEspera(Long areaId) {
                LocalDateTime inicioHoy = LocalDate.now().atStartOfDay();
                return turnoRepository.findByAreaIdAreaAndEstadoAndFechaHoraCreacionAfterOrderByFechaHoraCreacionAsc(
                                areaId, EstadoTurno.EN_ESPERA, inicioHoy)
                                .stream()
                                .map(turnoMapper::toDto)
                                .collect(Collectors.toList());
        }

        @Override
        @Transactional(readOnly = true)
        public TurnoResponseDto obtenerTurnoActualFuncionario(String emailFuncionario) {
                Usuario f = usuarioRepository.findByEmail(emailFuncionario)
                                .orElseThrow(() -> new IllegalArgumentException("Funcionario no existe"));

                return turnoRepository.findByUsuarioIdAndEstadoIn(f.getId(),
                                List.of(EstadoTurno.EN_ATENCION, EstadoTurno.EN_PAUSA))
                                .map(turnoMapper::toDto).orElse(null);
        }

        @Override
        @Transactional(readOnly = true)
        public TurnoStatsDto obtenerStats(Long areaId, String emailFuncionario) {
                Usuario f = usuarioRepository.findByEmail(emailFuncionario)
                                .orElseThrow(() -> new IllegalArgumentException("Funcionario no existe"));

                LocalDateTime inicioHoy = LocalDate.now().atStartOfDay();

                long enEspera = turnoRepository.countByAreaIdAreaAndEstadoAndFechaHoraCreacionAfter(
                                areaId, EstadoTurno.EN_ESPERA, inicioHoy);

                long enAtencion = turnoRepository.countByAreaIdAreaAndEstadoAndFechaHoraCreacionAfter(
                                areaId, EstadoTurno.EN_ATENCION, inicioHoy);

                long misAtenciones = turnoRepository.countByUsuarioIdAndEstadoAndFechaHoraCreacionAfter(
                                f.getId(), EstadoTurno.FINALIZADO, inicioHoy);

                return com.pe.atencion.turnos.dto.TurnoStatsDto.builder()
                                .enEspera(enEspera)
                                .enAtencion(enAtencion)
                                .misAtenciones(misAtenciones)
                                .build();
        }

        private List<Long> obtenerTodasAreas(Usuario f) {
                List<Long> areaIds = new java.util.ArrayList<>();
                if (f.getAreaId() != null) {
                        areaIds.add(f.getAreaId());
                }
                if (f.getAreasAdicionales() != null) {
                        f.getAreasAdicionales().forEach(a -> areaIds.add(a.getIdArea()));
                }
                return areaIds;
        }

        @Override
        @Transactional(readOnly = true)
        public List<TurnoResponseDto> obtenerColaEsperaConsolidada(String emailFuncionario) {
                Usuario f = usuarioRepository.findByEmail(emailFuncionario)
                                .orElseThrow(() -> new IllegalArgumentException("Funcionario no existe"));
                List<Long> areaIds = obtenerTodasAreas(f);
                if (areaIds.isEmpty()) return new java.util.ArrayList<>();

                LocalDateTime inicioHoy = LocalDate.now().atStartOfDay();
                return turnoRepository.findByAreaIdAreaInAndEstadoAndFechaHoraCreacionAfterOrderByFechaHoraCreacionAsc(
                                areaIds, EstadoTurno.EN_ESPERA, inicioHoy)
                                .stream()
                                .map(turnoMapper::toDto)
                                .collect(Collectors.toList());
        }

        @Override
        public TurnoResponseDto llamarSiguienteConsolidado(String emailFuncionario) {
                log.info("Funcionario {} llamando siguiente de múltiples áreas", emailFuncionario);

                Usuario funcionario = usuarioRepository.findByEmail(emailFuncionario)
                                .orElseThrow(() -> new IllegalArgumentException("Funcionario no encontrado"));

                turnoRepository.findByUsuarioIdAndEstadoIn(funcionario.getId(),
                                List.of(EstadoTurno.EN_ATENCION, EstadoTurno.EN_PAUSA))
                                .ifPresent(t -> {
                                        throw new IllegalStateException(
                                                        "Ya tienes una atención en curso. Finalízala antes de llamar al siguiente.");
                                });

                List<Long> areaIds = obtenerTodasAreas(funcionario);
                if (areaIds.isEmpty()) throw new IllegalStateException("El funcionario no tiene áreas asignadas.");

                Turno siguiente = turnoRepository.findSiguienteParaAtenderEnAreas(areaIds)
                                .orElseThrow(() -> new IllegalStateException(
                                                "No hay ciudadanos en espera para sus áreas."));
                siguiente.setUsuario(funcionario);
                siguiente.setEstado(EstadoTurno.EN_ATENCION);
                siguiente.setHoraInicioAtencion(LocalDateTime.now());

                Turno guardado = turnoRepository.save(siguiente);
                registrarLlamadaVoz(guardado, funcionario);
                return turnoMapper.toDto(guardado);
        }

        @Override
        @Transactional(readOnly = true)
        public TurnoStatsDto obtenerStatsConsolidado(String emailFuncionario) {
                Usuario f = usuarioRepository.findByEmail(emailFuncionario)
                                .orElseThrow(() -> new IllegalArgumentException("Funcionario no existe"));

                List<Long> areaIds = obtenerTodasAreas(f);
                if (areaIds.isEmpty()) {
                        return com.pe.atencion.turnos.dto.TurnoStatsDto.builder().enEspera(0L).enAtencion(0L).misAtenciones(0L).build();
                }

                LocalDateTime inicioHoy = LocalDate.now().atStartOfDay();

                long enEspera = turnoRepository.countByAreaIdAreaInAndEstadoAndFechaHoraCreacionAfter(
                                areaIds, EstadoTurno.EN_ESPERA, inicioHoy);

                long enAtencion = turnoRepository.countByAreaIdAreaInAndEstadoAndFechaHoraCreacionAfter(
                                areaIds, EstadoTurno.EN_ATENCION, inicioHoy);

                long misAtenciones = turnoRepository.countByUsuarioIdAndEstadoAndFechaHoraCreacionAfter(
                                f.getId(), EstadoTurno.FINALIZADO, inicioHoy);

                return com.pe.atencion.turnos.dto.TurnoStatsDto.builder()
                                .enEspera(enEspera)
                                .enAtencion(enAtencion)
                                .misAtenciones(misAtenciones)
                                .build();
        }
        @Override
        public TurnoResponseDto actualizarTurno(Long id, TurnoUpdateDto dto) {
                log.info("ADMIN: Actualizando ticket ID {}", id);
                Turno turno = turnoRepository.findById(id)
                                .orElseThrow(() -> new IllegalArgumentException("Ticket no encontrado"));

                if (dto.getAreaId() != null) {
                        Area area = areaRepository.findById(dto.getAreaId())
                                        .orElseThrow(() -> new IllegalArgumentException("Área destino no válida"));
                        turno.setArea(area);
                }

                if (dto.getDniCiudadano() != null) {
                        Ciudadano c = ciudadanoRepository.findById(dto.getDniCiudadano())
                                        .orElseThrow(() -> new IllegalArgumentException("El ciudadano con DNI "
                                                        + dto.getDniCiudadano() + " no está registrado."));
                        turno.setCiudadano(c);
                }

                if (dto.getEstado() != null) {
                        try {
                                turno.setEstado(EstadoTurno.valueOf(dto.getEstado()));
                        } catch (Exception e) {
                                throw new IllegalArgumentException("Estado de turno no válido: " + dto.getEstado());
                        }
                }

                return turnoMapper.toDto(turnoRepository.save(turno));
        }

        @Override
        @Transactional(readOnly = true)
        public org.springframework.data.domain.Page<TurnoResponseDto> obtenerTodosAdmin(
                        String buscar,
                        String estado,
                        String fechaInicioStr,
                        String fechaFinStr,
                        org.springframework.data.domain.Pageable pageable) {

                EstadoTurno estadoEnum = null;
                if (estado != null && !estado.trim().isEmpty() && !estado.equalsIgnoreCase("null")) {
                        try {
                                estadoEnum = EstadoTurno.valueOf(estado);
                        } catch (Exception e) {
                                log.warn("Estado inválido para búsqueda: {}", estado);
                        }
                }

                LocalDateTime fechaInicio = null;
                if (fechaInicioStr != null && !fechaInicioStr.trim().isEmpty()
                                && !fechaInicioStr.equalsIgnoreCase("null")) {
                        try {
                                fechaInicio = LocalDate.parse(fechaInicioStr).atStartOfDay();
                        } catch (Exception e) {
                                log.warn("FechaInicio inválida para búsqueda: {}", fechaInicioStr);
                        }
                }

                LocalDateTime fechaFin = null;
                if (fechaFinStr != null && !fechaFinStr.trim().isEmpty() && !fechaFinStr.equalsIgnoreCase("null")) {
                        try {
                                fechaFin = LocalDate.parse(fechaFinStr).plusDays(1).atStartOfDay().minusSeconds(1);
                        } catch (Exception e) {
                                log.warn("FechaFin inválida para búsqueda: {}", fechaFinStr);
                        }
                }

                final EstadoTurno finalEstadoEnum = estadoEnum;
                final LocalDateTime finalFechaInicio = fechaInicio;
                final LocalDateTime finalFechaFin = fechaFin;

                return turnoRepository.findAll((Specification<Turno>) (root, query, cb) -> {
                        List<Predicate> predicates = new ArrayList<>();

                        if (buscar != null && !buscar.trim().isEmpty()) {
                                String likePattern = "%" + buscar.trim().toLowerCase() + "%";
                                Predicate matchCodigo = cb.like(cb.lower(root.get("codigoTicket")), likePattern);
                                Predicate matchDni = cb.like(cb.lower(root.get("ciudadano").get("dni")), likePattern);
                                Predicate matchNombres = cb.like(cb.lower(root.get("ciudadano").get("nombres")),
                                                likePattern);
                                Predicate matchApellidos = cb.like(cb.lower(root.get("ciudadano").get("apellidos")),
                                                likePattern);
                                predicates.add(cb.or(matchCodigo, matchDni, matchNombres, matchApellidos));
                        }

                        if (finalEstadoEnum != null) {
                                predicates.add(cb.equal(root.get("estado"), finalEstadoEnum));
                        }

                        if (finalFechaInicio != null) {
                                predicates.add(cb.greaterThanOrEqualTo(root.get("fechaHoraCreacion"),
                                                finalFechaInicio));
                        }
                        if (finalFechaFin != null) {
                                predicates.add(cb.lessThanOrEqualTo(root.get("fechaHoraCreacion"), finalFechaFin));
                        }

                        return cb.and(predicates.toArray(new Predicate[0]));
                }, pageable).map(turnoMapper::toDto);
        }
}
