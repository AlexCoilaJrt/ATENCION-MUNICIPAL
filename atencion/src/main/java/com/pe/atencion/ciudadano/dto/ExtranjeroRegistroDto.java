package com.pe.atencion.ciudadano.dto;

import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * DTO para el registro manual de ciudadanos extranjeros desde el tótem.
 * El Carnet de Extranjería peruano (MIGRACIONES) tiene 9 dígitos actualmente,
 * pero se acepta de 9 a 12 para compatibilidad con carnets anteriores.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class ExtranjeroRegistroDto {

    @NotBlank(message = "El número de Carnet de Extranjería es obligatorio")
    @Pattern(regexp = "^[A-Za-z0-9]{9,12}$",
             message = "El Carnet de Extranjería debe tener entre 9 y 12 caracteres alfanuméricos")
    private String nroCarnet;

    @NotBlank(message = "Los nombres son obligatorios")
    @Size(max = 150, message = "Los nombres no pueden exceder 150 caracteres")
    private String nombres;

    @NotBlank(message = "Los apellidos son obligatorios")
    @Size(max = 150, message = "Los apellidos no pueden exceder 150 caracteres")
    private String apellidos;

    @Size(max = 80, message = "El país no puede exceder 80 caracteres")
    private String pais;

    @Size(max = 15, message = "El teléfono no puede exceder 15 caracteres")
    private String telefono;
}
