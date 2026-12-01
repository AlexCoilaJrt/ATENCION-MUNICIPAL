package com.pe.atencion.ciudadano.dto;

import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class CiudadanoUpdateDto {

    @Size(max = 150)
    private String nombres;

    @Size(max = 150)
    private String apellidos;

    @Size(max = 15)
    private String telefono;

    @Email(message = "El email no tiene un formato válido")
    @Size(max = 150)
    private String email;

    private Boolean activo;
}
