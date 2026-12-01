package com.pe.atencion.areas.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class EstadisticasAreaDto {

    private Long totalAreas;
    private Long areasActivas;
    private Long areasInactivas;
    private Integer nivelMaximoJerarquia;
    private Long totalAreasRaiz;
    private Long totalAreasConHijas;
    private Long totalAreasSinHijas;
}
