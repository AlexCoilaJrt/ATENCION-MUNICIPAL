package com.pe.atencion.usuarios.mapper;

import com.pe.atencion.usuarios.dto.UsuarioDto;
import com.pe.atencion.usuarios.entity.Usuario;
import org.springframework.stereotype.Component;

@Component
public class UsuarioMapper {

    public UsuarioDto toDto(Usuario entity) {
        if (entity == null) return null;

        UsuarioDto dto = new UsuarioDto();
        dto.setId(entity.getId());
        dto.setNombreCompleto(entity.getNombreCompleto());
        dto.setEmail(entity.getEmail());
        dto.setRol(entity.getRol());
        dto.setActivo(entity.isActivo());
        dto.setVentanilla(entity.getVentanilla());
        dto.setAreaId(entity.getAreaId());
        dto.setCreatedAt(entity.getCreatedAt());
        dto.setUpdatedAt(entity.getUpdatedAt());

        // Datos del área
        if (entity.getArea() != null) {
            dto.setAreaNombre(entity.getArea().getNombre());
            dto.setAreaCodigo(entity.getArea().getNumArea());
        }

        // Áreas adicionales
        if (entity.getAreasAdicionales() != null) {
            dto.setAreasAdicionalesIds(
                entity.getAreasAdicionales().stream()
                    .map(com.pe.atencion.areas.entity.Area::getIdArea)
                    .collect(java.util.stream.Collectors.toList())
            );
        }

        return dto;
    }
}
