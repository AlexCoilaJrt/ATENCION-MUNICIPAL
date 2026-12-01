package com.pe.atencion.ciudadano.dto;

import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class CiudadanoCreateDto {

    @NotBlank(message = "El número de documento es obligatorio")
    @Pattern(regexp = "^[A-Za-z0-9]{8,12}$", message = "El documento debe tener entre 8 y 12 caracteres alfanuméricos")
    private String dni;

    private String tipoDocumento = "DNI"; // DNI | CARNET_EXTRANJERIA

    @NotBlank(message = "Los nombres son obligatorios")
    @Size(max = 150, message = "Los nombres no pueden exceder 150 caracteres")
    private String nombres;

    @NotBlank(message = "Los apellidos son obligatorios")
    @Size(max = 150, message = "Los apellidos no pueden exceder 150 caracteres")
    private String apellidos;

    @Size(max = 15, message = "El teléfono no puede exceder 15 caracteres")
    private String telefono;

    @Email(message = "El email no tiene un formato válido")
    @Size(max = 150)
    private String email;

    @Size(max = 80, message = "El país no puede exceder 80 caracteres")
    private String pais;
}
