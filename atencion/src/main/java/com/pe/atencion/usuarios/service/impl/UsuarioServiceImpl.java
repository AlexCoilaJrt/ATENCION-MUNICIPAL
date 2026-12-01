package com.pe.atencion.usuarios.service.impl;

import com.pe.atencion.areas.entity.Area;
import com.pe.atencion.areas.repository.AreaRepository;
import com.pe.atencion.config.jwt.JwtUtil;
import com.pe.atencion.shared.enums.UserRole;
import com.pe.atencion.usuarios.dto.*;
import com.pe.atencion.usuarios.entity.Usuario;
import com.pe.atencion.usuarios.mapper.UsuarioMapper;
import com.pe.atencion.usuarios.repository.UsuarioRepository;
import com.pe.atencion.usuarios.service.UsuarioService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashSet;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
@Transactional
public class UsuarioServiceImpl implements UsuarioService {

    private final UsuarioRepository usuarioRepository;
    private final AreaRepository areaRepository;
    private final UsuarioMapper usuarioMapper;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;
    private final AuthenticationManager authenticationManager;

    // ──────────────────────────────────────────────────────────────────────────
    // AUTENTICACIÓN
    // ──────────────────────────────────────────────────────────────────────────

    @Override
    public LoginResponseDto login(LoginDto dto) {
        log.info("Intento de login para: {}", dto.getEmail());
        try {
            authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(dto.getEmail(), dto.getPassword()));
        } catch (AuthenticationException e) {
            throw new IllegalArgumentException("Email o contraseña incorrectos");
        }

        Usuario usuario = usuarioRepository.findByEmail(dto.getEmail())
                .orElseThrow(() -> new IllegalArgumentException("Usuario no encontrado"));

        if (!usuario.isActivo()) {
            throw new IllegalArgumentException("Usuario inactivo. Contacte al administrador.");
        }

        String token = jwtUtil.generarToken(usuario);
        log.info("Login exitoso para: {}", dto.getEmail());

