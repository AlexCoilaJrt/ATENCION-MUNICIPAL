package com.pe.atencion.turnos.controller;

import com.pe.atencion.areas.dto.RespuestaGeneralDto;
import com.pe.atencion.turnos.dto.TurnoCreateDto;
import com.pe.atencion.turnos.dto.TurnoResponseDto;
import com.pe.atencion.turnos.service.TurnoService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/turnos")
@RequiredArgsConstructor
@Slf4j
public class TurnoController {

    private final TurnoService turnoService;

    // 1. TÓTEM: Generar ticket (Será público en SecurityConfig)
    @PostMapping
    public ResponseEntity<RespuestaGeneralDto<TurnoResponseDto>> generarTurno(
            @Valid @RequestBody TurnoCreateDto dto) {
        log.info("TÓTEM: Generando turno para DNI: {}", dto.getDniCiudadano());
        TurnoResponseDto nuevo = turnoService.generarTurno(dto);
        return ResponseEntity.ok(RespuestaGeneralDto.exitoso("Ticket generado con éxito", nuevo));
    }

    // 2. DASHBOARD: Funcionario llama al siguiente de la cola (el primero)
    @PostMapping("/llamar")
    public ResponseEntity<RespuestaGeneralDto<TurnoResponseDto>> llamarSiguiente(
            @RequestParam Long areaId, Authentication authentication) {
        String email = authentication.getName();
        log.info("DASHBOARD: Funcionario {} llamando siguiente", email);
        TurnoResponseDto turno = turnoService.llamarSiguiente(areaId, email);
        return ResponseEntity.ok(RespuestaGeneralDto.exitoso("Ciudadano llamado", turno));
    }

    // 2.1 DASHBOARD: Funcionario llama a un ticket ESPECÍFICO de la cola (por ID)
    @PostMapping("/{id}/llamar")
    public ResponseEntity<RespuestaGeneralDto<TurnoResponseDto>> llamarTicketEspecifico(
            @PathVariable Long id, Authentication authentication) {
        String email = authentication.getName();
        log.info("DASHBOARD: Funcionario {} llamando ticket específico ID {}", email, id);
        TurnoResponseDto turno = turnoService.llamarTicketEspecifico(id, email);
        return ResponseEntity.ok(RespuestaGeneralDto.exitoso("Ciudadano llamado", turno));
    }

    // 2.5 DASHBOARD: Volver a llamar al mismo (Auditoría de voz)
    @PostMapping("/{id}/rellamar")
    public ResponseEntity<RespuestaGeneralDto<TurnoResponseDto>> rellamar(
            @PathVariable Long id, Authentication authentication) {
        String email = authentication.getName();
        log.info("DASHBOARD: Funcionario {} re-llamando ticket ID {}", email, id);
        TurnoResponseDto turno = turnoService.rellamar(id, email);
        return ResponseEntity.ok(RespuestaGeneralDto.exitoso("Llamado repetido correctamente", turno));
    }

    // 3. DASHBOARD: Finalizar atención satisfactoriamente
    @PostMapping("/{id}/finalizar")
    public ResponseEntity<RespuestaGeneralDto<TurnoResponseDto>> finalizarAtencion(
            @PathVariable Long id, @RequestParam(required = false) String observaciones) {
        log.info("DASHBOARD: Finalizando ticket ID {}", id);
        TurnoResponseDto turno = turnoService.finalizarAtencion(id, observaciones);
        return ResponseEntity.ok(RespuestaGeneralDto.exitoso("Atención finalizada con éxito", turno));
    }

    // 4. DASHBOARD: Cancelar atención/ticket
    @PostMapping("/{id}/cancelar")
    public ResponseEntity<RespuestaGeneralDto<TurnoResponseDto>> cancelarTurno(
            @PathVariable Long id) {
        log.info("DASHBOARD: Cancelando ticket ID {}", id);
        TurnoResponseDto turno = turnoService.cancelarTurno(id);
        return ResponseEntity.ok(RespuestaGeneralDto.exitoso("Atención cancelada/anulada", turno));
    }

    // 5. DASHBOARD: Regresar ticket a la cola de espera (No Show)
    @PostMapping("/{id}/regresar-a-cola")
    public ResponseEntity<RespuestaGeneralDto<TurnoResponseDto>> regresarACola(
            @PathVariable Long id) {
        log.info("DASHBOARD: Regresando ticket ID {} a la cola", id);
        TurnoResponseDto turno = turnoService.regresarACola(id);
        return ResponseEntity.ok(RespuestaGeneralDto.exitoso("Ticket regresado a la cola de espera", turno));
    }

