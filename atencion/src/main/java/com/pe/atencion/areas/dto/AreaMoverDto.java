package com.pe.atencion.areas.dto;

import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class AreaMoverDto {

    @NotNull(message = "El ID del área es obligatorio")
    private Long idArea;

    private Long idAreaPadreNuevo;

    private Integer ordenNuevo;
}
