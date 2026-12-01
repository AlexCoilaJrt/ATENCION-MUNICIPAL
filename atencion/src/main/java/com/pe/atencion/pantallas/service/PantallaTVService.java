package com.pe.atencion.pantallas.service;

import com.pe.atencion.pantallas.dto.PantallaTVDto;
import com.pe.atencion.turnos.dto.TurnoResponseDto;

import java.util.List;

public interface PantallaTVService {

    // CRUD Administrativo
    PantallaTVDto crearPantalla(PantallaTVDto dto);
    PantallaTVDto actualizarPantalla(Long id, PantallaTVDto dto);
    List<PantallaTVDto> listarTodas();
    List<PantallaTVDto> listarActivas();
    void eliminarPantalla(Long id);
    void cambiarEstado(Long id, boolean activo);

    /**
     * Vínculo: Asigna una lista de áreas a una pantalla TV.
     */
    PantallaTVDto vincularAreas(Long pantallaId, List<Long> areaIds);

    /**
     * Visualización: Obtiene los turnos activos para mostrar en la TV física.
     */
    List<TurnoResponseDto> obtenerTurnosParaPantalla(Long pantallaId);

    /**
     * Proyectar: Fuerza una campaña específica en una pantalla.
     */
    void proyectarCampana(Long pantallaId, Long campanaId);

    /**
     * Liberar: Quita el forzado de campaña y vuelve a rotación automática.
     */
    void liberarPantalla(Long pantallaId);

    /**
     * Pausar/Reanudar la rotación de campañas en una pantalla.
     */
    void pausarCampanas(Long pantallaId, boolean pausada);
}