        return LoginResponseDto.builder()
                .token(token)
                .id(usuario.getId())
                .nombreCompleto(usuario.getNombreCompleto())
                .email(usuario.getEmail())
                .rol(usuario.getRol())
                .areaId(usuario.getAreaId())
                .areaNombre(usuario.getArea() != null ? usuario.getArea().getNombre() : null)
                .areasAdicionalesNombres(usuario.getAreasAdicionales() != null && !usuario.getAreasAdicionales().isEmpty()
                        ? usuario.getAreasAdicionales().stream().map(Area::getNombre).collect(Collectors.toList())
                        : null)
                .build();
    }

    // ──────────────────────────────────────────────────────────────────────────
    // CRUD
    // ──────────────────────────────────────────────────────────────────────────

    @Override
    public UsuarioDto crear(UsuarioCreateDto dto) {
        log.info("Creando usuario: {}", dto.getEmail());

        if (usuarioRepository.existsByEmail(dto.getEmail())) {
            throw new IllegalArgumentException("Ya existe un usuario con el email: " + dto.getEmail());
        }

        Usuario usuario = Usuario.builder()
                .nombreCompleto(dto.getNombreCompleto())
                .email(dto.getEmail())
                .password(passwordEncoder.encode(dto.getPassword()))
                .rol(dto.getRol())
                .areaId(dto.getAreaId())
                .build();

        if (dto.getAreasAdicionalesIds() != null && !dto.getAreasAdicionalesIds().isEmpty()) {
            List<Area> areasAdicionalesList = areaRepository.findAllById(dto.getAreasAdicionalesIds());
            usuario.setAreasAdicionales(new HashSet<>(areasAdicionalesList));
        }

        Usuario guardado = usuarioRepository.save(usuario);
        log.info("Usuario creado con ID: {}", guardado.getId());
        return usuarioMapper.toDto(guardado);
    }

    @Override
    public UsuarioDto actualizar(Long id, UsuarioUpdateDto dto) {
        log.info("Actualizando usuario ID: {}", id);

        Usuario usuario = usuarioRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Usuario no encontrado"));

        if (dto.getNombreCompleto() != null) usuario.setNombreCompleto(dto.getNombreCompleto());
        if (dto.getRol() != null)            usuario.setRol(dto.getRol());
        if (dto.getAreaId() != null)         usuario.setAreaId(dto.getAreaId());
        if (dto.getActivo() != null)         usuario.setActivo(dto.getActivo());

        if (dto.getAreasAdicionalesIds() != null) {
            System.out.println("FRONTEND ENVIO AREAS ADICIONALES IDS: " + dto.getAreasAdicionalesIds());
            List<Area> areasAdicionalesList = areaRepository.findAllById(dto.getAreasAdicionalesIds());
            System.out.println("AREAS ENCONTRADAS EN DB: " + areasAdicionalesList.size());
            usuario.setAreasAdicionales(new HashSet<>(areasAdicionalesList));
        } else {
            System.out.println("FRONTEND NO ENVIO AREAS ADICIONALES (ES NULL)");
            usuario.setAreasAdicionales(new HashSet<>());
        }

        if (dto.getEmail() != null && !dto.getEmail().equals(usuario.getEmail())) {
            if (usuarioRepository.existsByEmail(dto.getEmail())) {
                throw new IllegalArgumentException("El email ya está en uso por otro usuario");
            }
            usuario.setEmail(dto.getEmail());
        }

        if (dto.getPassword() != null && !dto.getPassword().trim().isEmpty()) {
            usuario.setPassword(passwordEncoder.encode(dto.getPassword()));
        }

        return usuarioMapper.toDto(usuarioRepository.save(usuario));
    }

    @Override
    public void eliminar(Long id) {
        if (!usuarioRepository.existsById(id)) {
            throw new IllegalArgumentException("Usuario no encontrado");
        }
        usuarioRepository.deleteById(id);
        log.info("Usuario eliminado ID: {}", id);
    }

    @Override
    @Transactional(readOnly = true)
    public Optional<UsuarioDto> obtenerPorId(Long id) {
        return usuarioRepository.findById(id).map(usuarioMapper::toDto);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<UsuarioDto> obtenerTodos(Pageable pageable) {
        return usuarioRepository.findAll(pageable).map(usuarioMapper::toDto);
    }

    // ──────────────────────────────────────────────────────────────────────────
    // BÚSQUEDAS
    // ──────────────────────────────────────────────────────────────────────────

    @Override
    @Transactional(readOnly = true)
    public List<UsuarioDto> obtenerPorArea(Long areaId) {
        return usuarioRepository.findByAreaId(areaId).stream()
                .map(usuarioMapper::toDto).collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<UsuarioDto> obtenerPorRol(UserRole rol) {
        return usuarioRepository.findByRol(rol).stream()
                .map(usuarioMapper::toDto).collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public Page<UsuarioDto> buscarConFiltros(String nombre, String email,
            UserRole rol, Boolean activo, Long areaId, Pageable pageable) {
        return usuarioRepository.buscarConFiltros(nombre, email, rol, activo, areaId, pageable)
                .map(usuarioMapper::toDto);
    }


    // ──────────────────────────────────────────────────────────────────────────
    // GESTIÓN
    // ──────────────────────────────────────────────────────────────────────────

    @Override
    public void cambiarPassword(Long id, String passwordActual, String passwordNueva) {
        Usuario usuario = usuarioRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Usuario no encontrado"));

        if (!passwordEncoder.matches(passwordActual, usuario.getPassword())) {
            throw new IllegalArgumentException("La contraseña actual es incorrecta");
        }

        usuario.setPassword(passwordEncoder.encode(passwordNueva));
        usuarioRepository.save(usuario);
        log.info("Contraseña actualizada para usuario ID: {}", id);
    }

    @Override
    public void resetPassword(Long id, String nuevaPassword) {
        Usuario usuario = usuarioRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Usuario no encontrado"));
        usuario.setPassword(passwordEncoder.encode(nuevaPassword));
        usuarioRepository.save(usuario);
        log.info("Contraseña reseteada por administrador para usuario ID: {}", id);
    }

    @Override
    public void activar(Long id) {
        Usuario usuario = usuarioRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Usuario no encontrado"));
        usuario.setActivo(true);
        usuarioRepository.save(usuario);
        log.info("Usuario activado ID: {}", id);
    }

    @Override
    public void desactivar(Long id) {
        Usuario usuario = usuarioRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Usuario no encontrado"));
        usuario.setActivo(false);
        usuarioRepository.save(usuario);
        log.info("Usuario desactivado ID: {}", id);
    }
}
