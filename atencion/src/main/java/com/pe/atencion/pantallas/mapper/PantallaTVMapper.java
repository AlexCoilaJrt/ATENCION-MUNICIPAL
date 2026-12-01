package com.pe.atencion.pantallas.mapper;

import com.pe.atencion.areas.entity.Area;
import com.pe.atencion.pantallas.dto.PantallaTVDto;
import com.pe.atencion.pantallas.entity.PantallaTV;
import org.springframework.stereotype.Component;

import java.util.stream.Collectors;

@Component
public class PantallaTVMapper {

    public PantallaTVDto toDto(PantallaTV entity) {
        if (entity == null) return null;

        PantallaTVDto dto = new PantallaTVDto();
        dto.setId(entity.getId());
        dto.setNombre(entity.getNombre());
        dto.setUbicacion(entity.getUbicacion());
        dto.setRepeticionesVoz(entity.getRepeticionesVoz());
        dto.setActivo(entity.getActivo() != null ? entity.getActivo() : true);
        dto.setCampanasPausadas(entity.getCampanasPausadas() != null ? entity.getCampanasPausadas() : false);
        dto.setHoraInicio(entity.getHoraInicio());
        dto.setHoraFin(entity.getHoraFin());
        
        if (entity.getAreas() != null) {
            dto.setAreaIds(entity.getAreas().stream()
                    .map(Area::getIdArea).collect(Collectors.toList()));
            dto.setAreaNombres(entity.getAreas().stream()
                    .map(Area::getNombre).collect(Collectors.toList()));
        }

        return dto;
    }
}
