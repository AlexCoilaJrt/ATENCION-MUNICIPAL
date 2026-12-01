package com.pe.atencion.usuarios.service;

import com.pe.atencion.shared.enums.UserRole;
import com.pe.atencion.usuarios.dto.*;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.List;
import java.util.Optional;

public interface UsuarioService {

    // Auth
    LoginResponseDto login(LoginDto dto);

    // CRUD
    UsuarioDto crear(UsuarioCreateDto dto);

    UsuarioDto actualizar(Long id, UsuarioUpdateDto dto);

    void eliminar(Long id);

    Optional<UsuarioDto> obtenerPorId(Long id);

    Page<UsuarioDto> obtenerTodos(Pageable pageable);

    // Búsquedas
    List<UsuarioDto> obtenerPorArea(Long areaId);

    List<UsuarioDto> obtenerPorRol(UserRole rol);

    Page<UsuarioDto> buscarConFiltros(String nombre, String email,
            UserRole rol, Boolean activo, Long areaId, Pageable pageable);

    // Gestión
    void cambiarPassword(Long id, String passwordActual, String passwordNueva);

    void resetPassword(Long id, String nuevaPassword);

    void activar(Long id);

    void desactivar(Long id);
}