    // 6. CONSULTA: Ver cola de espera por área
    @GetMapping("/cola/{areaId}")
    public ResponseEntity<RespuestaGeneralDto<List<TurnoResponseDto>>> verCola(
            @PathVariable Long areaId) {
        List<TurnoResponseDto> cola = turnoService.obtenerColaEspera(areaId);
        return ResponseEntity.ok(RespuestaGeneralDto.exitoso("Cola de espera obtenida", cola));
    }

    // 5. CONSULTA: Ver mi turno actual (Funcionario)
    @GetMapping("/actual")
    public ResponseEntity<RespuestaGeneralDto<TurnoResponseDto>> verTurnoActual(
            Authentication authentication) {
        TurnoResponseDto turno = turnoService.obtenerTurnoActualFuncionario(authentication.getName());
        return ResponseEntity.ok(RespuestaGeneralDto.exitoso("Atención actual", turno));
    }

    // 6. DASHBOARD: Estadísticas en tiempo real
    @GetMapping("/stats")
    public ResponseEntity<RespuestaGeneralDto<com.pe.atencion.turnos.dto.TurnoStatsDto>> obtenerStats(
            @RequestParam Long areaId, Authentication authentication) {
        com.pe.atencion.turnos.dto.TurnoStatsDto stats = turnoService.obtenerStats(areaId, authentication.getName());
        return ResponseEntity.ok(RespuestaGeneralDto.exitoso("Estadísticas obtenidas", stats));
    }

    // --- NUEVOS ENDPOINTS: FUNCIONARIO MULTI-ÁREA ---

    @GetMapping("/funcionario/cola")
    public ResponseEntity<RespuestaGeneralDto<List<TurnoResponseDto>>> verColaConsolidada(Authentication authentication) {
        List<TurnoResponseDto> cola = turnoService.obtenerColaEsperaConsolidada(authentication.getName());
        return ResponseEntity.ok(RespuestaGeneralDto.exitoso("Cola de espera consolidada obtenida", cola));
    }

    @PostMapping("/funcionario/llamar")
    public ResponseEntity<RespuestaGeneralDto<TurnoResponseDto>> llamarSiguienteConsolidado(Authentication authentication) {
        log.info("DASHBOARD: Funcionario {} llamando siguiente (Consolidado)", authentication.getName());
        TurnoResponseDto turno = turnoService.llamarSiguienteConsolidado(authentication.getName());
        return ResponseEntity.ok(RespuestaGeneralDto.exitoso("Ciudadano llamado (Consolidado)", turno));
    }

    @GetMapping("/funcionario/stats")
    public ResponseEntity<RespuestaGeneralDto<com.pe.atencion.turnos.dto.TurnoStatsDto>> obtenerStatsConsolidado(Authentication authentication) {
        com.pe.atencion.turnos.dto.TurnoStatsDto stats = turnoService.obtenerStatsConsolidado(authentication.getName());
        return ResponseEntity.ok(RespuestaGeneralDto.exitoso("Estadísticas consolidadas obtenidas", stats));
    }
    // ------------------------------------------------

    // 7. ADMINISTRACIÓN: Editar ticket
    @PutMapping("/{id}")
    public ResponseEntity<RespuestaGeneralDto<TurnoResponseDto>> actualizarTurno(
            @PathVariable Long id, @RequestBody com.pe.atencion.turnos.dto.TurnoUpdateDto dto) {
        log.info("ADMIN: Actualizando ticket ID {}", id);
        TurnoResponseDto actualizado = turnoService.actualizarTurno(id, dto);
        return ResponseEntity.ok(RespuestaGeneralDto.exitoso("Ticket actualizado correctamente", actualizado));
    }

    // 8. ADMINISTRACIÓN: Ver todos los tickets (Paginado)
    @GetMapping("/admin")
    public ResponseEntity<RespuestaGeneralDto<org.springframework.data.domain.Page<TurnoResponseDto>>> obtenerTodosAdmin(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "150") int size,
            @RequestParam(required = false) String buscar,
            @RequestParam(required = false) String estado,
            @RequestParam(required = false) String fechaInicio,
            @RequestParam(required = false) String fechaFin) {
        
        org.springframework.data.domain.Pageable pageable = org.springframework.data.domain.PageRequest.of(page, size,
                org.springframework.data.domain.Sort.by(org.springframework.data.domain.Sort.Direction.DESC, "fechaHoraCreacion"));
        org.springframework.data.domain.Page<TurnoResponseDto> tickets = turnoService.obtenerTodosAdmin(buscar, estado, fechaInicio, fechaFin, pageable);
        return ResponseEntity.ok(RespuestaGeneralDto.exitoso("Listado maestro de tickets obtenido", tickets));
    }
}
