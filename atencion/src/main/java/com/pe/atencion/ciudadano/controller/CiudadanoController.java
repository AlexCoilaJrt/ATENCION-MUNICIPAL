package com.pe.atencion.ciudadano.controller;

import com.pe.atencion.areas.dto.RespuestaGeneralDto;
import com.pe.atencion.ciudadano.dto.*;
import com.pe.atencion.ciudadano.service.CiudadanoService;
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
@RequestMapping("/api/ciudadanos")
@RequiredArgsConstructor
@Slf4j
public class CiudadanoController {

    private final CiudadanoService ciudadanoService;

    // ─── Búsqueda por DNI (endpoint principal del flujo de atención) ──────────

    @GetMapping("/dni/{dni}")
    public ResponseEntity<RespuestaGeneralDto<CiudadanoDto>> buscarPorDni(
            @PathVariable String dni) {
        log.info("GET /api/ciudadanos/dni/{}", dni);
        return ciudadanoService.buscarPorDni(dni)
                .map(dto -> ResponseEntity.ok(
                        RespuestaGeneralDto.exitoso("Ciudadano encontrado", dto)))
                .orElse(ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(RespuestaGeneralDto.error("No se encontró ciudadano con DNI: " + dni)));
    }

    // ─── Registro de extranjero desde el tótem ────────────────────────────────

    @PostMapping("/extranjero")
    public ResponseEntity<RespuestaGeneralDto<CiudadanoDto>> registrarExtranjero(
            @Valid @RequestBody ExtranjeroRegistroDto dto) {
        try {
            log.info("POST /api/ciudadanos/extranjero - Carnet: {}", dto.getNroCarnet());
            CiudadanoDto registrado = ciudadanoService.registrarExtranjero(dto);
            return ResponseEntity.ok(
                    RespuestaGeneralDto.exitoso("Extranjero registrado exitosamente", registrado));
        } catch (Exception e) {
            log.error("Error al registrar extranjero", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(RespuestaGeneralDto.error("Error interno al registrar extranjero"));
        }
    }



    @PostMapping
    public ResponseEntity<RespuestaGeneralDto<CiudadanoDto>> crear(
            @Valid @RequestBody CiudadanoCreateDto dto) {
        try {
            log.info("POST /api/ciudadanos - DNI: {}", dto.getDni());
            CiudadanoDto creado = ciudadanoService.crear(dto);
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(RespuestaGeneralDto.exitoso("Ciudadano registrado exitosamente", creado));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(RespuestaGeneralDto.error(e.getMessage()));
        } catch (Exception e) {
            log.error("Error al crear ciudadano", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(RespuestaGeneralDto.error("Error interno"));
        }
    }

    @GetMapping
    public ResponseEntity<RespuestaGeneralDto<Page<CiudadanoDto>>> obtenerTodos(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("apellidos", "nombres"));
        Page<CiudadanoDto> ciudadanos = ciudadanoService.obtenerTodos(pageable);
        return ResponseEntity.ok(RespuestaGeneralDto.exitoso("Ciudadanos obtenidos", ciudadanos));
    }

    @PutMapping("/{dni}")
    public ResponseEntity<RespuestaGeneralDto<CiudadanoDto>> actualizar(
            @PathVariable String dni,
            @Valid @RequestBody CiudadanoUpdateDto dto) {
        try {
            CiudadanoDto actualizado = ciudadanoService.actualizar(dni, dto);
            return ResponseEntity.ok(
                    RespuestaGeneralDto.exitoso("Ciudadano actualizado", actualizado));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(RespuestaGeneralDto.error(e.getMessage()));
        }
    }

    @DeleteMapping("/{dni}")
    public ResponseEntity<RespuestaGeneralDto<Void>> eliminar(@PathVariable String dni) {
        try {
            ciudadanoService.eliminar(dni);
            return ResponseEntity.ok(RespuestaGeneralDto.exitoso("Ciudadano eliminado"));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(RespuestaGeneralDto.error(e.getMessage()));
        }
    }

    // ─── Búsquedas ────────────────────────────────────────────────────────────

    @GetMapping("/buscar")
    public ResponseEntity<RespuestaGeneralDto<Page<CiudadanoDto>>> buscar(
            @RequestParam(required = false) String dni,
            @RequestParam(required = false) String nombre,
            @RequestParam(required = false) Boolean activo,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        log.info("GET /api/ciudadanos/buscar - dni: {}, nombre: {}, activo: {}", dni, nombre, activo);
        Pageable pageable = PageRequest.of(page, size, Sort.by("apellidos", "nombres"));
        Page<CiudadanoDto> resultados = ciudadanoService.buscarConFiltros(
                dni, nombre, activo, pageable);
        return ResponseEntity.ok(RespuestaGeneralDto.exitoso("Búsqueda completada", resultados));
    }
}
