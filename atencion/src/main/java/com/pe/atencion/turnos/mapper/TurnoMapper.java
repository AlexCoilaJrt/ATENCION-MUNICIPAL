package com.pe.atencion.turnos.mapper;

import com.pe.atencion.reportes.entity.LogLlamadaVoz;
import com.pe.atencion.turnos.dto.TurnoResponseDto;
import com.pe.atencion.turnos.entity.Turno;
import org.springframework.stereotype.Component;

@Component
public class TurnoMapper {

    public TurnoResponseDto toDto(Turno entity) {
        return toDto(entity, null);
    }

    public TurnoResponseDto toDto(Turno entity, LogLlamadaVoz ultimoLogVoz) {
        if (entity == null) return null;

        TurnoResponseDto dto = new TurnoResponseDto();
        dto.setId(entity.getId());
        dto.setCodigoTicket(entity.getCodigoTicket());
        dto.setDniCiudadano(entity.getCiudadano().getDni());
        dto.setNombreCiudadano(entity.getCiudadano().getNombreCompleto());
        dto.setAreaId(entity.getArea().getIdArea());
        dto.setNombreArea(entity.getArea().getNombre());
        
        if (entity.getUsuario() != null) {
            dto.setFuncionarioAsignado(entity.getUsuario().getNombreCompleto());
            dto.setVentanilla(entity.getUsuario().getVentanilla());
        }

        dto.setEstado(entity.getEstado());
        dto.setFechaHoraCreacion(entity.getFechaHoraCreacion());
        dto.setHoraInicioAtencion(entity.getHoraInicioAtencion());
        dto.setHoraFinAtencion(entity.getHoraFinAtencion());
        dto.setObservaciones(entity.getObservaciones());

        if (ultimoLogVoz != null) {
            dto.setIdUltimoLlamado(ultimoLogVoz.getId());
            dto.setFechaUltimoLlamado(ultimoLogVoz.getFechaHora());
        }

        return dto;
    }
}
