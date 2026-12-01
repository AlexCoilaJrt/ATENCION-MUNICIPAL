package com.pe.atencion.ciudadano.dto;

import com.fasterxml.jackson.annotation.JsonFormat;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class CiudadanoDto {

    private String dni;
    private String nombres;
    private String apellidos;
    private String nombreCompleto;
    private String telefono;
    private String email;
    private boolean activo;

    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime createdAt;
}
