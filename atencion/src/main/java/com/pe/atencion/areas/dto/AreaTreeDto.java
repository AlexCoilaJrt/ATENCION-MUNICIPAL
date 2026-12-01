package com.pe.atencion.areas.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.util.ArrayList;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class AreaTreeDto {

    private Long idArea;
    private String nombre;
    private String numArea;
    private String tipo;
    private String estado;
    private Integer nivelJerarquia;
    private Integer orden;

    private Long idAreaPadre;
    private boolean tieneHijos;
    private boolean expandido = false;

    // Lista de áreas hijas (estructura recursiva)
    private List<AreaTreeDto> hijas = new ArrayList<>();

    // Campos adicionales para UI
    private String icono;
    private String color;
}
