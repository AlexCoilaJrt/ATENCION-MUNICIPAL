package com.pe.atencion.empresa.mapper;

import com.pe.atencion.empresa.dto.EmpresaDTO;
import com.pe.atencion.empresa.entity.Empresa;
import org.springframework.stereotype.Component;

@Component
public class EmpresaMapper {

    public EmpresaDTO toDto(Empresa entity) {
        if (entity == null) return null;

        return EmpresaDTO.builder()
                .id(entity.getId())
                .ruc(entity.getRuc())
                .razonSocial(entity.getRazonSocial())
                .direccion(entity.getDireccion())
                .telefonoSoporte(entity.getTelefonoSoporte())
                .logo(entity.getLogo())
                .logotipo(entity.getLogotipo())
                .createdAt(entity.getCreatedAt())
                .updatedAt(entity.getUpdatedAt())
                .build();
    }

    public Empresa toEntity(EmpresaDTO dto) {
        if (dto == null) return null;

        return Empresa.builder()
                .id(dto.getId())
                .ruc(dto.getRuc())
                .razonSocial(dto.getRazonSocial())
                .direccion(dto.getDireccion())
                .telefonoSoporte(dto.getTelefonoSoporte())
                .logo(dto.getLogo())
                .logotipo(dto.getLogotipo())
                .build();
    }
}
