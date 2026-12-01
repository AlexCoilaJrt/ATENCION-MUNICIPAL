package com.pe.atencion.areas.controller;

import com.pe.atencion.areas.dto.*;
import com.pe.atencion.areas.service.AreaService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/areas")
@RequiredArgsConstructor
@Slf4j
public class AreaController {

    private final AreaService areaService;

    @PostMapping
    public ResponseEntity<RespuestaGeneralDto<AreaDto>> crear(
            @Valid @RequestBody AreaCreateDto dto) {
        log.info("POST /api/areas - Crear área");
        AreaDto creada = areaService.crear(dto);
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(RespuestaGeneralDto.exitoso("Área creada exitosamente", creada));
    }

    @GetMapping
    public ResponseEntity<RespuestaGeneralDto<Page<AreaDto>>> obtenerTodos(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "orden") String sortBy) {
        log.info("GET /api/areas - Obtener todas (page={}, size={})", page, size);
        Pageable pageable = PageRequest.of(page, size, Sort.by(sortBy));
        Page<AreaDto> areas = areaService.obtenerTodosPaginado(pageable);
        return ResponseEntity.ok(
            RespuestaGeneralDto.exitoso("Áreas obtenidas exitosamente", areas));
    }

    @GetMapping("/{id}")
    public ResponseEntity<RespuestaGeneralDto<AreaDto>> obtenerPorId(@PathVariable Long id) {
        log.info("GET /api/areas/{} - Obtener por ID", id);
        return areaService.obtenerPorId(id)
            .map(dto -> ResponseEntity.ok(
                RespuestaGeneralDto.exitoso("Área encontrada", dto)))
            .orElse(ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(RespuestaGeneralDto.error("Área no encontrada")));
    }

    @PutMapping("/{id}")
    public ResponseEntity<RespuestaGeneralDto<AreaDto>> actualizar(
            @PathVariable Long id,
            @Valid @RequestBody AreaDto dto) {
        log.info("PUT /api/areas/{} - Actualizar", id);
        AreaDto actualizada = areaService.actualizar(id, dto);
        return ResponseEntity.ok(
            RespuestaGeneralDto.exitoso("Área actualizada exitosamente", actualizada));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<RespuestaGeneralDto<Void>> eliminar(@PathVariable Long id) {
        log.info("DELETE /api/areas/{} - Eliminar", id);
        areaService.eliminar(id);
        return ResponseEntity.ok(
            RespuestaGeneralDto.exitoso("Área eliminada exitosamente"));
    }

    @GetMapping("/raiz")
    public ResponseEntity<RespuestaGeneralDto<Page<AreaDto>>> obtenerAreasRaiz(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        log.info("GET /api/areas/raiz - Obtener áreas raíz");
        Pageable pageable = PageRequest.of(page, size, Sort.by("orden"));
        Page<AreaDto> areas = areaService.obtenerAreasRaizPaginado(pageable);
        return ResponseEntity.ok(
            RespuestaGeneralDto.exitoso("Áreas raíz obtenidas", areas));
    }

    @GetMapping("/{id}/hijas")
    public ResponseEntity<RespuestaGeneralDto<List<AreaDto>>> obtenerHijas(
            @PathVariable Long id) {
        log.info("GET /api/areas/{}/hijas - Obtener áreas hijas", id);
        List<AreaDto> hijas = areaService.obtenerHijas(id);
        return ResponseEntity.ok(
            RespuestaGeneralDto.exitoso("Áreas hijas obtenidas exitosamente", hijas));
    }

    @GetMapping("/arbol")
    public ResponseEntity<RespuestaGeneralDto<List<AreaTreeDto>>> obtenerArbolCompleto() {
        log.info("GET /api/areas/arbol - Obtener árbol completo (solo activas)");
        List<AreaTreeDto> arbol = areaService.obtenerArbolCompleto();
        return ResponseEntity.ok(
            RespuestaGeneralDto.exitoso("Árbol de áreas obtenido", arbol));
    }

    @GetMapping("/arbol/admin")
    public ResponseEntity<RespuestaGeneralDto<List<AreaTreeDto>>> obtenerArbolCompletoAdmin() {
        log.info("GET /api/areas/arbol/admin - Obtener árbol completo para administración (todas)");
        List<AreaTreeDto> arbol = areaService.obtenerArbolCompletoAdmin();
        return ResponseEntity.ok(
            RespuestaGeneralDto.exitoso("Árbol completo admin obtenido", arbol));
    }

    @GetMapping("/{id}/arbol")
    public ResponseEntity<RespuestaGeneralDto<List<AreaTreeDto>>> obtenerArbolDesde(
            @PathVariable Long id) {
        log.info("GET /api/areas/{}/arbol - Obtener árbol desde área", id);
        List<AreaTreeDto> arbol = areaService.obtenerArbolDesde(id);
        return ResponseEntity.ok(
            RespuestaGeneralDto.exitoso("Árbol obtenido", arbol));
    }

    @PatchMapping("/mover")
    public ResponseEntity<RespuestaGeneralDto<Void>> moverArea(
            @Valid @RequestBody AreaMoverDto dto) {
        log.info("PATCH /api/areas/mover - Mover área");
        areaService.moverArea(dto);
        return ResponseEntity.ok(
            RespuestaGeneralDto.exitoso("Área movida exitosamente"));
    }

    @PatchMapping("/{id}/orden")
    public ResponseEntity<RespuestaGeneralDto<Void>> cambiarOrden(
            @PathVariable Long id,
            @RequestParam Integer nuevoOrden) {
        log.info("PATCH /api/areas/{}/orden - Cambiar orden", id);
        areaService.cambiarOrden(id, nuevoOrden);
        return ResponseEntity.ok(
            RespuestaGeneralDto.exitoso("Orden actualizado exitosamente"));
    }

    @GetMapping("/buscar")
    public ResponseEntity<RespuestaGeneralDto<Page<AreaDto>>> buscar(
            @RequestParam(required = false) String nombre,
            @RequestParam(required = false) String tipo,
            @RequestParam(required = false) String estado,
            @RequestParam(required = false) Long idAreaPadre,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        log.info("GET /api/areas/buscar - Buscar con filtros");
        Pageable pageable = PageRequest.of(page, size, Sort.by("orden"));
        Page<AreaDto> resultados = areaService.buscarConFiltros(
            nombre, tipo, estado, idAreaPadre, pageable);
        return ResponseEntity.ok(
            RespuestaGeneralDto.exitoso("Búsqueda completada", resultados));
    }

    @GetMapping("/estadisticas")
    public ResponseEntity<RespuestaGeneralDto<EstadisticasAreaDto>> obtenerEstadisticas() {
        log.info("GET /api/areas/estadisticas - Obtener estadísticas");
        EstadisticasAreaDto stats = areaService.obtenerEstadisticas();
        return ResponseEntity.ok(
            RespuestaGeneralDto.exitoso("Estadísticas obtenidas", stats));
    }

    @PatchMapping("/{id}/estado")
    public ResponseEntity<RespuestaGeneralDto<Void>> cambiarEstado(
            @PathVariable Long id,
            @RequestParam String estado) {
        log.info("PATCH /api/areas/{}/estado - Cambiar estado a {}", id, estado);
        areaService.cambiarEstado(id, estado);
        return ResponseEntity.ok(
            RespuestaGeneralDto.exitoso("Estado del área actualizado"));
    }
}
