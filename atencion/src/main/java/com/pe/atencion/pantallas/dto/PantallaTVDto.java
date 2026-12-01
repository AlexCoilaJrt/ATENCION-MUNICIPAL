package com.pe.atencion.pantallas.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class PantallaTVDto {
    private Long id;
    private String nombre;
    private String ubicacion;
    private Integer repeticionesVoz;
    private Boolean activo;
    private Boolean campanasPausadas;
    private String horaInicio;
    private String horaFin;
    private List<Long> areaIds;
    private List<String> areaNombres;
}
