package com.pe.atencion.areas.mapper;

import com.pe.atencion.areas.dto.AreaCreateDto;
import com.pe.atencion.areas.dto.AreaDto;
import com.pe.atencion.areas.dto.AreaTreeDto;
import com.pe.atencion.areas.entity.Area;
import org.springframework.stereotype.Component;

@Component
public class AreaMapper {

    public AreaDto toDto(Area entity) {
        if (entity == null)
            return null;

        AreaDto dto = new AreaDto();
        dto.setIdArea(entity.getIdArea());
        dto.setNombre(entity.getNombre());
        dto.setNumArea(entity.getNumArea());
        dto.setTipo(entity.getTipo());
        dto.setIdTipoAte(entity.getIdTipoAte());
        dto.setCentroCosto(entity.getCentroCosto());
        dto.setCentCostLimite(entity.getCentCostLimite());
        dto.setEstado(entity.getEstado());
        dto.setIdAreaPadre(entity.getIdAreaPadre());
        dto.setNivelJerarquia(entity.getNivelJerarquia());
        dto.setOrden(entity.getOrden());
        dto.setCreatedAt(entity.getCreatedAt());
        dto.setUpdatedAt(entity.getUpdatedAt());

        // Nombre del área padre
        if (entity.getAreaPadre() != null) {
            dto.setNombrePadre(entity.getAreaPadre().getNombre());
        }

        // Información de hijas
        dto.setTotalHijos(entity.getAreasHijas() != null ? entity.getAreasHijas().size() : 0);
        dto.setTieneHijos(dto.getTotalHijos() > 0);

        return dto;
    }

    public Area toEntity(AreaCreateDto dto) {
        if (dto == null)
            return null;

        Area entity = new Area();
        entity.setNombre(dto.getNombre());
        entity.setNumArea(dto.getNumArea());
        entity.setTipo(dto.getTipo());
        entity.setIdTipoAte(dto.getIdTipoAte());
        entity.setCentroCosto(dto.getCentroCosto());
        entity.setCentCostLimite(dto.getCentCostLimite());
        entity.setEstado(dto.getEstado() != null ? dto.getEstado() : "A");
        entity.setIdAreaPadre(dto.getIdAreaPadre());
        entity.setOrden(dto.getOrden() != null ? dto.getOrden() : 0);

        return entity;
    }

    public void updateEntity(AreaDto dto, Area entity) {
        if (dto.getNombre() != null)
            entity.setNombre(dto.getNombre());
        if (dto.getDescripcion() != null)
            entity.setDescripcion(dto.getDescripcion());
        if (dto.getNumArea() != null)
            entity.setNumArea(dto.getNumArea());
        if (dto.getTipo() != null)
            entity.setTipo(dto.getTipo());
        if (dto.getIdTipoAte() != null)
            entity.setIdTipoAte(dto.getIdTipoAte());
        if (dto.getCentroCosto() != null)
            entity.setCentroCosto(dto.getCentroCosto());
        if (dto.getCentCostLimite() != null)
            entity.setCentCostLimite(dto.getCentCostLimite());
        if (dto.getEstado() != null)
            entity.setEstado(dto.getEstado());
        if (dto.getOrden() != null)
            entity.setOrden(dto.getOrden());
    }

    public AreaTreeDto toTreeDto(Area entity) {
        if (entity == null)
            return null;

        AreaTreeDto dto = new AreaTreeDto();
        dto.setIdArea(entity.getIdArea());
        dto.setNombre(entity.getNombre());
        dto.setNumArea(entity.getNumArea());
        dto.setTipo(entity.getTipo());
        dto.setEstado(entity.getEstado());
        dto.setNivelJerarquia(entity.getNivelJerarquia());
        dto.setOrden(entity.getOrden());
        dto.setIdAreaPadre(entity.getIdAreaPadre());

        int totalHijas = entity.getAreasHijas() != null ? entity.getAreasHijas().size() : 0;
        dto.setTieneHijos(totalHijas > 0);

        // Iconos según tipo
        dto.setIcono(obtenerIconoPorTipo(entity.getTipo()));
        dto.setColor(obtenerColorPorJerarquia(entity.getNivelJerarquia()));

        return dto;
    }

    private String obtenerIconoPorTipo(String tipo) {
        if (tipo == null)
            return "folder";
        return switch (tipo.toUpperCase()) {
            case "SERVICIO"     -> "building";
            case "ESPECIALIDAD" -> "medical";
            case "CONSULTORIO"  -> "door";
            case "AREA"         -> "lab";
            case "AMBIENTE"     -> "room";
            default             -> "folder";
        };
    }

    private String obtenerColorPorJerarquia(Integer nivel) {
        if (nivel == null)
            return "blue";
        return switch (nivel) {
            case 1  -> "blue";
            case 2  -> "green";
            case 3  -> "purple";
            case 4  -> "orange";
            default -> "gray";
        };
    }
}
