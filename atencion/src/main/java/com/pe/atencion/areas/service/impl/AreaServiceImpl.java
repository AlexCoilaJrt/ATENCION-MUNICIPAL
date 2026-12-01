package com.pe.atencion.areas.service.impl;

import com.pe.atencion.areas.dto.*;
import com.pe.atencion.areas.entity.Area;
import com.pe.atencion.areas.mapper.AreaMapper;
import com.pe.atencion.areas.repository.AreaRepository;
import com.pe.atencion.areas.service.AreaService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
@Transactional
public class AreaServiceImpl implements AreaService {

    private final AreaRepository areaRepository;
    private final AreaMapper areaMapper;
    private final CodigoAreaGenerator codigoAreaGenerator;

    @Override
    public AreaDto crear(AreaCreateDto dto) {
        log.info("Creando nueva área: {}", dto.getNombre());

        // Validar nombre único en el mismo padre
        if (areaRepository.existsByNombreIgnoreCaseAndIdAreaPadre(
                dto.getNombre(), dto.getIdAreaPadre())) {
            throw new IllegalArgumentException(
                    "Ya existe un área con ese nombre en el mismo nivel padre");
        }

        // Generar o validar código numérico
        String codigoGenerado = codigoAreaGenerator.generarCodigo(
                dto.getIdAreaPadre(),
                dto.getNumArea());

        Area area = areaMapper.toEntity(dto);
        area.setNumArea(codigoGenerado);

        // Calcular y establecer el nivel de jerarquía correcto
        actualizarJerarquia(area);

        Area guardada = areaRepository.save(area);
        log.info("Área creada con ID: {} y código: {}", guardada.getIdArea(), guardada.getNumArea());

        return areaMapper.toDto(guardada);
    }

    @Override
    public AreaDto actualizar(Long id, AreaDto dto) {
        log.info("Actualizando área con ID: {}", id);

        Area area = areaRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Área no encontrada"));

        String nombreAnterior = area.getNombre();
        String codigoAnterior = area.getNumArea();

        // Permitir cambiar el código, pero validar que no esté en uso por OTRA área diferente
        if (dto.getNumArea() != null && !dto.getNumArea().trim().isEmpty()
                && !dto.getNumArea().trim().equalsIgnoreCase(codigoAnterior)) {
            String nuevoCodigoNormalizado = dto.getNumArea().trim().toUpperCase();
            Optional<Area> areaConMismoCodigo = areaRepository.findByNumArea(nuevoCodigoNormalizado);
            if (areaConMismoCodigo.isPresent() && !areaConMismoCodigo.get().getIdArea().equals(id)) {
                throw new IllegalArgumentException(
                        "Ya existe otra área con el código '" + nuevoCodigoNormalizado + "'. Por favor use un código diferente.");
            }
            area.setNumArea(nuevoCodigoNormalizado);
            dto.setNumArea(nuevoCodigoNormalizado); // Normalizar para el mapper también
            log.info("Código de área actualizado: {} -> {}", codigoAnterior, nuevoCodigoNormalizado);
        }

        areaMapper.updateEntity(dto, area);

        Area actualizada = areaRepository.save(area);
        log.info("Área actualizada: {} ({} -> {})", id, nombreAnterior, actualizada.getNombre());

        return areaMapper.toDto(actualizada);
    }

    @Override
    public void eliminar(Long id) {
        log.info("Eliminando área con ID: {}", id);

        Area area = areaRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Área no encontrada"));

        // Verificar si tiene hijas
        Long hijas = areaRepository.countByIdAreaPadre(id);
        if (hijas > 0) {
            throw new IllegalArgumentException(
                    "No se puede eliminar el área porque tiene " + hijas + " subáreas");
        }

        String nombreEliminado = area.getNombre();
        String codigoEliminado = area.getNumArea();
        areaRepository.deleteById(id);
        log.info("Área eliminada: {} (código: {})", nombreEliminado, codigoEliminado);
    }

    @Override
    @Transactional(readOnly = true)
    public Optional<AreaDto> obtenerPorId(Long id) {
        return areaRepository.findById(id).map(areaMapper::toDto);
    }

