package com.pe.atencion.usuarios.controller;

import com.pe.atencion.areas.dto.RespuestaGeneralDto;
import com.pe.atencion.shared.enums.UserRole;
import com.pe.atencion.usuarios.dto.*;
import com.pe.atencion.usuarios.service.UsuarioService;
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
import java.util.Map;

@RestController
@RequestMapping("/api/usuarios")
@RequiredArgsConstructor
@Slf4j
public class UsuarioController {

    private final UsuarioService usuarioService;

    // ──────────────────────────────────────────────────────────────────────────
    // AUTH (público)
    // ──────────────────────────────────────────────────────────────────────────

    @PostMapping("/login")
    public ResponseEntity<RespuestaGeneralDto<LoginResponseDto>> login(
            @Valid @RequestBody LoginDto dto) {
        try {
            log.info("POST /api/usuarios/login");
            LoginResponseDto resp = usuarioService.login(dto);
            return ResponseEntity.ok(RespuestaGeneralDto.exitoso("Login exitoso", resp));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(RespuestaGeneralDto.error(e.getMessage()));
        } catch (Exception e) {
            log.error("Error en login", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(RespuestaGeneralDto.error("Error interno"));
        }
    }

    // ──────────────────────────────────────────────────────────────────────────
    // CRUD
    // ──────────────────────────────────────────────────────────────────────────

    @PostMapping
    public ResponseEntity<RespuestaGeneralDto<UsuarioDto>> crear(
            @Valid @RequestBody UsuarioCreateDto dto) {
        try {
            log.info("POST /api/usuarios - Crear usuario");
            UsuarioDto creado = usuarioService.crear(dto);
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(RespuestaGeneralDto.exitoso("Usuario creado exitosamente", creado));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(RespuestaGeneralDto.error(e.getMessage()));
        } catch (Exception e) {
            log.error("Error al crear usuario", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(RespuestaGeneralDto.error("Error interno"));
        }
    }

    @GetMapping
    public ResponseEntity<RespuestaGeneralDto<Page<UsuarioDto>>> obtenerTodos(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("nombreCompleto"));
        Page<UsuarioDto> usuarios = usuarioService.obtenerTodos(pageable);
        return ResponseEntity.ok(RespuestaGeneralDto.exitoso("Usuarios obtenidos", usuarios));
    }

    @GetMapping("/{id}")
    public ResponseEntity<RespuestaGeneralDto<UsuarioDto>> obtenerPorId(@PathVariable Long id) {
        return usuarioService.obtenerPorId(id)
                .map(dto -> ResponseEntity.ok(RespuestaGeneralDto.exitoso("Usuario encontrado", dto)))
                .orElse(ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(RespuestaGeneralDto.error("Usuario no encontrado")));
    }

    @PutMapping("/{id}")
    public ResponseEntity<RespuestaGeneralDto<UsuarioDto>> actualizar(
            @PathVariable Long id,
            @Valid @RequestBody UsuarioUpdateDto dto) {
        try {
            UsuarioDto actualizado = usuarioService.actualizar(id, dto);
            return ResponseEntity.ok(RespuestaGeneralDto.exitoso("Usuario actualizado", actualizado));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(RespuestaGeneralDto.error(e.getMessage()));
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<RespuestaGeneralDto<Void>> eliminar(@PathVariable Long id) {
        try {
            usuarioService.eliminar(id);
            return ResponseEntity.ok(RespuestaGeneralDto.exitoso("Usuario eliminado"));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(RespuestaGeneralDto.error(e.getMessage()));
        }
    }

    // ──────────────────────────────────────────────────────────────────────────
    // BÚSQUEDAS
    // ──────────────────────────────────────────────────────────────────────────

    @GetMapping("/area/{areaId}")
    public ResponseEntity<RespuestaGeneralDto<List<UsuarioDto>>> obtenerPorArea(
            @PathVariable Long areaId) {
        List<UsuarioDto> usuarios = usuarioService.obtenerPorArea(areaId);
        return ResponseEntity.ok(RespuestaGeneralDto.exitoso("Usuarios del área", usuarios));
    }

    @GetMapping("/buscar")
    public ResponseEntity<RespuestaGeneralDto<Page<UsuarioDto>>> buscar(
            @RequestParam(required = false) String nombre,
            @RequestParam(required = false) String email,
            @RequestParam(required = false) UserRole rol,
            @RequestParam(required = false) Boolean activo,
            @RequestParam(required = false) Long areaId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("nombreCompleto"));
        Page<UsuarioDto> resultados = usuarioService.buscarConFiltros(
                nombre, email, rol, activo, areaId, pageable);
        return ResponseEntity.ok(RespuestaGeneralDto.exitoso("Búsqueda completada", resultados));
    }

    // ──────────────────────────────────────────────────────────────────────────
    // GESTIÓN
    // ──────────────────────────────────────────────────────────────────────────

    @PatchMapping("/{id}/password")
    public ResponseEntity<RespuestaGeneralDto<Void>> cambiarPassword(
            @PathVariable Long id,
            @RequestBody Map<String, String> body) {
        try {
            usuarioService.cambiarPassword(id, body.get("passwordActual"), body.get("passwordNueva"));
            return ResponseEntity.ok(RespuestaGeneralDto.exitoso("Contraseña actualizada"));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(RespuestaGeneralDto.error(e.getMessage()));
        }
    }

    @PatchMapping("/{id}/reset-password")
    public ResponseEntity<RespuestaGeneralDto<Void>> resetPassword(
            @PathVariable Long id,
            @RequestBody Map<String, String> body) {
        try {
            String nuevaPassword = body.get("passwordNueva");
            if (nuevaPassword == null || nuevaPassword.trim().length() < 4) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body(RespuestaGeneralDto.error("La nueva contraseña debe tener al menos 4 caracteres"));
            }
            usuarioService.resetPassword(id, nuevaPassword.trim());
            return ResponseEntity.ok(RespuestaGeneralDto.exitoso("Contraseña reseteada correctamente"));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(RespuestaGeneralDto.error(e.getMessage()));
        }
    }

    @PatchMapping("/{id}/activar")
    public ResponseEntity<RespuestaGeneralDto<Void>> activar(@PathVariable Long id) {
        usuarioService.activar(id);
        return ResponseEntity.ok(RespuestaGeneralDto.exitoso("Usuario activado"));
    }

    @PatchMapping("/{id}/desactivar")
    public ResponseEntity<RespuestaGeneralDto<Void>> desactivar(@PathVariable Long id) {
        usuarioService.desactivar(id);
        return ResponseEntity.ok(RespuestaGeneralDto.exitoso("Usuario desactivado"));
    }
}
