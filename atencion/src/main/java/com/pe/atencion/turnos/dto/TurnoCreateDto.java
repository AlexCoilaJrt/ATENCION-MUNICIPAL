package com.pe.atencion.turnos.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class TurnoCreateDto {

    @NotBlank(message = "El DNI es obligatorio")
    private String dniCiudadano;

    @NotNull(message = "El ID de área es obligatorio")
    private Long areaId;
}
