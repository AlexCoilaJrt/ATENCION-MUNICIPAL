package com.pe.atencion.turnos.service;

import com.pe.atencion.turnos.dto.TurnoCreateDto;
import com.pe.atencion.turnos.dto.TurnoResponseDto;

import java.util.List;

public interface TurnoService {

    // Tótem: Generar primer ticket
    TurnoResponseDto generarTurno(TurnoCreateDto dto);

    // Dashboard: El funcionario llama al siguiente (primero de la cola)
    TurnoResponseDto llamarSiguiente(Long areaId, String emailFuncionario);

    // Dashboard: El funcionario llama a un ticket específico de la cola
    TurnoResponseDto llamarTicketEspecifico(Long turnoId, String emailFuncionario);

    // Dashboard: Volver a llamar al mismo ciudadano (Voz)
    TurnoResponseDto rellamar(Long turnoId, String emailFuncionario);

    // Dashboard: Finalizar atención
    TurnoResponseDto finalizarAtencion(Long turnoId, String observaciones);

    // Dashboard: Cancelar turno
    TurnoResponseDto cancelarTurno(Long turnoId);

    // Dashboard: Regresar a cola (No apareció, resetear para que otro atienda o re-llamar después)
    TurnoResponseDto regresarACola(Long turnoId);

    // Consultas
    List<TurnoResponseDto> obtenerColaEspera(Long areaId);
    
    TurnoResponseDto obtenerTurnoActualFuncionario(String emailFuncionario);

    com.pe.atencion.turnos.dto.TurnoStatsDto obtenerStats(Long areaId, String emailFuncionario);

    // Funcionario Multi-Área
    List<TurnoResponseDto> obtenerColaEsperaConsolidada(String emailFuncionario);
    TurnoResponseDto llamarSiguienteConsolidado(String emailFuncionario);
    com.pe.atencion.turnos.dto.TurnoStatsDto obtenerStatsConsolidado(String emailFuncionario);

    // Administración
    com.pe.atencion.turnos.dto.TurnoResponseDto actualizarTurno(Long id, com.pe.atencion.turnos.dto.TurnoUpdateDto dto);
    
    org.springframework.data.domain.Page<com.pe.atencion.turnos.dto.TurnoResponseDto> obtenerTodosAdmin(
        String buscar, 
        String estado, 
        String fechaInicioStr, 
        String fechaFinStr, 
        org.springframework.data.domain.Pageable pageable);
}
