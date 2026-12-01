package com.pe.atencion.externos.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;

@Data
@JsonIgnoreProperties(ignoreUnknown = true)
public class ReniecResponseDto {

    private boolean success;
    private DataDto data;

    @Data
    @JsonIgnoreProperties(ignoreUnknown = true)
    public static class DataDto {
        private String numero;
        private String nombres;
        
        @JsonProperty("apellido_paterno")
        private String apellidoPaterno;
        
        @JsonProperty("apellido_materno")
        private String apellidoMaterno;
        
        @JsonProperty("nombre_completo")
        private String nombreCompleto;
        
        public String getApellidosCompletos() {
            if (apellidoPaterno != null && apellidoMaterno != null) {
                return apellidoPaterno + " " + apellidoMaterno;
            } else if (apellidoPaterno != null) {
                return apellidoPaterno;
            }
            return "Pendiente de Actualización";
        }
    }
}
