package com.pe.atencion.areas.service;

import com.pe.atencion.areas.dto.*;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import java.util.List;
import java.util.Optional;

public interface AreaService {

    AreaDto crear(AreaCreateDto dto);

    AreaDto actualizar(Long id, AreaDto dto);

    void eliminar(Long id);

    Optional<AreaDto> obtenerPorId(Long id);

    List<AreaDto> obtenerTodos();

    Page<AreaDto> obtenerTodosPaginado(Pageable pageable);

    // Jerarquía
    List<AreaDto> obtenerAreasRaiz();

    Page<AreaDto> obtenerAreasRaizPaginado(Pageable pageable);

    List<AreaDto> obtenerHijas(Long idAreaPadre);

    List<AreaTreeDto> obtenerArbolCompleto();

    // Árbol completo para ADMIN (incluye activas e inactivas)
    List<AreaTreeDto> obtenerArbolCompletoAdmin();

    List<AreaTreeDto> obtenerArbolDesde(Long idArea);

    // Operaciones especiales
    void moverArea(AreaMoverDto dto);

    void cambiarOrden(Long idArea, Integer nuevoOrden);

    EstadisticasAreaDto obtenerEstadisticas();

    // Búsquedas
    Page<AreaDto> buscarConFiltros(String nombre, String tipo, String estado,
            Long idAreaPadre, Pageable pageable);

    void cambiarEstado(Long id, String estado);
}
