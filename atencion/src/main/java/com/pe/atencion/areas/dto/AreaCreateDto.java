package com.pe.atencion.areas.dto;

import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class AreaCreateDto {

    @NotBlank(message = "El nombre es obligatorio")
    @Size(max = 200, message = "El nombre no puede exceder 200 caracteres")
    private String nombre;

    private String numArea;
    private String tipo;
    private String idTipoAte;
    private String centroCosto;
    private BigDecimal centCostLimite;
    private String estado = "A";

    // JERARQUÍA
    private Long idAreaPadre;
    private Integer orden;
}
