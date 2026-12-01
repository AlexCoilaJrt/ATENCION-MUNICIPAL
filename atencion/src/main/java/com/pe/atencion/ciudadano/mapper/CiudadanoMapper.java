package com.pe.atencion.ciudadano.mapper;

import com.pe.atencion.ciudadano.dto.CiudadanoDto;
import com.pe.atencion.ciudadano.entity.Ciudadano;
import org.springframework.stereotype.Component;

@Component
public class CiudadanoMapper {

    public CiudadanoDto toDto(Ciudadano entity) {
        if (entity == null) return null;

        CiudadanoDto dto = new CiudadanoDto();
        dto.setDni(entity.getDni());
        dto.setNombres(entity.getNombres());
        dto.setApellidos(entity.getApellidos());
        dto.setNombreCompleto(entity.getNombreCompleto());
        dto.setTelefono(entity.getTelefono());
        dto.setEmail(entity.getEmail());
        dto.setActivo(entity.isActivo());
        dto.setCreatedAt(entity.getCreatedAt());
        return dto;
    }
}
