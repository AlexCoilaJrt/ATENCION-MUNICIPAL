package com.pe.atencion.ciudadano.service.impl;

import com.pe.atencion.ciudadano.dto.*;
import com.pe.atencion.ciudadano.entity.Ciudadano;
import com.pe.atencion.ciudadano.mapper.CiudadanoMapper;
import com.pe.atencion.ciudadano.repository.CiudadanoRepository;
import com.pe.atencion.ciudadano.service.CiudadanoService;
import com.pe.atencion.externos.dto.ReniecResponseDto;
import com.pe.atencion.externos.service.ReniecClienteService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
@Transactional
public class CiudadanoServiceImpl implements CiudadanoService {

    private final CiudadanoRepository ciudadanoRepository;
    private final CiudadanoMapper ciudadanoMapper;
    private final ReniecClienteService reniecClienteService;

    @Override
    public Optional<CiudadanoDto> buscarPorDni(String dni) {
        log.info("Buscando ciudadano con DNI: {}", dni);
        Optional<Ciudadano> local = ciudadanoRepository.findById(dni);
        
        if (local.isPresent()) {
            return local.map(ciudadanoMapper::toDto);
        }

        // Si no existe, invocar a la API Externa (RENIEC)
        try {
            ReniecResponseDto datosReniec = reniecClienteService.consultarDni(dni);
            
            if (datosReniec != null && datosReniec.getData() != null) {
                // Registrar silenciosamente al ciudadano
                Ciudadano nuevoCiudadano = Ciudadano.builder()
                        .dni(dni)
                        .tipoDocumento(Ciudadano.TipoDocumento.DNI)
                        .nombres(datosReniec.getData().getNombres().toUpperCase().trim())
                        .apellidos(datosReniec.getData().getApellidosCompletos().toUpperCase().trim())
                        .activo(true)
                        .build();

                Ciudadano guardado = ciudadanoRepository.save(nuevoCiudadano);
                log.info("Ciudadano autocompletado vía RENIEC registrado exitosamente: {}", dni);
                return Optional.of(ciudadanoMapper.toDto(guardado));
            }
        } catch (Exception e) {
            log.error("Error al autocompletar DNI {} desde RENIEC: {}", dni, e.getMessage());
        }

        return Optional.empty(); // Retorna vacío si falla la API o no existe en RENIEC
    }

    @Override
    public CiudadanoDto registrarExtranjero(ExtranjeroRegistroDto dto) {
        log.info("Registrando extranjero con Carnet de Extranjería: {}", dto.getNroCarnet());

        // Si ya existe, devolver el registro existente directamente
        Optional<Ciudadano> existente = ciudadanoRepository.findById(dto.getNroCarnet());
        if (existente.isPresent()) {
            log.info("Extranjero ya registrado con CE: {}, devolviendo registro existente", dto.getNroCarnet());
            return ciudadanoMapper.toDto(existente.get());
        }

        Ciudadano ciudadano = Ciudadano.builder()
                .dni(dto.getNroCarnet())
                .tipoDocumento(Ciudadano.TipoDocumento.CARNET_EXTRANJERIA)
                .nombres(dto.getNombres().toUpperCase().trim())
                .apellidos(dto.getApellidos().toUpperCase().trim())
                .pais(dto.getPais() != null ? dto.getPais().toUpperCase().trim() : null)
                .telefono(dto.getTelefono())
                .activo(true)
                .build();

        Ciudadano guardado = ciudadanoRepository.save(ciudadano);
        log.info("Extranjero registrado exitosamente: {} - {}", guardado.getDni(), guardado.getNombreCompleto());
        return ciudadanoMapper.toDto(guardado);
    }

    @Override
    public CiudadanoDto crear(CiudadanoCreateDto dto) {
        log.info("Registrando ciudadano con DNI: {}", dto.getDni());

        if (ciudadanoRepository.existsByDni(dto.getDni())) {
            throw new IllegalArgumentException("Ya existe un ciudadano con el DNI: " + dto.getDni());
        }

        Ciudadano.TipoDocumento tipo = Ciudadano.TipoDocumento.DNI;
        if ("CARNET_EXTRANJERIA".equalsIgnoreCase(dto.getTipoDocumento())) {
            tipo = Ciudadano.TipoDocumento.CARNET_EXTRANJERIA;
        }

        Ciudadano ciudadano = Ciudadano.builder()
                .dni(dto.getDni())
                .tipoDocumento(tipo)
                .nombres(dto.getNombres().toUpperCase().trim())
                .apellidos(dto.getApellidos().toUpperCase().trim())
                .telefono(dto.getTelefono())
                .email(dto.getEmail())
                .pais(dto.getPais() != null ? dto.getPais().toUpperCase().trim() : null)
                .build();

        Ciudadano guardado = ciudadanoRepository.save(ciudadano);
        log.info("Ciudadano registrado: {} - {}", guardado.getDni(), guardado.getNombreCompleto());
        return ciudadanoMapper.toDto(guardado);
    }

    @Override
    public CiudadanoDto actualizar(String dni, CiudadanoUpdateDto dto) {
        log.info("Actualizando ciudadano con DNI: {}", dni);

        Ciudadano ciudadano = ciudadanoRepository.findById(dni)
                .orElseThrow(() -> new IllegalArgumentException("Ciudadano no encontrado con DNI: " + dni));

        if (dto.getNombres() != null)   ciudadano.setNombres(dto.getNombres().toUpperCase().trim());
        if (dto.getApellidos() != null) ciudadano.setApellidos(dto.getApellidos().toUpperCase().trim());
        if (dto.getTelefono() != null)  ciudadano.setTelefono(dto.getTelefono());
        if (dto.getEmail() != null)     ciudadano.setEmail(dto.getEmail());
        if (dto.getActivo() != null)    ciudadano.setActivo(dto.getActivo());

        return ciudadanoMapper.toDto(ciudadanoRepository.save(ciudadano));
    }

    @Override
    public void eliminar(String dni) {
        if (!ciudadanoRepository.existsById(dni)) {
            throw new IllegalArgumentException("Ciudadano no encontrado con DNI: " + dni);
        }
        ciudadanoRepository.deleteById(dni);
        log.info("Ciudadano eliminado con DNI: {}", dni);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<CiudadanoDto> obtenerTodos(Pageable pageable) {
        return ciudadanoRepository.findAll(pageable).map(ciudadanoMapper::toDto);
    }

    @Override
    @Transactional(readOnly = true)
    public List<CiudadanoDto> buscarPorNombre(String texto) {
        return ciudadanoRepository.buscarPorNombre(texto).stream()
                .map(ciudadanoMapper::toDto)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public Page<CiudadanoDto> buscarConFiltros(String dni, String nombre,
            Boolean activo, Pageable pageable) {
        return ciudadanoRepository.buscarConFiltros(dni, nombre, activo, pageable)
                .map(ciudadanoMapper::toDto);
    }
}
