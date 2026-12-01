package com.pe.atencion.campanas.controller;

import com.pe.atencion.campanas.entity.Campana;
import com.pe.atencion.campanas.service.CampanaService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/campanas")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class CampanaController {

    private final CampanaService campanaService;

    @GetMapping
    public ResponseEntity<List<Campana>> listarTodas() {
        return ResponseEntity.ok(campanaService.listarTodas());
    }

    @GetMapping("/activas")
    public ResponseEntity<List<Campana>> listarActivas(@RequestParam(required = false) Long pantallaId) {
        return ResponseEntity.ok(campanaService.listarActivas(pantallaId));
    }

    @PostMapping
    public ResponseEntity<Campana> guardar(@RequestBody Campana campana, @RequestParam(required = false) List<Long> pantallaIds) {
        return ResponseEntity.ok(campanaService.guardar(campana, pantallaIds));
    }

    @PostMapping(value = "/upload", consumes = {"multipart/form-data"})
    public ResponseEntity<Campana> upload(
            @RequestParam("titulo") String titulo,
            @RequestParam("subtitulo") String subtitulo,
            @RequestParam("tipo") String tipo,
            @RequestParam(value = "duracion", required = false) Integer duracion,
            @RequestParam(value = "isGlobal", defaultValue = "true") Boolean isGlobal,
            @RequestParam(value = "pantallaIds", required = false) List<Long> pantallaIds,
            @RequestParam("archivo") org.springframework.web.multipart.MultipartFile archivo) throws java.io.IOException {
        
        return ResponseEntity.ok(campanaService.guardarConArchivo(titulo, subtitulo, tipo, duracion, archivo, isGlobal, pantallaIds));
    }

    @PatchMapping("/{id}/estado")
    public ResponseEntity<Void> cambiarEstado(@PathVariable Long id, @RequestParam boolean activo) {
        campanaService.cambiarEstado(id, activo);
        return ResponseEntity.ok().build();
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminar(@PathVariable Long id) {
        campanaService.eliminar(id);
        return ResponseEntity.noContent().build();
    }

    @PutMapping("/reordenar")
    public ResponseEntity<Void> reordenar(@RequestBody java.util.Map<Long, Integer> ordenMap) {
        campanaService.actualizarOrden(ordenMap);
        return ResponseEntity.ok().build();
    }
}
