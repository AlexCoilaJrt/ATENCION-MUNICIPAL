package com.pe.atencion.pantallas.controller;

import com.pe.atencion.areas.dto.RespuestaGeneralDto;
import com.pe.atencion.pantallas.dto.PantallaTVDto;
import com.pe.atencion.pantallas.service.PantallaTVService;
import com.pe.atencion.turnos.dto.TurnoResponseDto;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/pantallas")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
@Slf4j
public class PantallaTVController {

    private final PantallaTVService pantallaService;

    // --- ENDPOINTS ADMINISTRATIVOS (Requiere Token) ---

    @PostMapping
    public ResponseEntity<RespuestaGeneralDto<PantallaTVDto>> crear(
            @RequestBody PantallaTVDto dto) {
        return ResponseEntity.ok(RespuestaGeneralDto.exitoso("Pantalla creada", pantallaService.crearPantalla(dto)));
    }

    @PutMapping("/{id}")
    public ResponseEntity<RespuestaGeneralDto<PantallaTVDto>> actualizar(
            @PathVariable Long id, @RequestBody PantallaTVDto dto) {
        return ResponseEntity.ok(RespuestaGeneralDto.exitoso("Pantalla actualizada", pantallaService.actualizarPantalla(id, dto)));
    }

    @GetMapping
    public ResponseEntity<RespuestaGeneralDto<List<PantallaTVDto>>> listar() {
        return ResponseEntity.ok(RespuestaGeneralDto.exitoso("Lista de pantallas", pantallaService.listarTodas()));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<RespuestaGeneralDto<Void>> eliminar(@PathVariable Long id) {
        pantallaService.eliminarPantalla(id);
        return ResponseEntity.ok(RespuestaGeneralDto.exitoso("Pantalla eliminada"));
    }

    @PostMapping("/{id}/vincular-areas")
    public ResponseEntity<RespuestaGeneralDto<PantallaTVDto>> vincularAreas(
            @PathVariable Long id, @RequestBody List<Long> areaIds) {
        return ResponseEntity.ok(RespuestaGeneralDto.exitoso("Áreas vinculadas correctamente", 
                pantallaService.vincularAreas(id, areaIds)));
    }

    @PatchMapping("/{id}/estado")
    public ResponseEntity<RespuestaGeneralDto<Void>> cambiarEstado(
            @PathVariable Long id, @RequestParam boolean activo) {
        pantallaService.cambiarEstado(id, activo);
        return ResponseEntity.ok(RespuestaGeneralDto.exitoso("Estado de pantalla actualizado"));
    }

    // --- ENDPOINTS PÚBLICOS (Para la TV física y Landing Page) ---

    @GetMapping("/publico")
    public ResponseEntity<RespuestaGeneralDto<List<PantallaTVDto>>> listarPublico() {
        return ResponseEntity.ok(RespuestaGeneralDto.exitoso("Lista de pantallas pública", pantallaService.listarActivas()));
    }

    @GetMapping("/publico/{id}/turnos")
    public ResponseEntity<RespuestaGeneralDto<List<TurnoResponseDto>>> obtenerTurnosVisualizacion(
            @PathVariable Long id) {
        log.info("VISUALIZACIÓN: TV ID {} consultando turnos", id);
        return ResponseEntity.ok(RespuestaGeneralDto.exitoso("Turnos para visualización", 
                pantallaService.obtenerTurnosParaPantalla(id)));
    }

    @PostMapping("/{id}/proyectar/{campanaId}")
    public ResponseEntity<RespuestaGeneralDto<Void>> proyectar(
            @PathVariable("id") Long id, @PathVariable("campanaId") Long campanaId) {
        log.info("CAPTURA: Lanzando campaña {} a la pantalla {}", campanaId, id);
        pantallaService.proyectarCampana(id, campanaId);
        return ResponseEntity.ok(RespuestaGeneralDto.exitoso("Campaña proyectada correctamente"));
    }

    @PostMapping("/{id}/liberar")
    public ResponseEntity<RespuestaGeneralDto<Void>> liberar(@PathVariable("id") Long id) {
        log.info("CAPTURA: Liberando pantalla {}", id);
        pantallaService.liberarPantalla(id);
        return ResponseEntity.ok(RespuestaGeneralDto.exitoso("Pantalla liberada, volviendo a rotación"));
    }

    @PostMapping("/{id}/pausar-campanas")
    public ResponseEntity<RespuestaGeneralDto<Void>> pausarCampanas(@PathVariable("id") Long id) {
        pantallaService.pausarCampanas(id, true);
        return ResponseEntity.ok(RespuestaGeneralDto.exitoso("Campañas pausadas"));
    }

    @PostMapping("/{id}/reanudar-campanas")
    public ResponseEntity<RespuestaGeneralDto<Void>> reanudarCampanas(@PathVariable("id") Long id) {
        pantallaService.pausarCampanas(id, false);
        return ResponseEntity.ok(RespuestaGeneralDto.exitoso("Campañas reanudadas"));
    }
}