    @Override
    @Transactional(readOnly = true)
    public List<AreaDto> obtenerTodos() {
        return areaRepository.findAll().stream()
                .map(areaMapper::toDto)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public Page<AreaDto> obtenerTodosPaginado(Pageable pageable) {
        return areaRepository.findAll(pageable).map(areaMapper::toDto);
    }

    @Override
    @Transactional(readOnly = true)
    public List<AreaDto> obtenerAreasRaiz() {
        return areaRepository.findByIdAreaPadreIsNullOrderByOrden().stream()
                .map(areaMapper::toDto)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public Page<AreaDto> obtenerAreasRaizPaginado(Pageable pageable) {
        return areaRepository.findByIdAreaPadreIsNull(pageable).map(areaMapper::toDto);
    }

    @Override
    @Transactional(readOnly = true)
    public List<AreaDto> obtenerHijas(Long idAreaPadre) {
        return areaRepository.findByIdAreaPadreOrderByOrden(idAreaPadre).stream()
                .map(areaMapper::toDto)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<AreaTreeDto> obtenerArbolCompleto() {
        // Solo áreas activas para el árbol público (tótem / recepción)
        List<Area> activas = areaRepository.findByEstadoOrderByOrden("A");
        Map<Long, List<AreaTreeDto>> hijosMap = new HashMap<>();
        for (Area a : activas) {
            Long padreId = a.getIdAreaPadre();
            if (padreId != null) {
                hijosMap.computeIfAbsent(padreId, k -> new ArrayList<>())
                        .add(areaMapper.toTreeDto(a));
            }
        }
        return activas.stream()
                .filter(a -> a.getIdAreaPadre() == null)
                .map(a -> construirArbolDesdeMapa(a, hijosMap))
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<AreaTreeDto> obtenerArbolCompletoAdmin() {
        // Admin ve TODAS las áreas (activas e inactivas)
        List<Area> todas = areaRepository.findAll();
        Map<Long, List<AreaTreeDto>> hijosMap = new HashMap<>();
        for (Area a : todas) {
            Long padreId = a.getIdAreaPadre();
            if (padreId != null) {
                hijosMap.computeIfAbsent(padreId, k -> new ArrayList<>())
                        .add(areaMapper.toTreeDto(a));
            }
        }
        return todas.stream()
                .filter(a -> a.getIdAreaPadre() == null)
                .sorted(Comparator.comparingInt(a -> a.getOrden() != null ? a.getOrden() : 0))
                .map(a -> construirArbolDesdeMapa(a, hijosMap))
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<AreaTreeDto> obtenerArbolDesde(Long idArea) {
        Area area = areaRepository.findById(idArea)
                .orElseThrow(() -> new IllegalArgumentException("Área no encontrada"));
        // Solo áreas activas para no exponer áreas desactivadas
        List<Area> activas = areaRepository.findByEstadoOrderByOrden("A");
        Map<Long, List<AreaTreeDto>> hijosMap = new HashMap<>();
        for (Area a : activas) {
            Long padreId = a.getIdAreaPadre();
            if (padreId != null) {
                hijosMap.computeIfAbsent(padreId, k -> new ArrayList<>())
                        .add(areaMapper.toTreeDto(a));
            }
        }
        List<AreaTreeDto> arbol = new ArrayList<>();
        arbol.add(construirArbolDesdeMapa(area, hijosMap));
        return arbol;
    }

    @Override
    public void moverArea(AreaMoverDto dto) {
        log.warn("Mover área {} a nuevo padre {} - operación no implementada",
                dto.getIdArea(), dto.getIdAreaPadreNuevo());
        throw new IllegalArgumentException(
                "No se puede mover áreas una vez creadas porque esto requeriría " +
                "regenerar los códigos de toda la rama jerárquica. " +
                "Si necesita reorganizar, considere eliminar y recrear la estructura.");
    }

    @Override
    public void cambiarOrden(Long idArea, Integer nuevoOrden) {
        Area area = areaRepository.findById(idArea)
                .orElseThrow(() -> new IllegalArgumentException("Área no encontrada"));
        area.setOrden(nuevoOrden);
        areaRepository.save(area);
        log.info("Orden actualizado para área {} (código: {}): {}",
                idArea, area.getNumArea(), nuevoOrden);
    }

    @Override
    @Transactional(readOnly = true)
    public EstadisticasAreaDto obtenerEstadisticas() {
        EstadisticasAreaDto stats = new EstadisticasAreaDto();
        stats.setTotalAreas(areaRepository.count());
        stats.setAreasActivas(areaRepository.countByEstado("A"));
        stats.setAreasInactivas(areaRepository.countByEstado("I"));
        stats.setNivelMaximoJerarquia(areaRepository.obtenerNivelMaximoJerarquia());
        stats.setTotalAreasRaiz((long) areaRepository.findByIdAreaPadreIsNullOrderByOrden().size());
        stats.setTotalAreasConHijas((long) areaRepository.findAreasConHijas().size());
        stats.setTotalAreasSinHijas(stats.getTotalAreas() - stats.getTotalAreasConHijas());
        return stats;
    }

    @Override
    @Transactional(readOnly = true)
    public Page<AreaDto> buscarConFiltros(String nombre, String tipo, String estado,
            Long idAreaPadre, Pageable pageable) {
        return areaRepository.buscarConFiltros(nombre, tipo, estado, idAreaPadre, pageable)
                .map(areaMapper::toDto);
    }

    // MÉTODOS AUXILIARES

    private AreaTreeDto construirArbolDesdeMapa(Area area, Map<Long, List<AreaTreeDto>> hijosMap) {
        AreaTreeDto dto = areaMapper.toTreeDto(area);
        List<AreaTreeDto> hijas = hijosMap.get(area.getIdArea());
        if (hijas != null) {
            for (AreaTreeDto hija : hijas) {
                hija.setHijas(childrenOf(hija.getIdArea(), hijosMap));
            }
            dto.setHijas(hijas);
        }
        return dto;
    }

    private List<AreaTreeDto> childrenOf(Long idArea, Map<Long, List<AreaTreeDto>> hijosMap) {
        List<AreaTreeDto> hijas = hijosMap.get(idArea);
        if (hijas == null) return null;
        for (AreaTreeDto hija : hijas) {
            hija.setHijas(childrenOf(hija.getIdArea(), hijosMap));
        }
        return hijas;
    }

    private void actualizarJerarquia(Area area) {
        if (area.getIdAreaPadre() != null) {
            Area padre = areaRepository.findById(area.getIdAreaPadre()).orElse(null);
            if (padre != null) {
                area.setNivelJerarquia(padre.getNivelJerarquia() + 1);
            }
        } else {
            area.setNivelJerarquia(1);
        }
    }

    private void validarMovimiento(Long idArea, Long idAreaPadreNuevo) {
        if (esDescendiente(idArea, idAreaPadreNuevo)) {
            throw new IllegalArgumentException(
                    "No se puede mover un área a una de sus descendientes");
        }
    }

    private boolean esDescendiente(Long idPadre, Long idPosibleHijo) {
        List<Area> hijas = areaRepository.findByIdAreaPadreOrderByOrden(idPadre);
        for (Area hija : hijas) {
            if (hija.getIdArea().equals(idPosibleHijo)) return true;
            if (esDescendiente(hija.getIdArea(), idPosibleHijo)) return true;
        }
        return false;
    }
    @Override
    public void cambiarEstado(Long id, String estado) {
        log.info("Iniciando cambio de estado en cascada para ID {} a {}", id, estado);
        Area area = areaRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Área no encontrada"));
        
        // Llamada al proceso recursivo
        aplicarEstadoRecursivo(area, estado);
        log.info("Cambio de estado en cascada completado para ID {}", id);
    }

    private void aplicarEstadoRecursivo(Area area, String estado) {
        // 1. Actualizar el área actual
        area.setEstado(estado);
        areaRepository.save(area);
        
        // 2. Buscar hijos directos y repetir el proceso
        List<Area> hijas = areaRepository.findByIdAreaPadreOrderByOrden(area.getIdArea());
        for (Area hija : hijas) {
            aplicarEstadoRecursivo(hija, estado);
        }
    }
}
