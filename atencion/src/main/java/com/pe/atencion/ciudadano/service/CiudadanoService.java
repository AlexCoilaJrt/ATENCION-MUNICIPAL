package com.pe.atencion.ciudadano.service;

import com.pe.atencion.ciudadano.dto.*;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.List;
import java.util.Optional;

public interface CiudadanoService {

    // Buscar por DNI (usado en el flujo de atención)
    Optional<CiudadanoDto> buscarPorDni(String dni);

    // Registro de extranjero con Carnet de Extranjería
    CiudadanoDto registrarExtranjero(ExtranjeroRegistroDto dto);

    // CRUD
    CiudadanoDto crear(CiudadanoCreateDto dto);

    CiudadanoDto actualizar(String dni, CiudadanoUpdateDto dto);

    void eliminar(String dni);

    Page<CiudadanoDto> obtenerTodos(Pageable pageable);

    // Búsquedas
    List<CiudadanoDto> buscarPorNombre(String texto);

    Page<CiudadanoDto> buscarConFiltros(String dni, String nombre,
            Boolean activo, Pageable pageable);
}
